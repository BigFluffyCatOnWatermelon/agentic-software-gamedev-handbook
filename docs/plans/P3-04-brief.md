# Brief P3-04 — mining drops → pickup

**Cycle:** P3-04 (scored, weight 2). **Owner:** `implementer`. **Cycle id for the report:** `c-p3-04`.
**Language:** code, comments, identifiers and tests in English; keep the existing file style (tabs, typed GDScript, no `class_name` on new scripts).

## Goal (one observable result)

Break a **stone** block and a small stone-coloured cube drops into the hole where the block was. Walk over it and its count grows by 1 in the hotbar (the HUD count is already bound to `Inventory`). Do **not** add the item to the inventory at the moment of breaking any more.

## Current state (verified by the orchestrator)

- `src/player/block_interaction.gd` (`extends Node`, child of the player scene):
  - `_try_break()` lines 37–53: raycasts, reads `numeric`, calls `_world.set_block(...)`, then finds the `ItemType` whose `place_block_id` matches the broken block id and calls `Inventory.add_item(item.id, 1, item.stack_size)` **immediately**. That direct add is exactly what P3-04 replaces.
- `src/core/inventory.gd` (autoload `Inventory`): `add_item(id, count, max_stack := 64) -> int`, `total_count(id) -> int`, signal `changed`.
- `src/core/item_registry.gd`: `ItemRegistry.get_item(id) -> ItemType` (nullable), `ItemType.stack_size`.
- `src/core/block_registry.gd` (autoload `BlockRegistry`): `get_by_numeric(n) -> BlockType` (nullable), `BlockType.color`.
- `src/main.gd`: builds environment, sun, `ChunkWorld` (`voxel_world` group), HUD, then `player`; `_world`/`_player` vars; `_on_rebuild_requested` etc.
- `src/player/player.tscn`: `Player` (CharacterBody3D) with `CollisionShape3D`, `Camera3D`, `BlockInteraction`.
- No drop nodes or pools exist anywhere. `tests/probe_break.gd` only checks `get_block`/`set_block`; it does not test inventory.

## Files allowed (do not edit anything else)

1. `src/core/item_drops.gd` — **new**, pure pool.
2. `src/world/item_drop_manager.gd` — **new**, `Node3D` view + pickup.
3. `src/player/block_interaction.gd` — spawn instead of the direct add.
4. `src/main.gd` — create the manager and `setup(player)`.
5. `tests/probe_drops.gd` — **new**, headless probe.

Do not touch `inventory.gd`, `hud.gd`, any `src/world/chunk*`, `player.gd`, `project.godot`, other tests. No new `class_name` (headless runs do not refresh the global class cache — D21); reference new scripts with `preload(...)` only.

## Required design (follow exactly; small and testable)

### 1. `src/core/item_drops.gd`

```gdscript
extends RefCounted

const PICKUP_RADIUS := 1.25   # metres, horizontal
const PICKUP_HEIGHT := 1.5     # metres, vertical
const FALL_SPEED := 8.0        # metres per second
const REST_HEIGHT := 0.35       # drop centre above its floor
const MAX_DROPS := 256

var _drops: Array[Dictionary] = []
```

- `count() -> int` — number of live drops.
- `entries() -> Array[Dictionary]` — returns `_drops` **itself (no copy)**, so the manager may attach a `"node"` view field. Header comment says the data fields are owned by the pool, `"node"` is view-only.
- `spawn(id: StringName, count: int, at: Vector3, floor_y: float) -> int`:
  - return `-1` when `id == &""`, `count <= 0`, or `_drops.size() >= MAX_DROPS`;
  - append `{"item": id, "count": count, "position": <at with y = maxf(at.y, floor_y + REST_HEIGHT)>, "floor_y": floor_y}`;
  - return the new index (`_drops.size() - 1`).
