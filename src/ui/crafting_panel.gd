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
var _prev_mouse_mode: int = Input.MOUSE_MODE_CAPTURED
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
	_prev_mouse_mode = Input.mouse_mode
	Input.mouse_mode = Input.MOUSE_MODE_VISIBLE


func close_panel() -> void:
	_open = false
	_panel.visible = false
	Input.mouse_mode = _prev_mouse_mode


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
