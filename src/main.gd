extends Node3D

const PlayerScene := preload("res://src/player/player.tscn")
const WorldScene := preload("res://src/world/chunk_world.gd")
const HudScene := preload("res://src/ui/hud.gd")
const DropManagerScene := preload("res://src/world/item_drop_manager.gd")
const MobSpawnerScene := preload("res://src/world/mob_spawner.gd")

var _world
var _player


func _ready() -> void:
	_build_environment()
	_build_sun()
	var world = WorldScene.new()
	add_child(world)
	var hud = HudScene.new()
	add_child(hud)
	hud.rebuild_requested.connect(_on_rebuild_requested)
	var player := PlayerScene.instantiate()
	add_child(player)
	var spawn: Vector3 = world.find_spawn_point()
	player.position = spawn
	player.spawn_point = spawn
	var drops = DropManagerScene.new()
	add_child(drops)
	drops.setup(player)
	var mobs = MobSpawnerScene.new()
	add_child(mobs)
	mobs.setup(player, world)
	_world = world
	_player = player


func _process(_delta: float) -> void:
	if _world == null or _player == null:
		return
	_world.update_streaming(_player.global_position)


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


func _build_environment() -> void:
	var environment := Environment.new()
	var sky := Sky.new()
	var sky_material := ProceduralSkyMaterial.new()
	sky.sky_material = sky_material
	environment.sky = sky
	environment.background_mode = Environment.BG_SKY
	environment.ambient_light_source = Environment.AMBIENT_SOURCE_SKY
	var world_environment := WorldEnvironment.new()
	world_environment.environment = environment
	add_child(world_environment)


func _build_sun() -> void:
	var sun := DirectionalLight3D.new()
	sun.rotation_degrees = Vector3(-50.0, -30.0, 0.0)
	sun.shadow_enabled = true
	sun.add_to_group(&"sun")
	var chunks := clampi(int(ProjectSettings.get_setting("voxel/shadow_chunks", 6)), 1, 16)
	sun.directional_shadow_max_distance = chunks * 16.0
	add_child(sun)