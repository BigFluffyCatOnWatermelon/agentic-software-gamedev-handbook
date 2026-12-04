# B-19 brief - held block in the hand (HUD)

## Goal

The selected hotbar slot shows its block as a small isometric cube in the
lower-right corner of the screen, like a held item; an item with no
`place_block_id` (the stick) or an empty slot shows nothing.

## Current state (verified by the orchestrator)

- `src/ui/hud.gd` (240 lines, tabs): `_ready()` calls `_build_crosshair()`,
  `_build_hotbar()`, `_build_settings()`; `_build_hotbar()` ends with
  `Inventory.changed.connect(_refresh)` + `_refresh()`; `_refresh()` updates the
  9 slot rects/counts, the name label, and calls
  `BlockSelection.select_block(numeric)`. It returns early when the item is
  null. HUD is a `CanvasLayer` instantiated by `src/main.gd` (not an autoload);
  `Inventory`, `BlockRegistry`, `BlockSelection` are autoloads.
- `ItemRegistry` is `RefCounted` with static `get_item(id)`.
  `BlockType` has `id`, `numeric_id`, `display_name`, `color`, `is_solid`.
  `stone` block colour is `Color(0.55, 0.55, 0.58, 1)`; items: `stone` ->
  `place_block_id = &"stone"`, `stick` -> no block.
- No runtime harness for the HUD exists; `tests/probe_shadows.gd` is the
  precedent: `extends SceneTree`, `_initialize()` -> `_run.call_deferred()`,
  `load("res://main.tscn").instantiate()`, `root.add_child(main)`, 5 x
  `await process_frame`, then finds the `CanvasLayer` child of `main`.

## Scope

Included: HUD-only drawing of the held block, its placement/refresh, and one new
test `tests/smoke_held.gd`. Excluded: 3D hand, swing/bob animation, item icons,
opens, drops, changes to `Inventory`/`ItemRegistry`/`BlockRegistry`, any scene,
resource, or `project.godot` edit.

## Design (exact, follow it literally)

HUD local geometry, absolute screen points (root stays at `Vector2.ZERO`):

```gdscript
const HELD_HALF_WIDTH := 56.0
const HELD_TOP_HEIGHT := 30.0
const HELD_SIDE_HEIGHT := 62.0
```

Centre `cx = size.x * 0.86`, `cy = size.y * 0.66`. Faces, in order
[top, left, right]:

- top: `(cx - w, cy), (cx, cy - t), (cx + w, cy), (cx, cy + t)`
- left: `(cx - w, cy), (cx, cy + t), (cx, cy + t + h), (cx - w, cy + h)`
- right: `(cx + w, cy), (cx, cy + t), (cx, cy + t + h), (cx + w, cy + h)`

Colours from the block colour: `[base.lightened(0.18), base.darkened(0.18),
base.darkened(0.42)]`.

## Edits

### Edit 1 - `src/ui/hud.gd`, constants and vars

After `const SLOTS := 9` add the three `HELD_*` constants above. After
`var _shadow_value: Label` add:

```gdscript
var _held_root: Node2D
var _held_faces: Array[Polygon2D] = []
var _held_colors: Array[Color] = [Color.BLACK, Color.BLACK, Color.BLACK]
var _held_points: Array[PackedVector2Array] = []
```

### Edit 2 - `src/ui/hud.gd`, `_ready()`

Insert `_build_held_item()` between `_build_crosshair()` and
`_build_hotbar()`.

### Edit 3 - `src/ui/hud.gd`, new functions after `_build_crosshair()`

```gdscript
func _build_held_item() -> void:
	_held_root = Node2D.new()
	_held_root.visible = false
	_ui.add_child(_held_root)
	for i in 3:
		var face := Polygon2D.new()
		face.antialiased = true
		_held_root.add_child(face)
		_held_faces.append(face)
	_ui.resized.connect(_layout_held_item)
	_layout_held_item()
	_refresh_held_item()


func _layout_held_item() -> void:
	if _held_faces.is_empty():
		return
	var size := get_viewport().get_visible_rect().size
	var cx := size.x * 0.86
	var cy := size.y * 0.66
	var w := HELD_HALF_WIDTH
	var t := HELD_TOP_HEIGHT
	var h := HELD_SIDE_HEIGHT
	_held_points = [
		PackedVector2Array([
			Vector2(cx - w, cy), Vector2(cx, cy - t),
			Vector2(cx + w, cy), Vector2(cx, cy + t),
		]),
		PackedVector2Array([
			Vector2(cx - w, cy), Vector2(cx, cy + t),
			Vector2(cx, cy + t + h), Vector2(cx - w, cy + h),
		]),
		PackedVector2Array([
			Vector2(cx + w, cy), Vector2(cx, cy + t),
			Vector2(cx, cy + t + h), Vector2(cx + w, cy + h),
		]),
	]
	for i in _held_faces.size():
		_held_faces[i].polygon = _held_points[i]


func _refresh_held_item() -> void:
	if _held_root == null:
		return
	var item := ItemRegistry.get_item(Inventory.item_at(_selected))
	var block: BlockType = null
	if item != null and item.place_block_id != &"":
		block = BlockRegistry.get_by_id(item.place_block_id)
	if block == null:
		_held_root.visible = false
		return
	var base := block.color
	_held_colors = [
		base.lightened(0.18), base.darkened(0.18), base.darkened(0.42),
	]
	for i in _held_faces.size():
		_held_faces[i].color = _held_colors[i]
	_held_root.visible = true


func held_visible() -> bool:
	return _held_root != null and _held_root.visible


func held_face_colors() -> Array[Color]:
	return _held_colors.duplicate()


func held_face_points() -> Array[PackedVector2Array]:
	return _held_points.duplicate()
```

