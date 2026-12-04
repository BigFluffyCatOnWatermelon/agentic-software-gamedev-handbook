# Brief P3-06c — hold-to-mine, pickaxe wear and the HUD durability bar (step C of 3)

**Cycle:** P3-06 (scored, weight 3; step C = input loop + HUD). **Owner:** `implementer`.
**Cycle id for the report:** `c-p3-06c`.
**Language:** English for code/comments/labels; existing style (tabs, typed GDScript, no `class_name` on new scripts — D21).
**Model:** `strata/qwen3.8-flash-next-coder-iq1_m` (provider `strata`). Do not change models.

## Goal (one observable result)

In the real game, holding LMB on a stone block with the pickaxe equipped breaks it faster than bare hand and lowers the pickaxe's durability; the hotbar slot shows a wear bar. A headless probe proves the progress math, the reset rules, the per-slot wear and the bar fraction.

## Current state (verified by the orchestrator)

- Step A: `src/data/block_type.gd` has `hardness`/`tool_kind`; `src/core/mining_rules.gd` has `speed_for`, `break_seconds`, `wear_on_break`.
- Step B: `Inventory` has `_durability`, `durability_at`, `damage_tool`; `item_registry.gd` includes `pickaxe`; `recipe_registry.gd` includes the pickaxe recipe.
- `src/player/block_interaction.gd`: `_try_break()` breaks instantly (`_world.set_block(..., 0)` plus the `item_drops` path); `_try_place()` unchanged; `_unhandled_input` reacts to `break_block` press and `place_block` press only; no `_process`.
- `src/ui/hud.gd`: hotbar built in `_build_hotbar()` (`_slots`, `_slot_rects`, `_slot_counts`), refreshed by `_refresh()`, selection in `_select_slot(index)` (`_selected`), the HUD node is found by tests as a `CanvasLayer` child of the instantiated `main.tscn`.
- Tests that must stay green: `smoke_held` (10), `smoke_items` (23), `probe_crafting` (40), `probe_drops` (26), `probe_mob` (52), `probe_break` (5).

## Allowed files (only these)

1. `src/core/mining_state.gd` — new
2. `src/core/inventory.gd` — selected-slot API only (keep step B durability logic intact)
3. `src/player/block_interaction.gd`
4. `src/ui/hud.gd`
5. `tests/probe_mining.gd`

Do **not** touch `src/data/**`, `src/core/mining_rules.gd`, `project.godot`, other tests, or docs. No commit, no push.

## Contracts

### `src/core/mining_state.gd` (new, no `class_name`)

```gdscript
extends RefCounted

var cell: Vector3i = Vector3i.ZERO
var progress: float = 0.0

func aim(target: Vector3i) -> void:
	if target != cell:
		cell = target
		progress = 0.0

func reset() -> void:
	progress = 0.0

func tick(delta: float, seconds: float) -> bool:
	if seconds <= 0.0:
		progress = 0.0
		return true
	progress = minf(progress + maxf(delta, 0.0) / seconds, 1.0)
	if progress >= 1.0:
		progress = 0.0
		return true
	return false
```

### `src/core/inventory.gd` (selected slot only)

Add `var _selected: int = 0` plus `selected_slot() -> int`, `select(slot: int) -> void` (ignore out-of-range, no-op when unchanged, else set and `changed.emit()`), `selected_item() -> StringName` (`item_at(_selected)`), `selected_durability() -> int` (`durability_at(_selected)`). Do not change the step B seeding/damage code.

### `src/player/block_interaction.gd`