- `step(delta: float) -> void` — for each entry whose `position.y > floor_y + REST_HEIGHT`, set `position.y = maxf(floor_y + REST_HEIGHT, position.y - FALL_SPEED * delta)`. Nothing else changes.
- `collect(player_position: Vector3, radius := PICKUP_RADIUS, height := PICKUP_HEIGHT) -> Array[Dictionary]`:
  - walk **backwards** (`for i in range(_drops.size() - 1, -1, -1)`), remove every entry where `Vector2(position.x - player_position.x, position.z - player_position.z).length() <= radius` **and** `absf(position.y - player_position.y) <= height`;
  - return the removed `{"item": id, "count": n}` pairs in ascending original index order (build the list while walking backwards, then reverse it, or collect indices first then remove descending).
- `clear() -> void` — `_drops.clear()`.

### 2. `src/world/item_drop_manager.gd`

```gdscript
extends Node3D

const ItemDropPool := preload("res://src/core/item_drops.gd")
const BOX_SIZE := 0.3

var _pool: ItemDropPool   # typed as RefCounted if the preload type is fussy
var _player: Node3D
```

- `_ready() -> void`: `add_to_group(&"item_drops")`; create `_pool = ItemDropPool.new()`.
- `setup(player: Node3D) -> void`: store `_player`.
- `spawn_drop(item: StringName, count: int, numeric: int, at: Vector3, floor_y: float) -> int`:
  - `var index := _pool.spawn(item, count, at, floor_y)`; return `-1` if it fails;
  - build the view: `MeshInstance3D` + `BoxMesh` (`size = Vector3.ONE * BOX_SIZE`) + `StandardMaterial3D` (`albedo_color` = the block colour from `BlockRegistry.get_by_numeric(numeric).color`, fall back to `Color.WHITE` when null); set `mesh_instance.position = entry` position after the pool spawn; `add_child(mesh_instance)`;
  - attach it to `_pool.entries()[index]["node"] = mesh_instance`.
- `_process(delta: float) -> void`:
  - `_pool.step(delta)`;
  - sync every `entry["node"].position = entry["position"]` when the node is valid;
  - if `_player != null`: `var picked := _pool.collect(_player.global_position)`; for each `pick`: free `pick["node"]` via the entry reference captured before removal — simplest: after `collect`, walk `picked` and free any `"node"` attached (the pool returns copies, so instead have `collect` return the removed entry dictionaries **themselves**, not copies; keep that documented and the probe must not rely on copying). Then `Inventory.add_item(pick["item"], pick["count"], _stack_size(pick["item"]))`.
  - `_stack_size(id)`: `var type = ItemRegistry.get_item(id)`; return `type.stack_size` when non-null, else `64`.
- Test hooks (small, no logic): `count() -> int`, `drop_position(index: int) -> Vector3` via the pool entries.

Note: the probe's pure-pool section must pass no `"node"` field; `collect` must tolerate entries without it (`entry.get("node")`).

### 3. `src/player/block_interaction.gd`

In `_try_break()`, replace the

```gdscript
Inventory.add_item(item.id, 1, item.stack_size)
```

line (keep the `for item in ItemRegistry.get_all()` / `break` lookup) with:

```gdscript
var drops = get_tree().get_first_node_in_group(&"item_drops")
if drops != null:
	drops.spawn_drop(item.id, 1, numeric, Vector3(cell) + Vector3(0.5, 0.0, 0.5), float(cell.y))
else:
	Inventory.add_item(item.id, 1, item.stack_size)
```

The drop rests in the broken cell: `floor_y = cell.y`, so its centre is `cell.y + 0.35`. Do not change `_try_place`, `_ray`, `_overlaps_player`, or the reach/`set_block` lines.

### 4. `src/main.gd`

- Add `const DropManagerScene := preload("res://src/world/item_drop_manager.gd")` next to the other preloads.
- After the player is added and `player.spawn_point` is set, add:
```gdscript
var drops = DropManagerScene.new()
add_child(drops)
drops.setup(player)
```
Keep `_world`/`_player` and the rest unchanged.

### 5. `tests/probe_drops.gd` (`extends SceneTree`)

