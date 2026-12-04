extends Node3D

# P5-02: keeps a small herd of cows around the player. Cows spawn on the
# surface of an already loaded column (height_at < 0 skips unloaded spots),
# die-out and far cows are despawned, and the herd is topped back up one
# cow per RESPAWN_DELAY tick. The spawner only reads the world, never writes
# blocks.

const CowScript := preload("res://src/mobs/cow.gd")
const CowTypeRes := preload("res://src/data/mobs/cow.tres")

const MAX_COWS := 6
const SPAWN_MIN := 8.0
const SPAWN_MAX := 20.0
const KEEP_RADIUS := 48.0
const RESPAWN_DELAY := 4.0

var _world = null
var _player: Node3D = null
var _cows: Array = []
var _rng: RandomNumberGenerator
var _respawn_left := RESPAWN_DELAY


func _ready() -> void:
	add_to_group(&"mobs")
	_rng = RandomNumberGenerator.new()
	_rng.randomize()


func setup(player: Node3D, world_node: Node) -> void:
	_player = player
	_world = world_node
	for i in range(3):
		_spawn_one()


func spawn_cow_at(position: Vector3) -> Node:
	var cow = CowScript.new()
	cow.setup(CowTypeRes, _world)
	cow.position = position
	add_child(cow)
	_cows.append(cow)
	return cow


func count() -> int:
	var live := 0
	for cow in _cows:
		if is_instance_valid(cow) and cow.is_alive():
			live += 1
	return live


func _process(delta: float) -> void:
	_respawn_left -= delta
	if _respawn_left > 0.0:
		return
	_respawn_left = RESPAWN_DELAY
	_cull_cows()
	if count() < MAX_COWS:
		_spawn_one()


func _spawn_one() -> void:
	if _player == null or _world == null:
		return
	for attempt in range(10):
		var angle := _rng.randf() * TAU
		var dist := _rng.randf_range(SPAWN_MIN, SPAWN_MAX)
		var x: float = _player.global_position.x + cos(angle) * dist
		var z: float = _player.global_position.z + sin(angle) * dist
		var h: int = _world.height_at(int(floor(x)), int(floor(z)))
		if h >= 0:
			spawn_cow_at(Vector3(x, float(h) + 2.0, z))
			return


func _cull_cows() -> void:
	var kept: Array = []
	for cow in _cows:
		if not is_instance_valid(cow):
			continue
		if not cow.is_alive():
			cow.queue_free()
			continue
		if _player != null and cow.global_position.distance_to(_player.global_position) > KEEP_RADIUS:
			cow.queue_free()
			continue
		kept.append(cow)
	_cows = kept
