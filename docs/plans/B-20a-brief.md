# B-20a — reseed the streamed world (world side only)

Goal: one new public method on `ChunkWorld` that throws the streamed world away
and regenerates it from another seed around a given point, proven by a new
headless probe. This is step (a) of B-20 "world-generation settings menu"; the
HUD controls and the `main.gd` wiring are a later step (B-20b) and must NOT be
touched now.

Unscored polish (outside the 100-point denominator).

## Current state (verified)

- `src/world/chunk_world.gd` (353 lines): `@export var world_seed: int = 123456`;
  `_ready()` builds `_vegetation`/`_terrain` from the seed and mounts the 3x3
  `RADIUS` block synchronously (`_build_column`), then streams through
  `update_streaming()` from `main.gd` `_process()`. `_unload_column()` clears
  collision, frees the node, calls `ChunkManager.unload_column()` and erases
  `_vegetation_done`. `_sync_collision()` re-solids mounted columns around
  `_centre` when it differs from `_collision_centre`.
- `src/world/world_job.gd`: `WorldJob.new(position, seed).run(palette, tiles)`
  builds `column` (terrain + underground + caves, no vegetation) and
  `surface_y = column.get_surface_y()`; `TickSpacing` no. `column.get_block_world(x, y, z)`
  exists (it is used by `ChunkWorld.height_at`).
- `src/main.gd` calls `_world.update_streaming(_player.global_position)` every
  frame. `main.tscn` is the only scene; `main.gd` creates `ChunkWorld` in `_ready`.
- Precedent for privates in probes: `tests/probe_shadows.gd` reads
  `hud._shadow_slider`; `tests/smoke_jobs.gd` builds a `WorldJob` inline.

## Verified contracts (checked 2026-12-03, do not re-invent)

- `WorldJob.run(palette: Array[Color], tile_columns: int = 0)` — two arguments
  (line 28 of `world_job.gd`), so `reference.run(world._palette, 0)` is correct.
- `ChunkWorld.surface_y_at(x, z)` returns `-1` when the column is not mounted
  (lines 327-331 of `chunk_world.gd`); `get_block(x, y, z)` (line 303),
  `column_count()` (line 62) and `world_seed` (line 17) are public.
- `_sync_collision()` (line 228) is tolerant after the rebuild: it clears stale
  entries, then `_build_collision` returns early for a column that is not
  mounted, so the 3x3 rebuild plus `_sync_collision()` is safe.
- `_ready()` (line 32): `_vegetation = VegetationScript.new(world_seed)`,
  `_terrain = TerrainScript.new(world_seed)`, palette from `_build_palette()`,
  so the rebuild block below matches the real initialisation order.
- The probe must check `column_count()` **synchronously right after
  `rebuild()` returns**, before any `await`: `main.gd` `_process()` calls
  `update_streaming()` every frame and would queue more columns. No `await`
  between `rebuild()` and the 9-column check.

## Allowlist (exactly these two files)

1. `src/world/chunk_world.gd` — one insertion, no other change.
2. `tests/probe_seed.gd` — new file, full content below.

Do not touch `src/main.gd`, `src/ui/hud.gd`, any scene/resource, `project.godot`,
`docs/`, other tests, and do not create a `.uid` file or run `git`.

## Edit 1 — `src/world/chunk_world.gd`

Insert after the `set_stream_radius` function (its closing lines are exactly):

```
func set_stream_radius(value: int) -> void:
	_stream_radius = clampi(value, 2, 30)
```

and before:

```
func _refresh_queue(centre: Vector2i) -> void:
```

Insert exactly this block (tabs for indentation, one blank line after):

```
# Rebuild the streamed world from a new seed (D45). Runs on the main thread:
# every mounted column is unloaded and any finished job is discarded, the
# generators are reseeded, then the 3x3 block around `around` is rebuilt
# synchronously so the ground under the player exists again immediately; the
# rest of the radius streams back through `update_streaming`.
func rebuild(new_seed: int, around: Vector3) -> void:
	for entry in _active:
		WorkerThreadPool.wait_for_task_completion(entry["id"])
	_active.clear()
	for position in _column_nodes.keys():
		_unload_column(position)
	_queue.clear()
	_collision_on.clear()
	_collision_centre = Vector2i(2147483647, 2147483647)
	_vegetation_done.clear()
	world_seed = new_seed
	_vegetation = VegetationScript.new(world_seed)
	_terrain = TerrainScript.new(world_seed)
	_centre = ChunkColumn.world_to_column(int(floorf(around.x)), int(floorf(around.z)))
	for dz in range(-RADIUS, RADIUS + 1):
		for dx in range(-RADIUS, RADIUS + 1):
			_build_column(_centre + Vector2i(dx, dz))
	_sync_collision()
	print("[chunkworld] rebuilt seed=%d centre=%s" % [world_seed, _centre])
```

