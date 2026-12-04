# B-09 brief — plant canopy on the main thread after neighbours mount

## Goal

A tree whose canopy reaches a column border must write its leaves into the
neighbouring column, not wrap them to the opposite edge of the same column.

## Current state (verified 2026-12-03T10:20Z, HEAD 7fe5316)

- `src/world/world_job.gd` `run()` (lines 39–45) plants trees on the worker
  thread through a bare `ChunkColumn`; its `set_block_world` uses `posmod`, so
  border canopy wraps inside the same column.
- `src/world/vegetation_generator.gd` `plant_tree()` already writes through
  whatever `manager` it gets; `ChunkManager.set_block_world` reaches neighbours.
- `src/world/chunk_world.gd` mounts a job's column in
  `_mount_column_from_job()`; `_remesh_section()` exists and is the only remesh
  path. `_unload_column()` frees far columns.
- `tests/smoke_jobs.gd` `_test_inline_parity()` expects the worker column to
  equal an inline reference **with** vegetation; that stops being true.
- `tests/smoke_vegetation.gd` `_test_border_spill()` already proves that
  `plant_tree` through a manager spills into a mounted neighbour column.

## Files (only these)

1. `src/world/world_job.gd` — stop planting.
2. `src/world/vegetation_generator.gd` — `changed` collector + `populate_column`.
3. `src/world/chunk_world.gd` — main-thread planting + remesh + unload reset.
4. `tests/smoke_jobs.gd` — parity without vegetation + a no-vegetation guard.

Do not touch `project.godot`, scenes, other tests, `src/main.gd`, `src/ui/hud.gd`.
Use tabs for indentation (the project uses tabs).

## 1. `src/world/world_job.gd`

- Delete `const VegetationScript := preload("res://src/world/vegetation_generator.gd")`.
- In `run()`, delete `var vegetation := VegetationScript.new(seed)`, the double
  loop over `lx`/`lz` that calls `vegetation.plant_tree(...)`, and
  `var t_veg := ...`.
- Change the print to four fields:

```gdscript
	print("[pass] terrain=%d underground=%d caves=%d mesh=%d" % [
		t_terrain,
		t_under - t_terrain,
		t_cave - t_under,
		t_mesh - t_cave,
	])
```

- Extend the header comment above `run()`:

```gdscript
# Runs on a worker thread. Builds this job's own column and meshes only.
# Vegetation is planted later on the main thread by ChunkWorld (D43): tree
# canopy at a column border must spill into the neighbour column, and a bare
# ChunkColumn cannot do that safely off the main thread.
```

Everything else in `run()` stays as it is.

## 2. `src/world/vegetation_generator.gd`

`plant_tree()` gets an optional collector; every successful write is appended to
it. New body (keep the existing order of surface/top/guard):

```gdscript
func plant_tree(manager, terrain, world_x: int, world_z: int, changed: Array = null) -> int:
	var surface: int = planting_surface(manager, terrain, world_x, world_z)
	var top: int = surface + trunk_height(world_x, world_z)
	if surface < 1 or top + 1 > 127:
		return 0
	var writes := 0
	for y in range(surface + 1, top + 1):
		if manager.set_block_world(world_x, y, world_z, wood_id):
			writes += 1
			if changed != null:
				changed.append(Vector3i(world_x, y, world_z))
	for dy in [-1, 0]:
		for dz in range(-1, 2):
			for dx in range(-1, 2):
				var cx := world_x + dx
				var cz := world_z + dz
				var cy: int = top + dy
				if manager.get_block_world(cx, cy, cz) == 0:
					if manager.set_block_world(cx, cy, cz, leaves_id):
						writes += 1
						if changed != null:
							changed.append(Vector3i(cx, cy, cz))
	if manager.get_block_world(world_x, top + 1, world_z) == 0:
		if manager.set_block_world(world_x, top + 1, world_z, leaves_id):
			writes += 1
			if changed != null:
				changed.append(Vector3i(world_x, top + 1, world_z))
	return writes
```

Then add after the existing `populate()`:

```gdscript
# Plants only this column's trees and returns how many trees were placed.
# Every successful write is appended to `changed`, so the caller remeshes exactly
# the sections that changed; the canopy may cross into a neighbour column.
func populate_column(manager, terrain, column: Vector2i, changed: Array) -> int:
	var placed := 0
	for lz in 16:
		for lx in 16:
			var world_x := column.x * 16 + lx
			var world_z := column.y * 16 + lz
			if not should_plant(world_x, world_z):
				continue
			if plant_tree(manager, terrain, world_x, world_z, changed) > 0:
				placed += 1
	return placed
```

`should_plant`, `density_percent`, `planting_surface`, `hash_at` stay unchanged.

## 3. `src/world/chunk_world.gd`

