# Brief P3-05 — data-driven crafting (grid + recipes)

**Cycle:** P3-05 (scored, weight 4). **Owner:** `implementer`. **Cycle id for the report:** `c-p3-05`.
**Language:** code, comments, identifiers and tests in English; keep the existing file style (tabs, typed GDScript, no `class_name` on new scripts — D21).

## Goal (one observable result)

Press **E** — a crafting panel opens with a 3x3 grid and a result button. Put two `stone` cells in the grid (left-click cycles a cell: empty → stone → stick → meat, right-click clears) — the result button shows `Stick x1`. Click the result: two stones leave the inventory and one stick appears (the hotbar count updates through `Inventory.changed`). The recipe comes only from the `Recipe` data (station `hand`, pattern, output, `cook_time`), not from code branches. A recipe of another station does not match. Press E again — the panel closes.

## Current state (verified by the orchestrator)

- `src/core/inventory.gd` (autoload `Inventory`): `slot_count() == 36`, `item_at(slot)`, `count_at(slot)`, `total_count(id)`, `remove_item(slot, count) -> int`, `add_item(id, count, max_stack := 64) -> int`, signal `changed`.
- `src/core/item_registry.gd`: `ItemRegistry.get_all() -> Array[ItemType]`, `get_item(id) -> ItemType` (nullable), `ids() -> Array[StringName]` (stone, stick, meat).
- `src/ui/hud.gd`: builds all UI in code; `_unhandled_input` handles `toggle_mouse` and `hotbar_N`; `_ui` is a full-rect `Control`; `_build_settings()` is called from `_ready()`.
- `src/core/input_actions.gd`: `_ready()` registers every action with `_add_key(action, keycode)` / `_add_mouse`; already registers `toggle_mouse` (ESC) and `toggle_flight` (V).
- No recipe/crafting code exists anywhere. `project.godot` needs no change: input actions are registered at startup.

## Files allowed (do not edit anything else)

1. `src/data/recipe.gd` — **new**.
2. `src/data/recipes/stick_from_stone.tres` — **new**.
3. `src/core/recipe_registry.gd` — **new**.
4. `src/core/crafting.gd` — **new**.
5. `src/ui/crafting_panel.gd` — **new**.
6. `src/ui/hud.gd` — add the panel and the toggle.
7. `src/core/input_actions.gd` — add `toggle_crafting` (KEY_E).
8. `tests/probe_crafting.gd` — **new**.

Do not touch `inventory.gd`, `item_registry.gd`, `block_*`, `src/world/*`, `src/player/*`, `main.gd`, `project.godot`, other tests. No new `class_name`; reference new scripts with `preload(...)` only.

## Required design (follow exactly)

### 1. `src/data/recipe.gd`

```gdscript
extends Resource

@export var station: StringName = &"hand"
@export var pattern: Array[StringName] = []
@export var output_item_id: StringName = &""
@export_range(1, 64) var output_count: int = 1
@export var cook_time: float = 0.0
```

### 2. `src/data/recipes/stick_from_stone.tres`

```
[gd_resource type="Resource" format=3]

[ext_resource type="Script" path="res://src/data/recipe.gd" id="1_r"]

[resource]
script = ExtResource("1_r")
station = &"hand"
pattern = Array[StringName]([&"stone", &"stone", &"", &"", &"", &"", &"", &"", &""])
output_item_id = &"stick"
output_count = 1
cook_time = 0.0
```

### 3. `src/core/recipe_registry.gd`

```gdscript
extends RefCounted

const RECIPES := [
	preload("res://src/data/recipes/stick_from_stone.tres"),
]


static func get_all() -> Array:
	return RECIPES.duplicate()
```

### 4. `src/core/crafting.gd` (pure; one place that decides what a grid makes)