Pattern: copy the structure of `tests/probe_break.gd` (double `await process_frame`, `_check`, `ALL CHECKS PASS` / `quit(0|1)`). Preload `res://src/core/item_drops.gd`; use `load("res://main.tscn")` for integration.

Pure pool (must print one `PASS:` per assertion):

1. fresh `count() == 0`;
2. `spawn(&"stone", 1, Vector3(0.5, 10.0, 0.5), 10.0) == 0` and `count() == 1`;
3. that entry's `position.y` equals `10.35` (rested on the floor);
4. `spawn(&"stone", 1, Vector3(4.5, 20.0, 0.5), 10.0)` keeps `position.y == 20.0` (above the floor);
5. `step(0.5)` lowers it to `16.0` (8 m/s × 0.5 s);
6. a second `step(2.0)` clamps it to `10.35` and does not go below;
7. `collect(Vector3(100, 0, 100))` returns 0 entries and `count()` is still 2;
8. `collect(Vector3(0.6, 10.35, 0.6))` returns 1 entry with `item == &"stone"` and `count == 1`, and `count() == 1`;
9. `spawn(&"", 1, Vector3.ZERO, 0.0) == -1` and `spawn(&"stone", 0, Vector3.ZERO, 0.0) == -1` (two checks or one combined check printing two labels — one label per condition);
10. `clear()` empties the pool;
11. `spawn` 300 times a valid drop and assert `count() == 256` (`MAX_DROPS` bound) — small loop, drop the results;
12. `collect` respects the vertical tolerance: spawn at `Vector3(0.5, 10.35, 0.5)` with floor 10 and `collect(Vector3(0.5, 12.0, 0.5))` returns 0 (12 − 10.35 > 1.5).

Integration (real `main.tscn`):

13. instantiate `res://main.tscn`, `root.add_child(main)`, `await process_frame` twice, and assert exactly one node in group `item_drops`;
14. find that manager and the player (`main.get_node_or_null("Player")` or the `player` child); record `Inventory.total_count(&"stone")`; call `manager.spawn_drop(&"stone", 2, 3, player.global_position + Vector3(0.3, 0.0, 0.3), player.global_position.y)`; `await process_frame` twice; assert `Inventory.total_count(&"stone") == before + 2` and `manager.count() == 0`;
15. spawn a far drop at `player.global_position + Vector3(30.0, 0.0, 0.0)`; `await process_frame` twice; assert `manager.count() == 1` and the inventory total is unchanged.

No `--check-only` needed (it is not a gate for autoload-naming scripts — D29). Boot is the script gate; run it too.

## Checks (run all; report `passed`/`failed` with exit codes and real output tails)

```
.\Godot_v4.7.2-stable_win64_console.exe --headless --path . --script res://tests/probe_drops.gd
.\Godot_v4.7.2-stable_win64_console.exe --headless --path . --script res://tests/probe_break.gd
.\Godot_v4.7.2-stable_win64_console.exe --headless --path . --script res://tests/smoke_inventory.gd
.\Godot_v4.7.2-stable_win64_console.exe --headless --path . --script res://tests/smoke_items.gd
.\Godot_v4.7.2-stable_win64_console.exe --headless --path . --quit-after 120
```

Expected: probe_drops `ALL CHECKS PASS` exit 0; probe_break 5 PASS exit 0; smoke_inventory 14 PASS exit 0 (the pre-existing teardown `ERROR: 1 resources still in use` is allowed); smoke_items 18 PASS exit 0; boot exit 0 with no `SCRIPT ERROR`.

## Constraints and stop conditions

- Preserve every existing behaviour and signature outside the listed hunks; do not refactor unrelated code.
- No new dependencies, no `class_name`, no project settings changes, no save/load (P3-07 later).
- If the same check fails twice with the same error, stop and report the exact command, exit code and error tail. Do not disable, delete or weaken a test.
- Report: files changed, each check with `passed`/`failed`/`not run` + exit code + a 1–3 line evidence tail, and any deviation from this brief.
