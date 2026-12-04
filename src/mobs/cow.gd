extends CharacterBody3D

# P5-01: the cow mob. Built entirely in code (no .tscn): the spawner calls
# Cow.new() and setup(). The cow wanders on the surface, flees LMB hits,
# and when its health runs out it drops meat into the item_drops pool.

const CowType = preload("res://src/data/mobs/cow.tres")

const GRAVITY := 18.0
const COLOR_BODY := Color(0.92, 0.92, 0.9)
const COLOR_DARK := Color(0.12, 0.12, 0.12)
const COLOR_HORN := Color(0.85, 0.8, 0.65)

var type: MobType = CowType
var health: int = 0

var _world = null
var _rng: RandomNumberGenerator = RandomNumberGenerator.new()
var _wander_left := 0.0
var _wander_dir := Vector3.ZERO
var _flee_timer := 0.0
var _flee_dir := Vector3.ZERO
var _dead := false
var _built := false


func _ready() -> void:
	_rng.randomize()


func setup(config: MobType, world_node: Node) -> void:
	type = config
	_world = world_node
	health = config.max_health
	if not _built:
		_built = true
		_build_skin()
		_build_collision()


func take_hit(amount: int, from: Vector3) -> void:
	if _dead:
		return
	health -= amount
	if health <= 0:
		_die()
		return
	var away := global_position - from
	away.y = 0.0
	if away.length() > 0.001:
		_flee_dir = away.normalized()
	else:
		_flee_dir = Vector3(1.0, 0.0, 0.0)
	_flee_timer = type.flee_time


func is_fleeing() -> bool:
	return _flee_timer > 0.0


func is_alive() -> bool:
	return health > 0


func _physics_process(delta: float) -> void:
	if _dead:
		return
	if _flee_timer > 0.0:
		_flee_timer = maxf(0.0, _flee_timer - delta)
	elif _wander_left > 0.0:
		_wander_left -= delta
	if not is_on_floor():
		velocity.y -= GRAVITY * delta
	else:
		velocity.y = 0.0
	if _flee_timer > 0.0:
		velocity.x = _flee_dir.x * type.flee_speed
		velocity.z = _flee_dir.z * type.flee_speed
	else:
		if _wander_left <= 0.0 or is_on_wall():
			_pick_wander_dir()
		velocity.x = _wander_dir.x * type.move_speed
		velocity.z = _wander_dir.z * type.move_speed
	move_and_slide()


func _pick_wander_dir() -> void:
	var angle := _rng.randf() * TAU
	_wander_dir = Vector3(cos(angle), 0.0, sin(angle))
	_wander_left = type.wander_interval


func _die() -> void:
	if _dead:
		return
	_dead = true
	var count := _roll_drop_count()
	var drops = get_tree().get_first_node_in_group(&"item_drops")
	if drops != null:
		drops.spawn_drop(type.drop_item, count, 0, global_position + Vector3(0, 0.3, 0), global_position.y, Color(0.78, 0.36, 0.33))
	else:
		Inventory.add_item(type.drop_item, count, 64)
	queue_free()


func _roll_drop_count() -> int:
	if type.drop_max < type.drop_min:
		return type.drop_min
	return type.drop_min + (_rng.randi() % (type.drop_max - type.drop_min + 1))


# All skin parts are direct children so the mob reads as one body to the
# physics ray and to any later skin animation. The cow faces +X; legs rest
# on y = 0 (the root sits on the ground), the top of the horns is ~1.4 m.
func _build_skin() -> void:
	_part(Vector3(1.15, 0.55, 0.62), Vector3(0.0, 0.75, 0.0), COLOR_BODY)
	_part(Vector3(0.45, 0.45, 0.45), Vector3(0.72, 0.95, 0.0), COLOR_BODY)
	_leg(0.42, 0.2)
	_leg(0.42, -0.2)
	_leg(-0.42, 0.2)
	_leg(-0.42, -0.2)
	_part(Vector3(0.08, 0.22, 0.08), Vector3(0.82, 1.24, 0.14), COLOR_HORN)
	_part(Vector3(0.08, 0.22, 0.08), Vector3(0.82, 1.24, -0.14), COLOR_HORN)
	_part(Vector3(0.07, 0.07, 0.07), Vector3(0.96, 1.0, 0.14), COLOR_DARK)
	_part(Vector3(0.07, 0.07, 0.07), Vector3(0.96, 1.0, -0.14), COLOR_DARK)
	_part(Vector3(0.35, 0.3, 0.03), Vector3(-0.1, 0.85, 0.315), COLOR_DARK)
	_part(Vector3(0.35, 0.3, 0.03), Vector3(-0.1, 0.85, -0.315), COLOR_DARK)


func _leg(x: float, z: float) -> void:
	_part(Vector3(0.16, 0.45, 0.16), Vector3(x, 0.225, z), COLOR_BODY)
	_part(Vector3(0.18, 0.08, 0.18), Vector3(x, 0.04, z), COLOR_DARK)


func _part(size: Vector3, pos: Vector3, color: Color) -> void:
	var mesh := MeshInstance3D.new()
	var box := BoxMesh.new()
	box.size = size
	var material := StandardMaterial3D.new()
	material.albedo_color = color
	box.material = material
	mesh.mesh = box
	mesh.position = pos
	add_child(mesh)


func _build_collision() -> void:
	var shape_node := CollisionShape3D.new()
	var shape := CapsuleShape3D.new()
	shape.radius = 0.45
	shape.height = 1.3
	shape_node.shape = shape
	shape_node.position = Vector3(0.0, 0.65, 0.0)
	add_child(shape_node)