```gdscript
extends RefCounted

const RecipeRegistryScript := preload("res://src/core/recipe_registry.gd")
const ItemRegistryScript := preload("res://src/core/item_registry.gd")

const GRID_SIZE := 9


static func empty_grid() -> Array[StringName]:
	var grid: Array[StringName] = []
	for i in GRID_SIZE:
		grid.append(&"")
	return grid


static func matches(recipe: Resource, station: StringName, grid: Array[StringName]) -> bool:
	if recipe == null or recipe.station != station:
		return false
	if recipe.pattern.size() != GRID_SIZE or grid.size() != GRID_SIZE:
		return false
	for i in GRID_SIZE:
		if recipe.pattern[i] != grid[i]:
			return false
	return true


static func find(station: StringName, grid: Array[StringName]) -> Resource:
	for recipe in RecipeRegistryScript.get_all():
		if matches(recipe, station, grid):
			return recipe
	return null


static func requirements(recipe: Resource) -> Dictionary:
	var need := {}
	if recipe == null:
		return need
	for id in recipe.pattern:
		if id == &"":
			continue
		need[id] = int(need.get(id, 0)) + 1
	return need


static func can_craft(inventory, recipe: Resource) -> bool:
	var need := requirements(recipe)
	if need.is_empty():
		return false
	for id in need:
		if inventory.total_count(id) < int(need[id]):
			return false
	return true


static func craft(inventory, recipe: Resource) -> bool:
	if not can_craft(inventory, recipe):
		return false
	var need := requirements(recipe)
	for id in need:
		var left: int = int(need[id])
		for slot in inventory.slot_count():
			if left <= 0:
				break
			if inventory.item_at(slot) == id:
				left -= inventory.remove_item(slot, left)
	inventory.add_item(recipe.output_item_id, recipe.output_count, _stack_size(recipe.output_item_id))
	return true


static func find_and_craft(inventory, station: StringName, grid: Array[StringName]) -> Resource:
	var recipe := find(station, grid)
	if recipe == null:
		return null
	if not craft(inventory, recipe):
		return null
	return recipe


static func _stack_size(id: StringName) -> int:
	var item = ItemRegistryScript.get_item(id)
	if item == null:
		return 64
	return item.stack_size
```

### 5. `src/ui/crafting_panel.gd`

