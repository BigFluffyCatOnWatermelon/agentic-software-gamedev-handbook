extends Node

# Registers every input action at startup. Idempotent: an action that already
# exists (for example added by hand in project.godot) is left untouched.


func _ready() -> void:
	_add_key(&"move_forward", KEY_W)
	_add_key(&"move_back", KEY_S)
	_add_key(&"move_left", KEY_A)
	_add_key(&"move_right", KEY_D)
	_add_key(&"jump", KEY_SPACE)
	_add_key(&"sprint", KEY_SHIFT)
	_add_key(&"toggle_mouse", KEY_ESCAPE)
	_add_key(&"toggle_flight", KEY_V)
	_add_key(&"toggle_crafting", KEY_E)
	_add_mouse(&"break_block", MOUSE_BUTTON_LEFT)
	_add_mouse(&"place_block", MOUSE_BUTTON_RIGHT)
	_add_key(&"hotbar_1", KEY_1)
	_add_key(&"hotbar_2", KEY_2)
	_add_key(&"hotbar_3", KEY_3)
	_add_key(&"hotbar_4", KEY_4)
	_add_key(&"hotbar_5", KEY_5)
	_add_key(&"hotbar_6", KEY_6)
	_add_key(&"hotbar_7", KEY_7)
	_add_key(&"hotbar_8", KEY_8)
	_add_key(&"hotbar_9", KEY_9)


func _add_key(action: StringName, keycode: int) -> void:
	if InputMap.has_action(action):
		return
	InputMap.add_action(action)
	var event := InputEventKey.new()
	event.physical_keycode = keycode
	InputMap.action_add_event(action, event)


func _add_mouse(action: StringName, button_index: int) -> void:
	if InputMap.has_action(action):
		return
	InputMap.add_action(action)
	var event := InputEventMouseButton.new()
	event.button_index = button_index
	InputMap.action_add_event(action, event)