Why each line is safe: `_column_nodes.keys()` returns a copy, so erasing while
iterating is fine; dropping `_active` after `wait_for_task_completion` means the
old job's `apply_to()` is never called, so the old seed cannot leak into the new
world; `_collision_centre` is reset to an impossible column, so
`_sync_collision()` really re-solids the rebuilt 3x3; `_unload_column` already
calls `_clear_collision`, `ChunkManager.unload_column` and erases
`_vegetation_done`.

## New file — `tests/probe_seed.gd`

Exact content (tabs for indentation):

```
extends SceneTree

# Test harness (not game code): boots the real main scene, then reseeds the
# streamed world through ChunkWorld.rebuild() and compares the rebuilt column
# with a freshly generated reference column. Run headless:
#   godot --headless --path . --script res://tests/probe_seed.gd

const WorldJobScript := preload("res://src/world/world_job.gd")
const TerrainScript := preload("res://src/world/terrain_generator.gd")

var failures := 0


func _initialize() -> void:
	_run.call_deferred()


func _run() -> void:
	var main: Node = load("res://main.tscn").instantiate()
	root.add_child(main)
	for i in 30:
		await physics_frame
	var world: Node = get_first_node_in_group(&"voxel_world")
	_check(world != null, "the streamed world exists")
	if world == null:
		_finish()
		return
	_check(world.world_seed == 123456, "the default seed is 123456")
	var before: int = world.surface_y_at(8, 8)
	_check(before > 0, "the centre column has a surface before the rebuild")
	world.rebuild(777, Vector3(8.0, 9.0, 8.0))
	_check(world.world_seed == 777, "the new seed is applied")
	_check(world.column_count() == 9, "only the 3x3 around the centre is mounted")
	var reference = WorldJobScript.new(Vector2i(0, 0), 777)
	reference.run(world._palette, 0)
	_check(world.surface_y_at(8, 8) == reference.surface_y, "the surface matches a seed-777 reference")
	_check(world.get_block(8, 0, 8) == reference.column.get_block_world(8, 0, 8), "the bedrock layer matches the reference")
	_check(world.surface_y_at(1000, 1000) == -1, "a far column is unloaded")
	var old_terrain = TerrainScript.new(123456)
	var new_terrain = TerrainScript.new(777)
	var differs := false
	for cell in [Vector2i(0, 0), Vector2i(8, 8), Vector2i(16, 0), Vector2i(-8, 8)]:
		if old_terrain.surface_height(cell.x, cell.y) != new_terrain.surface_height(cell.x, cell.y):
			differs = true
	_check(differs, "seeds 123456 and 777 produce different terrain")
	world.rebuild(123456, Vector3(8.0, 9.0, 8.0))
	_check(world.world_seed == 123456, "the old seed is restored")
	_check(world.surface_y_at(8, 8) == before, "the surface is back after the second rebuild")
	_check(world.column_count() == 9, "a second rebuild keeps the 3x3 mounted")
	_finish()


func _finish() -> void:
	if failures == 0:
		print("probe_seed: ALL CHECKS PASS")
		quit(0)
	else:
		print("probe_seed: %d CHECK(S) FAILED" % failures)
		quit(1)


func _check(condition: bool, label: String) -> void:
	if condition:
		print("PASS: " + label)
	else:
		print("FAIL: " + label)
		failures += 1
```

Expected: exit 0, 11 `PASS:` lines, 0 `FAIL:`, `probe_seed: ALL CHECKS PASS`.
Note the reference job plants no vegetation (D43), so only the surface and a
below-surface cell are compared, never a tree cell.

## Checks to run (from the project root, one at a time, headless only)

1. `.\Godot_v4.7.2-stable_win64_console.exe --headless --path . --script res://tests/probe_seed.gd` → expect exit 0, 11 PASS, 0 FAIL.
2. `.\Godot_v4.7.2-stable_win64_console.exe --headless --path . --script res://tests/probe_shadows.gd` → expect exit 0, 10 PASS.
3. `.\Godot_v4.7.2-stable_win64_console.exe --headless --path . --script res://tests/smoke_held.gd` → expect exit 0, 10 PASS.
4. `.\Godot_v4.7.2-stable_win64_console.exe --headless --path . --quit-after 600` → expect exit 0, no `SCRIPT ERROR`, at least one `[chunkworld] planted` line.

## Stop conditions

- Read a file before editing it; make the exact insertion only.
- If a check fails, read the actual error and fix only inside the allowlist;
  never blind-retry the same command.
- If the same error happens twice, stop and report the exact blocker.
- If a check cannot run, write `not run` with the reason; never claim a pass.

## Report

Files changed (one line each); for every check: command, exit code, observed
PASS/FAIL counts and the key output lines (`rebuilt seed=`, `ERROR`, exit-time
warnings); any deviation from this brief; blockers.
