extends CharacterBody3D

@export var walk_speed := 4.3
@export var sprint_speed := 6.0
@export var fly_speed := 10.0
@export var fly_accel := 30.0
@export var jump_velocity := 7.35
@export var jump_cut_velocity := 6.0
@export var gravity := 18.0
@export var ground_accel := 40.0
@export var air_accel := 10.0
@export var ground_friction := 40.0
@export var air_friction := 6.0
@export var max_fall_speed := 30.0
@export var spawn_point := Vector3(0, 2, 0)

var flying := false


func _physics_process(delta: float) -> void:
	var input_dir := Input.get_vector(&"move_left", &"move_right", &"move_forward", &"move_back")
	var direction := (transform.basis * Vector3(input_dir.x, 0, input_dir.y)).normalized()
	if Input.is_action_just_pressed(&"toggle_flight"):
		set_flight(not flying)
	if flying:
		velocity.x = move_toward(velocity.x, direction.x * fly_speed, fly_accel * delta)
		velocity.z = move_toward(velocity.z, direction.z * fly_speed, fly_accel * delta)
		if Input.is_action_pressed(&"jump"):
			velocity.y = move_toward(velocity.y, fly_speed, fly_accel * delta)
		elif Input.is_action_pressed(&"sprint"):
			velocity.y = move_toward(velocity.y, -fly_speed, fly_accel * delta)
		else:
			velocity.y = move_toward(velocity.y, 0.0, fly_accel * delta)
		move_and_slide()
		return
	var speed := walk_speed
	if Input.is_action_pressed(&"sprint"):
		speed = sprint_speed
	var target := direction * speed
	var on_floor := is_on_floor()
	var accel := ground_accel if on_floor else air_accel
	var friction := ground_friction if on_floor else air_friction
	if direction != Vector3.ZERO:
		velocity.x = move_toward(velocity.x, target.x, accel * delta)
		velocity.z = move_toward(velocity.z, target.z, accel * delta)
	else:
		velocity.x = move_toward(velocity.x, 0.0, friction * delta)
		velocity.z = move_toward(velocity.z, 0.0, friction * delta)
	var jump_held := Input.is_action_pressed(&"jump")
	if on_floor and velocity.y <= 0.0 and jump_held:
		velocity.y = jump_velocity
	elif not on_floor:
		velocity.y = maxf(velocity.y - gravity * delta, -max_fall_speed)
		if Input.is_action_just_released(&"jump") and velocity.y > 0.0:
			velocity.y = minf(velocity.y, jump_cut_velocity)
	else:
		velocity.y = 0.0
	move_and_slide()
	if global_position.y < -10.0:
		global_position = spawn_point
		velocity = Vector3.ZERO


func set_flight(enabled: bool) -> void:
	flying = enabled


func toggle_flight() -> void:
	set_flight(not flying)
