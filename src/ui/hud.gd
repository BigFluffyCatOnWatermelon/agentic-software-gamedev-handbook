extends CanvasLayer

signal rebuild_requested(world_seed: int, features_seed: int)

const SLOTS := 9

const CraftingPanelScene := preload("res://src/ui/crafting_panel.gd")

const HELD_HALF_WIDTH := 56.0
const HELD_TOP_HEIGHT := 30.0
const HELD_SIDE_HEIGHT := 62.0

var _slots: Array[Panel] = []
var _slot_rects: Array[ColorRect] = []
var _slot_counts: Array[Label] = []
var _slot_bars: Array[ColorRect] = []
var _selected: int = 0
var _name_label: Label
var _crosshair: Control
var _ui: Control
var _settings: Control
var _radius_slider: HSlider
var _radius_value: Label
var _shadow_slider: HSlider
var _shadow_value: Label
var _world_seed_field: LineEdit
var _features_seed_field: LineEdit
var _rebuild_button: Button
var _rebuild_message: Label
var _held_root: Node2D
var _held_faces: Array[Polygon2D] = []
var _held_colors: Array[Color] = [Color.BLACK, Color.BLACK, Color.BLACK]
var _held_points: Array[PackedVector2Array] = []
var _crafting: Control


func _ready() -> void:
	_ui = Control.new()
	_ui.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_ui.set_anchors_preset(Control.PRESET_FULL_RECT)
	add_child(_ui)
	_build_crosshair()
	_build_held_item()
	_build_hotbar()
	_select_slot(0)
	_build_settings()
	_build_crafting()


func _build_crafting() -> void:
	_crafting = CraftingPanelScene.new()
	_ui.add_child(_crafting)


func _build_crosshair() -> void:
	_crosshair = Control.new()
	_crosshair.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_crosshair.set_anchors_preset(Control.PRESET_FULL_RECT)
	_ui.add_child(_crosshair)
	var size := get_viewport().get_visible_rect().size
	var center := size * 0.5
	var v := ColorRect.new()
	v.mouse_filter = Control.MOUSE_FILTER_IGNORE
	v.color = Color(1, 1, 1, 0.85)
	v.custom_minimum_size = Vector2(2, 12)
	v.position = center + Vector2(-1, -6)
	_crosshair.add_child(v)
	var h := ColorRect.new()
	h.mouse_filter = Control.MOUSE_FILTER_IGNORE
	h.color = Color(1, 1, 1, 0.85)
	h.custom_minimum_size = Vector2(12, 2)
	h.position = center + Vector2(-6, -1)
	_crosshair.add_child(h)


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


func _build_hotbar() -> void:
	var panel := PanelContainer.new()
	panel.mouse_filter = Control.MOUSE_FILTER_IGNORE
	panel.set_anchors_preset(Control.PRESET_CENTER_BOTTOM)
	panel.grow_horizontal = Control.GROW_DIRECTION_BOTH
	panel.grow_vertical = Control.GROW_DIRECTION_BEGIN
	panel.offset_bottom = -60
	_ui.add_child(panel)
	var vbox := VBoxContainer.new()
	vbox.mouse_filter = Control.MOUSE_FILTER_IGNORE
	panel.add_child(vbox)
	_name_label = Label.new()
	_name_label.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_name_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_name_label.add_theme_color_override("font_color", Color.WHITE)
	_name_label.add_theme_color_override("font_outline_color", Color.BLACK)
	_name_label.add_theme_constant_override("outline_size", 6)
	vbox.add_child(_name_label)
	var hbox := HBoxContainer.new()
	hbox.mouse_filter = Control.MOUSE_FILTER_IGNORE
	hbox.alignment = BoxContainer.ALIGNMENT_CENTER
	hbox.add_theme_constant_override("separation", 4)
	vbox.add_child(hbox)
	for i in SLOTS:
		var slot := Panel.new()
		slot.mouse_filter = Control.MOUSE_FILTER_IGNORE
		slot.custom_minimum_size = Vector2(48, 48)
		var rect := ColorRect.new()
		rect.mouse_filter = Control.MOUSE_FILTER_IGNORE
		rect.set_anchors_preset(Control.PRESET_FULL_RECT)
		slot.add_child(rect)
		var count := Label.new()
		count.mouse_filter = Control.MOUSE_FILTER_IGNORE
		count.anchor_left = 0.35
		count.anchor_right = 1.0
		count.anchor_top = 0.5
		count.anchor_bottom = 1.0
		count.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
		count.add_theme_color_override("font_color", Color.WHITE)
		count.add_theme_color_override("font_outline_color", Color.BLACK)
		count.add_theme_constant_override("outline_size", 4)
		slot.add_child(count)
		var bar := ColorRect.new()
		bar.mouse_filter = Control.MOUSE_FILTER_IGNORE
		bar.anchor_left = 0.0
		bar.anchor_right = 1.0
		bar.anchor_top = 1.0
		bar.anchor_bottom = 1.0
		bar.offset_left = 4.0
		bar.offset_right = -4.0
		bar.offset_top = -6.0
		bar.offset_bottom = -3.0
		bar.visible = false
		slot.add_child(bar)
		hbox.add_child(slot)
		_slots.append(slot)
		_slot_rects.append(rect)
		_slot_counts.append(count)
		_slot_bars.append(bar)
	Inventory.changed.connect(_refresh)
	_refresh()


