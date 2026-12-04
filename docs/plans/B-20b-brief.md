# B-20b — seed fields + rebuild button in the ESC panel

Goal: the ESC settings panel gets two seed inputs (world, trees/caves) and a
"Rebuild world" button that reseeds the streamed world in place, proven by a
headless probe and a windowed screenshot. Step (b) of B-20 "world-generation
settings menu"; `main.gd` wiring is B-20c and must NOT be touched now.

Unscored polish (outside the 100-point denominator).

## Current state (verified 2026-12-03)

- `src/world/chunk_world.gd`: `@export var world_seed: int = 123456` (line 17);
  `_ready()` builds `_vegetation = VegetationScript.new(world_seed)` (line 40) and
  `_terrain = TerrainScript.new(world_seed)` (line 41). `rebuild_seed(new_seed:
  int, around: Vector3) -> void` (line 78) waits its own jobs, unmounts every
  column, then sets `world_seed = new_seed` (line 88), `_vegetation =
  VegetationScript.new(world_seed)` (89), `_terrain = TerrainScript.new(world_seed)`
  (90), mounts the 3x3 around `around` and prints (line 96).
  `_start_job()` (line 122) builds `WorldJobScript.new(position, world_seed)`
  (line 123) and `_build_collision_job` builds `WorldJobScript.new(
  column_position, world_seed)` (line 181).
- `src/world/world_job.gd`: `WorldJob.new(p_position: Vector2i, p_seed: int)`
  (line 20); `run()` builds `TerrainScript.new(seed)` (line 30),
  `UndergroundScript.new(seed)` (line 35), `CaveScript.new(seed)` (line 38);
  `surface_y = column.get_surface_y()` (line 42) comes from the terrain column.
- `src/ui/hud.gd`: `_build_settings()` (line 253) builds the radius and shadow
  rows, reads `world.stream_radius()` (276-280) and the `sun` group (297-299);
  `_toggle_settings()` (302); `_apply_radius()` (309); `_apply_shadow()` (317,
  file ends at 322). `tests/probe_shadows.gd` reads `hud._shadow_slider`, so
  keep that node.
- No player group exists: the player is not in any group. Use the viewport
  camera (`get_viewport().get_camera_3d()`) for the rebuild point; fall back to
  `Vector3.ZERO` when it is null.
- Precedent for private access in probes: `tests/probe_shadows.gd` (`hud._shadow_slider`),
  `tests/smoke_held.gd` (`hud._select_slot`, `hud.held_visible`).

## Contracts (checked, do not re-invent)

- `probe_seed.gd` (12 assertions) calls `world.rebuild_seed(777, Vector3(...))`
  with two arguments (line 31) and `WorldJobScript.new(Vector2i(0, 0), 777)`
  (line 34). Both new parameters must be **optional with a default**, so those
  calls keep compiling and behaving exactly as today.
- `ChunkWorld.surface_y_at(x, z) -> int` (returns -1 when unmounted),
  `get_block(x, y, z)`, `column_count()`, `world_seed` and `stream_radius()`
  are public. `world_seed` must keep the terrain meaning: a features seed change
  must not move the surface.
- `VegetationScript.new(seed)` and `TerrainScript.new(seed)` both take one seed.
  `UndergroundScript.new(seed)` and `CaveScript.new(seed)` take one seed.
- Only the orchestrator writes docs; the implementer writes the two `src/world`
  files, `src/ui/hud.gd`, `tests/probe_features_seed.gd`,
  `tests/capture_settings.gd` and nothing else.

## Semantics (the point of B-20b)

- **World seed** keeps driving terrain height (`TerrainScript`).
- **Trees/caves seed** drives vegetation (`VegetationScript`), underground
  (`UndergroundScript`) and caves (`CaveScript`) only. Changing it must keep
  every surface height identical and change subsurface blocks.
- A features seed of `-1` (the default of the new optional parameters) means
  "same as the world seed", so old callers keep today's behavior.

## Allowlist (exactly these files)

1. `src/world/chunk_world.gd` — minimal insertions only.
2. `src/world/world_job.gd` — minimal insertions only.
3. `src/ui/hud.gd` — the seed fields, the button, one handler.
4. `tests/probe_features_seed.gd` — new file, headless probe.
5. `tests/capture_settings.gd` — new file, windowed screenshot.