- Preload both scripts: `const MiningRulesScript := preload("res://src/core/mining_rules.gd")`, `const MiningStateScript := preload("res://src/core/mining_state.gd")`; fields `var _state = MiningStateScript.new()` and `var _mining := false`.
- `_unhandled_input`: keep the mouse-mode guard; press `break_block` → `_begin_break()`; release `break_block` → `_stop_mining()` (`_mining = false`, `_state.reset()`). Keep `place_block` unchanged.
- `_begin_break()`: ray; empty → return; mob (`_is_mob`) → `take_hit(1, _camera.global_position)`, `_stop_mining()`, return; resolve the aimed cell exactly as the old `_try_break` did (`hit.position - hit.normal * 0.5` floored); numeric <= 0 → return; `_state.aim(cell)`, `_state.reset()`, `_mining = true`.
- `_process(delta)`: `if not _mining: return`; if `Input.mouse_mode != Input.MOUSE_MODE_CAPTURED` → `_stop_mining()`, return; ray; empty → `_state.reset()`, return; mob → `_state.reset()`, return; resolve the cell; `if cell != _state.cell: _state.aim(cell)`; `numeric = _world.get_block(...)`, `<= 0` → `_state.reset()`, return; `var block = BlockRegistry.get_by_numeric(numeric)`; null → `_state.reset()`, return; `var seconds := MiningRulesScript.break_seconds(Inventory.selected_item(), block)`; `if _state.tick(delta, seconds): _complete_break(cell, numeric)`.
- `_complete_break(cell: Vector3i, numeric: int)`: the old `_try_break` tail — `set_block(..., 0)`, the `item_drops` spawn (or `Inventory.add_item` fallback), then `if MiningRulesScript.wear_on_break(Inventory.selected_item()) > 0: Inventory.damage_tool(Inventory.selected_slot(), 1)`.
- Delete the old instant `_try_break`; no test references it (verified). Keep `_ray`, `_is_mob`, `_try_place`, `_overlaps_player` unchanged.

### `src/ui/hud.gd`

- `var _slot_bars: Array[ColorRect] = []`; in `_build_hotbar()`, after the count label, create a `ColorRect` bar: `mouse_filter = IGNORE`, `anchor_left = 0.0`, `anchor_right = 1.0`, `anchor_top = 1.0`, `anchor_bottom = 1.0`, `offset_left = 4.0`, `offset_right = -4.0`, `offset_top = -6.0`, `offset_bottom = -3.0`, `visible = false`; add it to the slot, append to `_slot_bars`.
- `func durability_fraction(slot: int) -> float`: `0.0` when the item is null, `max_durability <= 0`, `left <= 0`, or `left >= max_durability` (a full tool shows no bar); else `float(left) / float(item.max_durability)`.
- In `_refresh()`, for each slot: `var frac := durability_fraction(i)`; `_slot_bars[i].visible = frac > 0.0`; when visible `_slot_bars[i].color = Color(1.0 - frac, 0.9 * frac, 0.2, 1.0)`.
- `_select_slot(index)`: after computing `_selected`, call `Inventory.select(_selected)` before `_refresh()` (both are idempotent; keep the explicit `_refresh()`).

### `tests/probe_mining.gd` — extend (keep every earlier assertion)

1. `MiningState`: `aim(Vector3i(1, 2, 3))` sets `cell`; `tick(0.5, 1.0) == false` with `progress` ≈ `0.5`; `tick(0.6, 1.0) == true` and `progress` back to `0.0`.
2. `aim` on a different cell resets `progress` (aim A, tick 0.5, aim B → `progress == 0.0`); `tick(1.0, 0.0) == true` and `progress == 0.0`.
3. HUD bar: instantiate `res://main.tscn`, find the `CanvasLayer` HUD child (same pattern as `tests/smoke_held.gd`); use slot 8 — `Inventory.clear(8)`, `Inventory.add_item(&"pickaxe", 1, 1)`; a full pickaxe gives `durability_fraction(8) == 0.0`; `damage_tool(8, 30)` gives `≈ 0.5`; `damage_tool(8, 100)` empties the slot and gives `0.0`; `Inventory.add_item(&"stone", 1, 1)` gives `0.0`.

Use an epsilon (`0.0001`) for float comparisons. Keep the `ALL CHECKS PASS` / `N CHECK(S) FAILED` print and `quit(0/1)` contract.

## Checks (report each as passed/failed/blocked/not run with exit code and key line)

From the project root with `.\Godot_v4.7.2-stable_win64_console.exe`:

1. `--headless --path . --check-only --script res://src/core/mining_state.gd`
2. `--headless --path . --script res://tests/probe_mining.gd`
3. `--headless --path . --script res://tests/probe_break.gd` (5 PASS)
4. `--headless --path . --script res://tests/smoke_held.gd` (10 PASS)
5. `--headless --path . --script res://tests/smoke_items.gd` (23 PASS)
6. `--headless --path . --script res://tests/probe_crafting.gd` (40 PASS)
7. `--headless --path . --script res://tests/probe_drops.gd` (26 PASS)
8. `--headless --path . --script res://tests/probe_mob.gd` (52 PASS)
9. `--headless --path . --quit-after 120` (exit 0; no `SCRIPT ERROR` / `ERROR`)

Stop after two failures of the same command and report the blocker. Report changed paths, per-check lines, deviations, and any remaining risk.