func _select_slot(index: int) -> void:
	_selected = ((index % SLOTS) + SLOTS) % SLOTS
	Inventory.select(_selected)
	_refresh()


func _refresh() -> void:
	for i in _slots.size():
		var id := Inventory.item_at(i)
		var cnt := Inventory.count_at(i)
		_slot_rects[i].color = _color_for_item(id)
		if cnt > 0:
			_slot_counts[i].text = str(cnt)
		else:
			_slot_counts[i].text = ""
		var frac := durability_fraction(i)
		_slot_bars[i].visible = frac > 0.0
		if frac > 0.0:
			_slot_bars[i].color = Color(1.0 - frac, 0.9 * frac, 0.2, 1.0)
			# Width follows the remaining budget: anchor_right becomes the fraction
			# of the slot and the offsets keep the 4 px inset at both ends, so a
			# half-used tool draws a half-wide bar and a nearly worn one a sliver.
			_slot_bars[i].anchor_right = frac
			_slot_bars[i].offset_right = 4.0 - 8.0 * frac
		if i == _selected:
			_slots[i].modulate = Color(1, 1, 1, 1)
			_slots[i].add_theme_stylebox_override("panel", _active_style())
		else:
			_slots[i].modulate = Color(0.55, 0.55, 0.55, 1)
			_slots[i].remove_theme_stylebox_override("panel")
	_refresh_held_item()
	var item := ItemRegistry.get_item(Inventory.item_at(_selected))
	if item == null:
		_name_label.text = "Empty"
		BlockSelection.select_block(0)
		return
	_name_label.text = item.display_name
	var numeric := 0
	if item.place_block_id != &"":
		var block := BlockRegistry.get_by_id(item.place_block_id)
		if block != null:
			numeric = block.numeric_id
	BlockSelection.select_block(numeric)


func durability_fraction(slot: int) -> float:
	# Wear bar for one hotbar slot: 0.0 shows no bar at all — an empty slot, a
	# stackable item with no durability budget, a fully worn tool, or a tool
	# that still has its whole budget. Otherwise the fraction of the budget
	# left, so a half-used pickaxe gives 0.5.
	var item := ItemRegistry.get_item(Inventory.item_at(slot))
	if item == null or item.max_durability <= 0:
		return 0.0
	var left := Inventory.durability_at(slot)
	if left <= 0 or left >= item.max_durability:
		return 0.0
	return float(left) / float(item.max_durability)


func _color_for_item(id: StringName) -> Color:
	if id == &"":
		return Color(0.12, 0.12, 0.14, 1)
	var item := ItemRegistry.get_item(id)
	if item == null:
		return Color(0.6, 0.6, 0.6, 1)
	if item.place_block_id != &"":
		var block := BlockRegistry.get_by_id(item.place_block_id)
		if block != null:
			return block.color
	return Color(0.6, 0.45, 0.3, 1)


func _active_style() -> StyleBoxFlat:
	var s := StyleBoxFlat.new()
	s.bg_color = Color(0, 0, 0, 0)
	s.border_color = Color(1, 1, 1, 1)
	s.set_border_width_all(2)
	return s


