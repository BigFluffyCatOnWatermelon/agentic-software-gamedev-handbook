# Brief B-20c — wire the ESC rebuild button to `main.gd` and re-spawn the player

**Cycle:** c-b20c (unscored polish, closes the world-generation settings menu started in B-20b).
**Goal:** pressing "Rebuild world" in the ESC panel reseeds the streamed world AND puts the player back on the surface of their own column. `main.gd` already builds the world and the HUD but never listens to the panel.

## Current state (read these before editing)

- `src/main.gd` (53 lines): `_ready()` creates `WorldScene` (`var world = WorldScene.new()`), then `var hud: CanvasLayer = HudScene.new()` + `add_child(hud)`, then the player, then `player.position = world.find_spawn_point()`. `_process` calls `_world.update_streaming(...)`. `_world`/`_player` are untyped vars.
- `src/ui/hud.gd`: `_rebuild_world()` (line 351) validates both `LineEdit`s, finds the world in group `voxel_world`, then calls `world.rebuild_seed(world_text.to_int(), around, features_text.to_int())` directly with `around` from `get_viewport().get_camera_3d()`, then refreshes both fields and `_rebuild_message`. The HUD has **no** signal yet.
- `src/world/chunk_world.gd`: `rebuild_seed(new_seed, around, new_features := -1)` and `height_at(x, z)` (scans the actual highest solid block, i.e. it includes a tree canopy — that is what the player stands on) exist. `find_spawn_point()` scans the 9 chunk centres 5x5 around the origin.
- `tests/probe_features_seed.gd` drives `world.rebuild_seed(...)` directly (not the HUD button), so it must stay green unchanged.

## Required changes (exact)

### 1. `src/ui/hud.gd` — emit a signal instead of rebuilding itself

After `extends CanvasLayer` (line 1) add:

```gdscript
signal rebuild_requested(world_seed: int, features_seed: int)
```

In `_build_settings()` line 321, `_rebuild_button.pressed.connect(_rebuild_world)` stays as is (it now emits).

Replace the body of `_rebuild_world()` (keep the two validation guards at lines 352-356 unchanged, keep the world lookup guard at lines 357-360 unchanged) — delete these lines:

```gdscript
	var around := Vector3.ZERO
	var camera := get_viewport().get_camera_3d()
	if camera != null:
		around = camera.global_position
	world.rebuild_seed(world_text.to_int(), around, features_text.to_int())
```

and put in their place:

```gdscript
	if rebuild_requested.get_connections().is_empty():
		_rebuild_message.text = "no rebuild handler"
		return
	rebuild_requested.emit(world_text.to_int(), features_text.to_int())
```

The three tail lines (`_world_seed_field.text = ...`, `_features_seed_field.text = ...`, `_rebuild_message.text = "rebuilt: ..."`) stay exactly as they are; they read the world after the synchronous rebuild.

### 2. `src/main.gd` — connect the signal, rebuild, re-spawn

- Line 16: `var hud: CanvasLayer = HudScene.new()` → `var hud = HudScene.new()` (a typed `CanvasLayer` var would hide the signal).
- Right after `add_child(hud)` (line 17) add:
  ```gdscript
  	hud.rebuild_requested.connect(_on_rebuild_requested)
  ```
- After `_process()` (after line 30) add these two functions:

```gdscript
# B-20c: the ESC panel asks for a reseed; rebuild around the player and put
# them back on the surface of their own column. `height_at` scans the actual
# top block (it includes a tree canopy), which is exactly what the player
# stands on; `find_spawn_point` is only the fallback when the column is empty.
func _on_rebuild_requested(new_world_seed: int, new_features_seed: int) -> void:
	if _world == null or _player == null:
		return
	_world.rebuild_seed(new_world_seed, _player.global_position, new_features_seed)
	_respawn_on_surface()


func _respawn_on_surface() -> void:
	var p: Vector3 = _player.global_position
	var top: int = _world.height_at(int(floorf(p.x)), int(floorf(p.z)))
	if top < 0:
		p = _world.find_spawn_point()
		top = int(floorf(p.y)) - 2
	if top < 0:
		return
	_player.global_position = Vector3(p.x, float(top) + 2.0, p.z)
	_player.spawn_point = _player.global_position
```

`_process()` and everything else in `main.gd` stays unchanged.

### 3. New `tests/probe_rebuild_wiring.gd` (headless test harness, not game code)

Write exactly this file (it boots the real `main.tscn`; `world`, `hud`, `player` must stay untyped locals, otherwise `height_at`/`rebuild_requested`/`spawn_point` are static errors):