```gdscript
extends Control

# Data-driven crafting panel: a 3x3 grid of item cells, a result button and a
# close button. Left-clicking a cell cycles its item through the registered
# items (empty first), right-clicking clears it. The result button crafts the
# matched recipe by consuming items from the Inventory autoload.
# Group `crafting` is the probe hook.

const CraftingScript := preload("res://src/core/crafting.gd")
const ItemRegistryScript := preload("res://src/core/item_registry.gd")

const GRID_SIZE := 9
const STATION := &"hand"
const CELL_SIZE := 48.0
const PANEL_WIDTH := 260

var _panel: PanelContainer
var _cells: Array[Button] = []
var _result: Button
var _open := false
var _grid_items: Array[StringName] = []
var _order: Array[StringName] = []


func _ready() -> void:
	add_to_group(&"crafting")
	set_anchors_preset(Control.PRESET_FULL_RECT)
	mouse_filter = Control.MOUSE_FILTER_IGNORE
	_order = [&""]
	for id in ItemRegistryScript.ids():
		_order.append(id)
	for i in GRID_SIZE:
		_grid_items.append(&"")
	_build_panel()
	_refresh()
	_panel.visible = false


func _build_panel() -> void:
	_panel = PanelContainer.new()
	_panel.set_anchors_preset(Control.PRESET_CENTER)
	_panel.custom_minimum_size = Vector2(PANEL_WIDTH, 0)
	add_child(_panel)
	var vbox := VBoxContainer.new()
	_panel.add_child(vbox)
	var title := Label.new()
	title.text = "Crafting (E to close)"
	vbox.add_child(title)
	var row := HBoxContainer.new()
	vbox.add_child(row)
	var grid := GridContainer.new()
	grid.columns = 3
	row.add_child(grid)
	for i in GRID_SIZE:
		var cell := Button.new()
		cell.custom_minimum_size = Vector2(CELL_SIZE, CELL_SIZE)
		cell.focus_mode = Control.FOCUS_NONE
		cell.pressed.connect(_on_cell_cycle.bind(i))
		cell.gui_input.connect(_on_cell_input.bind(i))
		grid.add_child(cell)
		_cells.append(cell)
	var side := VBoxContainer.new()
	row.add_child(side)
	_result = Button.new()
	_result.custom_minimum_size = Vector2(72, CELL_SIZE)
	_result.focus_mode = Control.FOCUS_NONE
	_result.pressed.connect(craft_result)
	side.add_child(_result)
	var close := Button.new()
	close.text = "Close"
	close.focus_mode = Control.FOCUS_NONE
	close.pressed.connect(close_panel)
	side.add_child(close)


func is_open() -> bool:
	return _open


func toggle() -> void:
	if _open:
		close_panel()
	else:
		open_panel()


func open_panel() -> void:
	_open = true
	_panel.visible = true
	Input.mouse_mode = Input.MOUSE_MODE_VISIBLE


func close_panel() -> void:
	_open = false
	_panel.visible = false
	Input.mouse_mode = Input.MOUSE_MODE_CAPTURED


func grid_item(slot: int) -> StringName:
	if slot < 0 or slot >= GRID_SIZE:
		return &""
	return _grid_items[slot]


func cycle_cell(slot: int) -> void:
	if slot < 0 or slot >= GRID_SIZE:
		return
	var current: StringName = _grid_items[slot]
	var index := _order.find(current)
	if index < 0:
		index = 0
	_grid_items[slot] = _order[(index + 1) % _order.size()]
	_refresh()


func clear_cell(slot: int) -> void:
	if slot < 0 or slot >= GRID_SIZE:
		return
	_grid_items[slot] = &""
	_refresh()


func result_item() -> StringName:
	var recipe := _matched()
	if recipe == null:
		return &""
	return recipe.output_item_id


func craft_result() -> bool:
	var recipe := _matched()
	if recipe == null:
		return false
	if not CraftingScript.craft(Inventory, recipe):
		return false
	_refresh()
	return true


func _matched() -> Resource:
	return CraftingScript.find(STATION, _grid_items)


func _refresh() -> void:
	for i in GRID_SIZE:
		_cells[i].text = _cell_text(_grid_items[i])
	var recipe := _matched()
	if recipe == null:
		_result.text = "-"
		_result.disabled = true
	else:
		_result.text = "%s x%d" % [_cell_text(recipe.output_item_id), recipe.output_count]
		_result.disabled = false


func _cell_text(id: StringName) -> String:
	if id == &"":
		return "-"
	var item = ItemRegistryScript.get_item(id)
	if item == null:
		return String(id)
	return item.display_name


func _on_cell_cycle(slot: int) -> void:
	cycle_cell(slot)


func _on_cell_input(event: InputEvent, slot: int) -> void:
	var mb := event as InputEventMouseButton
	if mb == null or not mb.pressed or mb.button_index != MOUSE_BUTTON_RIGHT:
		return
	clear_cell(slot)
	accept_event()
```

### 6. `src/ui/hud.gd` (three small hunks, nothing else changes)

1. Next to the `SLOTS` const (line 5) add:

```gdscript
const CraftingPanelScene := preload("res://src/ui/crafting_panel.gd")
```

2. After `var _held_points: Array[PackedVector2Array] = []` (line 30) add:

```gdscript
var _crafting: Control
```

3. `_ready()`: after `_build_settings()` (line 42) add `_build_crafting()`; then add this function right after `_ready()`:

```gdscript
func _build_crafting() -> void:
	_crafting = CraftingPanelScene.new()
	_ui.add_child(_crafting)
```

4. `_unhandled_input`: right after the `toggle_mouse` block (the two lines with `_toggle_settings(); return`) add:

```gdscript
	if event.is_action_pressed(&"toggle_crafting"):
		if _crafting != null:
			_crafting.toggle()
		return
```

### 7. `src/core/input_actions.gd`

After `_add_key(&"toggle_flight", KEY_V)` add:

```gdscript
	_add_key(&"toggle_crafting", KEY_E)
```

### 8. `tests/probe_crafting.gd` (new, `extends SceneTree`)

Copy the structure of `tests/probe_drops.gd` (double `await process_frame`, `_check(condition, label)` printing `PASS:`/`FAIL:`, final `ALL CHECKS PASS` + `quit(0)` / `%d CHECK(S) FAILED` + `quit(1)`). Preload `res://src/core/crafting.gd`, `res://src/data/recipe.gd`, `res://src/core/inventory.gd`; use `load("res://main.tscn")` for the panel section.

Pure section (one `PASS:` per assertion):