- After `const AtlasScript := ...` add:

```gdscript
const VegetationScript := preload("res://src/world/vegetation_generator.gd")
const TerrainScript := preload("res://src/world/terrain_generator.gd")
```

- After `var _collision_centre := ...` add:

```gdscript
var _vegetation = null
var _terrain = null
var _vegetation_done: Dictionary = {}
```

- In `_ready()`, right after `_palette = _build_palette()`, add:

```gdscript
	_vegetation = VegetationScript.new(world_seed)
	_terrain = TerrainScript.new(world_seed)
```

- In `_mount_column_from_job()`, after the `if with_collision:` block
  (`_collision_on[column_position] = true`), append:

```gdscript
	_plant_ready_columns(column_position)
```

- Add these functions after `_mount_column_from_job()`:

```gdscript
# A tree's canopy at a column border belongs to the neighbour column (D43). This
# runs on the main thread, only once the column and all 8 horizontal neighbours
# are mounted, and then remeshes just the sections that changed.
func _plant_ready_columns(position: Vector2i) -> void:
	for dz in range(-1, 2):
		for dx in range(-1, 2):
			var candidate := position + Vector2i(dx, dz)
			if _vegetation_done.has(candidate):
				continue
			if not _all_neighbours_mounted(candidate):
				continue
			_vegetation_done[candidate] = true
			_plant_column(candidate)

func _all_neighbours_mounted(position: Vector2i) -> bool:
	for dz in range(-1, 2):
		for dx in range(-1, 2):
			if not _column_nodes.has(position + Vector2i(dx, dz)):
				return false
	return true

func _plant_column(position: Vector2i) -> void:
	var changed: Array = []
	_vegetation.populate_column(ChunkManager, _terrain, position, changed)
	if changed.is_empty():
		return
	var sections: Dictionary = {}
	for cell in changed:
		var column_position := ChunkColumn.world_to_column(cell.x, cell.z)
		var section_index := ChunkColumn.floor_div(cell.y, CHUNK_SIZE)
		sections[Vector3i(column_position.x, section_index, column_position.y)] = true
	for key in sections:
		_remesh_section(Vector2i(key.x, key.z), key.y)
	print("[chunkworld] planted %s (%d sections)" % [position, sections.size()])
```

- In `_unload_column()`, after `ChunkManager.unload_column(column_position)` add:

```gdscript
	_vegetation_done.erase(column_position)
```

No other change in `chunk_world.gd`.

## 4. `tests/smoke_jobs.gd`

- Delete `const VegetationScript := preload(...)` (line 8).
- In `_test_inline_parity()`, delete the `var vegetation := ...` block and the
  loop that calls `vegetation.should_plant` / `vegetation.plant_tree`
  (lines 80–86); keep the terrain/underground/cave reference and the final
  compare. Rename the label to
  `"a background column matches an inline reference (no vegetation)"`.
- Add a new check to `_init()` after `_test_matches_inline()`:

```gdscript
	_test_no_vegetation()
```

and this test:

```gdscript
func _test_no_vegetation() -> void:
	var job = _run_job(Vector2i(0, 0), 20261202)
	var wood := 0
	for section in job.column.sections:
		for y in section.HEIGHT:
			for z in section.SIZE:
				for x in section.SIZE:
					var block: int = section.get_block(x, y, z)
					if block == 4 or block == 5:
						wood += 1
	_check(wood == 0, "a worker job plants no wood or leaves (found %d)" % wood)
```

## Checks (run every one, in this order)

```
$godot = '.\Godot_v4.7.2-stable_win64_console.exe'
1  & $godot --headless --path . --script res://tests/smoke_jobs.gd          # expect exit 0, ALL CHECKS PASS, 10 checks (was 9)
2  & $godot --headless --path . --script res://tests/smoke_vegetation.gd      # expect exit 0, ALL CHECKS PASS, 29 checks
3  & $godot --headless --path . --script res://tests/probe_trees.gd            # expect exit 0, ALL CHECKS PASS, 4 checks
4  & $godot --headless --path . --quit-after 600                              # expect exit 0, >=1 "[chunkworld] planted", no "SCRIPT ERROR", no "ERROR:"
```

Also grep the last run's output for `SCRIPT ERROR` and `ERROR:` and report every
line found. A compile error prints a false `ALL CHECKS PASS`, so grepping is
mandatory.

## Stop conditions

- Same error twice → stop, report the exact output, no third attempt.
- A check needs a file outside the four above → stop and report.

## Report format

1. Exact edited regions (verbatim snippet per file, with paths and line numbers).
2. `git diff --stat` for the four files.
3. Table of the four checks: command, exit code, PASS count, FAIL count,
   decisive line, status `passed`/`failed`/`not run`.
4. Deviations, extra read-only commands, unverified gaps.