Do NOT touch `src/main.gd`, `src/player/*`, scenes, resources, `project.godot`,
`docs/`, other tests; do not create `.uid` files; do not run `git`.

## Edit 1 — `src/world/world_job.gd`

After line 15 (`var seed: int`) insert:

```
var feature_seed: int
```

Replace line 20 with:

```
func _init(p_position: Vector2i, p_seed: int, p_features_seed: int = -1) -> void:
	column_position = p_position
	seed = p_seed
	feature_seed = p_features_seed if p_features_seed >= 0 else p_seed
```

(keep the existing body lines; only add the assignment).

Replace line 35 with `var underground = UndergroundScript.new(feature_seed)` and
line 38 with `var cave = CaveScript.new(feature_seed)`. Line 30 stays
`TerrainScript.new(seed)`; lines 42-56 stay unchanged.

## Edit 2 — `src/world/chunk_world.gd`

After line 17 (`@export var world_seed: int = 123456`) insert:

```
var features_seed: int = -1
```

In `_ready()`, after line 41 (`_terrain = TerrainScript.new(world_seed)`) insert:

```
	features_seed = world_seed
```

Replace the `rebuild_seed` signature (line 78) with:

```
func rebuild_seed(new_seed: int, around: Vector3, new_features: int = -1) -> void:
```

Inside it, replace lines 88-90

```
	world_seed = new_seed
	_vegetation = VegetationScript.new(world_seed)
	_terrain = TerrainScript.new(world_seed)
```

with

```
	world_seed = new_seed
	features_seed = new_features if new_features >= 0 else new_seed
	_vegetation = VegetationScript.new(features_seed)
	_terrain = TerrainScript.new(world_seed)
```

and extend the print on line 96 to include the features seed:

```
	print("[chunkworld] rebuilt seed=%d features=%d centre=%s" % [
		world_seed, features_seed, _centre])
```

(`Vector3` `around` keeps working; do not rename `around`.)

Line 123 becomes `WorldJobScript.new(position, world_seed, features_seed)` and
line 181 becomes `WorldJobScript.new(column_position, world_seed, features_seed)`.

## Edit 3 — `src/ui/hud.gd`

After line 20 (`var _shadow_value: Label`) insert:

```
var _world_seed_field: LineEdit
var _features_seed_field: LineEdit
var _rebuild_button: Button
var _rebuild_message: Label
```

At the end of `_build_settings()` (after line 299, i.e. after
`_shadow_slider.value = clampi(...)` inside the `if sun != null:` block ends)
append, at one tab of indentation inside the function:

```
	var seed_title := Label.new()
	seed_title.text = "World seed"
	box.add_child(seed_title)
	_world_seed_field = LineEdit.new()
	_world_seed_field.custom_minimum_size = Vector2(160, 0)
	_world_seed_field.text = str(world.world_seed) if world != null else "123456"
	box.add_child(_world_seed_field)
	var features_title := Label.new()
	features_title.text = "Trees/caves seed"
	box.add_child(features_title)
	_features_seed_field = LineEdit.new()
	_features_seed_field.custom_minimum_size = Vector2(160, 0)
	_features_seed_field.text = (
		str(world.features_seed) if world != null else "123456")
	box.add_child(_features_seed_field)
	_rebuild_button = Button.new()
	_rebuild_button.text = "Rebuild world"
	_rebuild_button.pressed.connect(_rebuild_world)
	box.add_child(_rebuild_button)
	_rebuild_message = Label.new()
	_rebuild_message.text = ""
	box.add_child(_rebuild_message)
```

(`world` is the local from line 276; it is still in scope at the end of the
function.)

After `_apply_shadow()` at the end of the file append:

```
func _rebuild_world() -> void:
	var world_text := _world_seed_field.text.strip_edges()
	var features_text := _features_seed_field.text.strip_edges()
	if not world_text.is_valid_int() or not features_text.is_valid_int():
		_rebuild_message.text = "seeds must be whole numbers"
		return
	var world = get_tree().get_first_node_in_group(&"voxel_world")
	if world == null or not world.has_method(&"rebuild_seed"):
		_rebuild_message.text = "no streamed world to rebuild"
		return
	var around := Vector3.ZERO
	var camera := get_viewport().get_camera_3d()
	if camera != null:
		around = camera.global_position
	world.rebuild_seed(world_text.to_int(), around, features_text.to_int())
	_world_seed_field.text = str(world.world_seed)
	_features_seed_field.text = str(world.features_seed)
	_rebuild_message.text = "rebuilt: world=%d trees/caves=%d" % [
		world.world_seed, world.features_seed]
```