1. `empty_grid()` has size 9 and every cell is `&""`.
2. Build `grid` from `empty_grid()`, set cells 0 and 1 to `&"stone"`; `find(&"hand", grid)` returns a non-null recipe with `output_item_id == &"stick"` and `output_count == 1`.
3. `find(&"hand", empty_grid()) == null`.
4. `find(&"furnace", grid) == null` (the station gate).
5. `requirements(recipe)` equals `{&"stone": 2}` (size 1 and the value is 2).
6. `matches(recipe, &"hand", grid) == true` and `matches(recipe, &"furnace", grid) == false`.
7. A synthetic recipe from `RecipeScript.new()` (`station = &"furnace"`, `pattern` = one meat at cell 0, `output_item_id = &"meat"`, `cook_time = 2.0`): `matches(synthetic, &"furnace", meat_grid) == true`, `matches(synthetic, &"hand", meat_grid) == false`, and `synthetic.cook_time == 2.0`, where `meat_grid` is `empty_grid()` with cell 0 set to `&"meat"`.
8. Pure inventory `InventoryScript.new()`: `craft(inv, recipe) == false` when empty and `inv.total_count(&"stick") == 0`; `inv.set_slot(0, &"stone", 1)` and a second call still `false` (needs 2); add `inv.set_slot(1, &"stone", 1)` -> `craft(inv, recipe) == true`, `inv.total_count(&"stone") == 0`, `inv.total_count(&"stick") == 1`.
9. `can_craft(inv, recipe) == false` now and `find_and_craft(inv, &"hand", grid) == null` (no ingredients left).
10. `inv.add_item(&"stone", 2, 64)` then `find_and_craft(inv, &"hand", grid)` returns the recipe, the stone count is 0 and the stick count is 2.

Integration section (real `main.tscn`):

11. Instantiate, `root.add_child(main)`, `await process_frame` twice; exactly one node in group `crafting` and `is_open()` is false.
12. `toggle()` -> `is_open() == true`; `toggle()` -> `false`; call `open_panel()` for the rest and assert `_grid` is not shared: set `cycle_cell(0)` twice -> `grid_item(0) == &"stick"` (empty -> stone -> stick); `clear_cell(0)` -> `grid_item(0) == &""`.
13. `cycle_cell(0)` and `cycle_cell(1)` (both stone), `result_item() == &"stick"`; `Inventory.set_slot(10, &"stone", 2)`; `craft_result() == true`; `Inventory.total_count(&"stick") == 1` and `total_count(&"stone") == 0`.
14. `craft_result() == false` with the stones gone; `result_item()` is still `&"stick"`; `close_panel()` -> `is_open() == false`.

## Checks (run all; report `passed`/`failed` with exit codes and real output tails)

```
.\Godot_v4.7.2-stable_win64_console.exe --headless --path . --script res://tests/probe_crafting.gd
.\Godot_v4.7.2-stable_win64_console.exe --headless --path . --script res://tests/smoke_inventory.gd
.\Godot_v4.7.2-stable_win64_console.exe --headless --path . --script res://tests/smoke_items.gd
.\Godot_v4.7.2-stable_win64_console.exe --headless --path . --quit-after 120
```

Expected: `probe_crafting` `ALL CHECKS PASS` exit 0 (state the PASS count); `smoke_inventory` 14 PASS exit 0 (the pre-existing exit-time `1 resources still in use` error is allowed); `smoke_items` 23 PASS exit 0; boot exit 0 with no `SCRIPT ERROR`.

## Constraints and stop conditions

- Preserve every existing behaviour and signature outside the listed hunks; do not refactor unrelated code or rename existing members.
- No new dependencies, no `class_name`, no `project.godot` change, no save/load (P3-07 later), no furnace UI (B-04).
- Godot 4 notes: `Button.pressed.connect(_on_cell_cycle.bind(i))` and `Button.gui_input.connect(_on_cell_input.bind(i))`; `Button.disabled` is a property; `StringName` interpolation `String(id)` is valid.
- If the same check fails twice with the same error, stop and report the exact command, exit code and error tail. Do not disable, delete or weaken a test.
- If `pattern = Array[StringName]([...])` fails to parse in the `.tres`, report the exact error; do not switch to untyped arrays silently.
- Report: files changed, each check with `passed`/`failed`/`not run` + exit code + a 1-3 line evidence tail, and any deviation from this brief.