```gdscript
extends SceneTree

# Test harness (not game code): proves the ESC rebuild button reaches the
# streamed world through `main.gd` and that the player is put back on the new
# surface of their own column instead of being teleported to a distant peak.
# Run headless:
#   godot --headless --path . --script res://tests/probe_rebuild_wiring.gd

var failures := 0


func _initialize() -> void:
	_run.call_deferred()


func _run() -> void:
	var main: Node = load("res://main.tscn").instantiate()
	root.add_child(main)
	for i in 30:
		await physics_frame
	var world = get_first_node_in_group(&"voxel_world")
	var hud = null
	var player = null
	for child in main.get_children():
		if child is CanvasLayer and child.has_method(&"_rebuild_world"):
			hud = child
		if child is CharacterBody3D:
			player = child
	_check(world != null, "the streamed world exists")
	_check(hud != null, "the ESC panel exists")
	_check(player != null, "the player exists")
	_check(hud.rebuild_requested.get_connections().size() == 1,
		"main connects the rebuild signal once")

	hud._world_seed_field.text = "424242"
	hud._features_seed_field.text = "777"
	var before: Vector3 = player.global_position
	hud._rebuild_world()
	_check(world.world_seed == 424242, "the button applies the new world seed")
	_check(world.features_seed == 777, "the button applies the new features seed")
	_check(hud._world_seed_field.text == "424242", "the field shows the applied world seed")
	_check(hud._features_seed_field.text == "777", "the field shows the applied features seed")
	var after: Vector3 = player.global_position
	_check(is_equal_approx(after.x, before.x) and is_equal_approx(after.z, before.z),
		"the player stays over the same column")
	var top: int = world.height_at(int(floorf(after.x)), int(floorf(after.z)))
	_check(top >= 0, "the player's column is mounted after the rebuild")
	_check(is_equal_approx(after.y, float(top) + 2.0),
		"the player stands 2 blocks above the new top block")
	_check(player.spawn_point.is_equal_approx(after),
		"the fall respawn point follows the rebuild")

	var kept: int = world.world_seed
	hud._world_seed_field.text = "abc"
	hud._rebuild_world()
	_check(world.world_seed == kept, "a bad seed leaves the world alone")
	_check(hud._rebuild_message.text == "seeds must be whole numbers",
		"a bad seed shows the message")
	_finish()


func _finish() -> void:
	if failures == 0:
		print("probe_rebuild_wiring: ALL CHECKS PASS")
		quit(0)
	else:
		print("probe_rebuild_wiring: %d CHECK(S) FAILED" % failures)
		quit(1)


func _check(condition: bool, label: String) -> void:
	if condition:
		print("PASS: " + label)
	else:
		print("FAIL: " + label)
		failures += 1
```

## Allowlist (touch nothing else)

`src/main.gd`, `src/ui/hud.gd`, `tests/probe_rebuild_wiring.gd`, `tests/shot_settings.png` (rewritten by the windowed capture), plus the new run logs under `tests/out_*.txt`. Do **not** touch `src/world/*`, `src/player/*`, scenes, `project.godot`, `probe_features_seed.gd`, docs.

## Checks to run (real Godot binary `Godot_v4.7.2-stable_win64_console.exe`, from the project root)

1. `--headless --path . --script res://tests/probe_rebuild_wiring.gd` → `probe_rebuild_wiring: ALL CHECKS PASS`, 13 `PASS`, exit 0.
2. `--headless --path . --script res://tests/probe_features_seed.gd` → `ALL CHECKS PASS`, 13 `PASS`, exit 0 (regression: it drives `rebuild_seed` directly).
3. `--headless --path . --script res://tests/probe_seed.gd` → `ALL CHECKS PASS`, 12 `PASS`, exit 0.
4. `--headless --path . --quit` → exit 0, no `ERROR`/`Parse Error`/`SCRIPT ERROR` lines.
5. `--path . --script res://tests/capture_settings.gd` (windowed, needs a display) → exit 0, prints `SETTINGS_SCREENSHOT=... ERR=0`.

## Stop conditions

- Stop and report if a check fails twice for the same reason.
- Do not weaken a test to make it pass; if the probe's expectation is wrong, report the exact measured values instead of editing the assertion.

## Report format

`Files changed:` each path + one line what and why. `Checks:` for each command — `passed`/`failed` with exit code and the key printed line (PASS count or error text). `Deviations:` none, or the exact deviation and why. `Not run:` anything skipped.
