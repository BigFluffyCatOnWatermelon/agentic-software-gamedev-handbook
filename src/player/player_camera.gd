extends Camera3D

const MAX_PITCH := 1.5

@export var sensitivity := 0.0025


func _ready() -> void:
	Input.mouse_mode = Input.MOUSE_MODE_CAPTURED


func _unhandled_input(event: InputEvent) -> void:
	var motion := event as InputEventMouseMotion
	if motion != null and Input.mouse_mode == Input.MOUSE_MODE_CAPTURED:
		_look(motion)
	var click := event as InputEventMouseButton
	if click != null and click.button_index == MOUSE_BUTTON_LEFT and click.pressed and Input.mouse_mode == Input.MOUSE_MODE_VISIBLE:
		Input.mouse_mode = Input.MOUSE_MODE_CAPTURED


func _look(motion: InputEventMouseMotion) -> void:
	var body := get_parent() as Node3D
	if body != null:
		body.rotate_y(-motion.relative.x * sensitivity)
	rotation.x = clampf(rotation.x - motion.relative.y * sensitivity, -MAX_PITCH, MAX_PITCH)


func toggle_mouse_capture() -> void:
	if Input.mouse_mode == Input.MOUSE_MODE_CAPTURED:
		Input.mouse_mode = Input.MOUSE_MODE_VISIBLE
	else:
		Input.mouse_mode = Input.MOUSE_MODE_CAPTURED