### Edit 4 - `src/ui/hud.gd`, `_refresh()`

Immediately after the `for i in _slots.size():` loop (after
`_slots[i].remove_theme_stylebox_override("panel")`) and before
`var item := ItemRegistry.get_item(...)`, add `_refresh_held_item()`.

### New file `tests/smoke_held.gd`

```gdscript
extends SceneTree

# Runtime harness for the held-block view in the HUD. Loads the real main
# scene, drives the Inventory autoload, and reads the HUD public helpers:
# held_visible(), held_face_colors(), held_face_points().

var failures := 0


func _initialize() -> void:
	_run.call_deferred()


func _run() -> void:
	var main: Node = load("res://main.tscn").instantiate()
	root.add_child(main)
	for i in 5:
		await process_frame
	var hud: CanvasLayer = null
	for child in main.get_children():
		if child is CanvasLayer:
			hud = child
	_check(hud != null, "the HUD exists")
	if hud == null:
		_finish()
		return
	var inventory: Node = root.get_node("Inventory")
	var blocks: Node = root.get_node("BlockRegistry")
	inventory.set_slot(0, &"", 0)
	_check(not hud.held_visible(), "an empty hand shows no held block")
	inventory.set_slot(0, &"stone", 1)
	_check(hud.held_visible(), "a block item shows a held block")
	var colors: Array[Color] = hud.held_face_colors()
	var points: Array[PackedVector2Array] = hud.held_face_points()
	_check(colors.size() == 3 and points.size() == 3, "the held block has 3 faces")
	var quads := true
	for face_points in points:
		if face_points.size() != 4:
			quads = false
	_check(quads, "every held face is a quad")
	if colors.size() == 3:
		_check(colors[0].v > colors[1].v, "the top face is brighter than the left")
		_check(colors[1].v > colors[2].v, "the left face is brighter than the right")
		var block = blocks.get_by_id(&"stone")
		_check(
			block != null and colors[0].v > block.color.v,
			"the top face is lighter than the block colour"
		)
	inventory.set_slot(0, &"stick", 1)
	_check(not hud.held_visible(), "an item with no block shows no held block")
	inventory.set_slot(0, &"", 0)
	inventory.set_slot(1, &"stone", 1)
	hud._select_slot(1)
	var visible_on_block := hud.held_visible()
	hud._select_slot(0)
	_check(
		visible_on_block and not hud.held_visible(),
		"the held block follows the selected slot"
	)
	_finish()


func _finish() -> void:
	if failures == 0:
		print("smoke_held: ALL CHECKS PASS")
		quit(0)
	else:
		print("smoke_held: %d CHECK(S) FAILED" % failures)
		quit(1)


func _check(condition: bool, label: String) -> void:
	if condition:
		print("PASS: " + label)
	else:
		print("FAIL: " + label)
		failures += 1
```

Do not create a `.uid` file by hand; the engine may create it.

## Checks (run from the project root, exact commands)

1. `.\Godot_v4.7.2-stable_win64_console.exe --headless --path . --script res://tests/smoke_held.gd`
   -> exit 0, exactly 10 `PASS:` lines, 0 `FAIL:`, `ALL CHECKS PASS`.
2. `.\Godot_v4.7.2-stable_win64_console.exe --headless --path . --script res://tests/probe_shadows.gd`
   -> exit 0, 10 `PASS` (HUD settings regression).
3. `.\Godot_v4.7.2-stable_win64_console.exe --headless --path . --script res://tests/smoke_inventory.gd`
   -> exit 0, 14 `PASS`.
4. `.\Godot_v4.7.2-stable_win64_console.exe --headless --path . --quit-after 600`
   -> exit 0, no `SCRIPT ERROR`, no `ERROR:`, at least one
   `[chunkworld] planted`.

## Stop conditions

- If `smoke_held` cannot find the `Inventory` autoload after two different
  attempts, stop and report the exact error instead of editing unrelated files.
- If the same gate fails twice, stop and report the exact output.
- Do not touch any file outside the allowlist; report anything else as blocked.

## Report format

Files changed with a one-line summary each; for every check: command, exit
code, and the exact PASS/FAIL counts you observed; anything skipped (`not run`)
with the reason; any edit you wanted to make outside the allowlist (do not make
it).