func _unhandled_input(event: InputEvent) -> void:
	if event.is_action_pressed(&"toggle_mouse"):
		_toggle_settings()
		return
	if event.is_action_pressed(&"toggle_crafting"):
		if _crafting != null:
			_crafting.toggle()
		return
	for i in SLOTS:
		if event.is_action_pressed(&"hotbar_%d" % (i + 1)):
			_select_slot(i)
			return
	var mb := event as InputEventMouseButton
	if mb == null or not mb.pressed:
		return
	if mb.button_index == MOUSE_BUTTON_WHEEL_UP:
		_select_slot((_selected - 1 + SLOTS) % SLOTS)
	elif mb.button_index == MOUSE_BUTTON_WHEEL_DOWN:
		_select_slot((_selected + 1) % SLOTS)
func _build_settings() -> void:
	_settings = PanelContainer.new()
	_settings.visible = false
	_settings.set_anchors_preset(Control.PRESET_CENTER)
	_ui.add_child(_settings)
	var box := VBoxContainer.new()
	_settings.add_child(box)
	var title := Label.new()
	title.text = "Render radius"
	box.add_child(title)
	var row := HBoxContainer.new()
	box.add_child(row)
	_radius_slider = HSlider.new()
	_radius_slider.min_value = 2
	_radius_slider.max_value = 30
	_radius_slider.step = 1
	_radius_slider.custom_minimum_size = Vector2(220, 0)
	_radius_slider.value = 4
	_radius_slider.value_changed.connect(_apply_radius)
	row.add_child(_radius_slider)
	_radius_value = Label.new()
	_radius_value.text = "4"
	row.add_child(_radius_value)
	var world = get_tree().get_first_node_in_group(&"voxel_world")
	if world != null and world.has_method(&"stream_radius"):
		var current: int = world.stream_radius()
		_radius_slider.value = current
		_radius_value.text = str(current)
	var shadow_title := Label.new()
	shadow_title.text = "Shadow distance"
	box.add_child(shadow_title)
	var shadow_row := HBoxContainer.new()
	box.add_child(shadow_row)
	_shadow_slider = HSlider.new()
	_shadow_slider.min_value = 1
	_shadow_slider.max_value = 16
	_shadow_slider.step = 1
	_shadow_slider.custom_minimum_size = Vector2(220, 0)
	_shadow_slider.value = 6
	_shadow_slider.value_changed.connect(_apply_shadow)
	shadow_row.add_child(_shadow_slider)
	_shadow_value = Label.new()
	_shadow_value.text = "6 chunks (96 m)"
	shadow_row.add_child(_shadow_value)
	var sun := get_tree().get_first_node_in_group(&"sun") as DirectionalLight3D
	if sun != null:
		_shadow_slider.value = clampi(int(roundf(sun.directional_shadow_max_distance / 16.0)), 1, 16)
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


func _toggle_settings() -> void:
	_settings.visible = not _settings.visible
	if _settings.visible:
		Input.mouse_mode = Input.MOUSE_MODE_VISIBLE
	else:
		Input.mouse_mode = Input.MOUSE_MODE_CAPTURED

func _apply_radius(value: float) -> void:
	var radius := int(value)
	_radius_value.text = str(radius)
	var world = get_tree().get_first_node_in_group(&"voxel_world")
	if world != null and world.has_method(&"set_stream_radius"):
		world.set_stream_radius(radius)


func _apply_shadow(value: float) -> void:
	var chunks := int(value)
	_shadow_value.text = "%d chunks (%d m)" % [chunks, chunks * 16]
	var sun := get_tree().get_first_node_in_group(&"sun") as DirectionalLight3D
	if sun != null:
		sun.directional_shadow_max_distance = chunks * 16.0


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
	if rebuild_requested.get_connections().is_empty():
		_rebuild_message.text = "no rebuild handler"
		return
	rebuild_requested.emit(world_text.to_int(), features_text.to_int())
	_world_seed_field.text = str(world.world_seed)
	_features_seed_field.text = str(world.features_seed)
	_rebuild_message.text = "rebuilt: world=%d trees/caves=%d" % [
		world.world_seed, world.features_seed]