## Edit 4 — `tests/probe_features_seed.gd` (new, headless)

Model it on `tests/probe_seed.gd`: `extends SceneTree`, `_initialize()` calls
`_run.call_deferred()`, boot `main.tscn`, `await physics_frame` 30 times, find
the `voxel_world` group. Then:

1. Assert `world != null` and `world.world_seed == 123456`.
2. Record `heights_before` for the 3x3 chunk centres: for `dz` in `-1..1` and
   `dx` in `-1..1` store `world.surface_y_at(dx * 16 + 8, dz * 16 + 8)`, and
   assert every value `> 0`.
3. Record `blocks_before`: a deterministic hash of `world.get_block(x, y, z)`
   over the 3x3 columns, `y` in `2, 5, 8, ..., 29` (step 3), accumulating
   `h = (h * 31 + block) % 1000003` per read (block ids are ints).
4. `world.rebuild_seed(123456, Vector3(8.0, 9.0, 8.0), 424242)`.
5. Assert `world.world_seed == 123456` (terrain seed unchanged),
   `world.features_seed == 424242`, `world.column_count() == 9`.
6. Assert the same 3x3 `heights_before` values are all unchanged; assert the
   new `blocks_before` hash differs (at least one subsurface block changed).
7. `world.rebuild_seed(123456, Vector3(8.0, 9.0, 8.0), 123456)`; assert
   `world.features_seed == 123456` and heights still equal `heights_before`.
8. Same PASS/FAIL helper shape as `probe_seed.gd`; on failure print
   `probe_features_seed: N CHECK(S) FAILED` and `quit(1)`, else
   `probe_features_seed: ALL CHECKS PASS` and `quit(0)`.

Also assert the backward-compatible two-argument call still compiles: call
`world.rebuild_seed(123456, Vector3(8.0, 9.0, 8.0))` once and assert
`world.features_seed == 123456`.

## Edit 5 — `tests/capture_settings.gd` (new, windowed)

Model it on `tests/capture_held.gd`: boot `main.tscn`, `await physics_frame`
120 times, find the `CanvasLayer` child (the HUD), call `hud._toggle_settings()`
to show the ESC panel, `await physics_frame` twice, `await
RenderingServer.frame_post_draw`, then save `res://tests/shot_settings.png` with
`root.get_texture().get_image().save_png(...)` and print
`SETTINGS_SCREENSHOT=<path> ERR=<err> SIZE=<size>`. Quit with `0` only when the
file saved (`err == OK`), else `1`.

## Checks (run all, report exact result for each)

1. `& $godot --headless --path . --script res://tests/probe_features_seed.gd`
   — new probe, expect `ALL CHECKS PASS`, exit 0.
2. `& $godot --headless --path . --script res://tests/probe_seed.gd` — must
   still print `ALL CHECKS PASS` (12 PASS), exit 0 (optional parameters).
3. `& $godot --headless --path . --script res://tests/smoke_jobs.gd` — must
   still print its own PASS lines and exit 0 (`WorldJob` optional parameter).
4. `& $godot --headless --path . --script res://tests/smoke_held.gd` — must
   still print its own PASS lines (`_build_settings` still builds), exit 0.
5. `& $godot --headless --path . --quit` — no parse errors.
6. `& $godot --path . --script res://tests/capture_settings.gd` — windowed;
   expect `SETTINGS_SCREENSHOT=... ERR=0`, exit 0.

`$godot` = `C:\OpenCode\kaka\Godot_v4.7.2-stable_win64_console.exe`, run from
the project root with `--path .`.

## Stop conditions

- If a check fails twice with the same error, stop and report the exact error,
  file and line; do not guess again.
- Do not change `main.gd`, the player, scenes, `project.godot`, docs or other
  tests to make a check pass.
- Do not run `git`.

## Report format

Reply with: files changed (exact paths), one line per check with its real
result and exit code, the screenshot path, and any deviation from this brief.
