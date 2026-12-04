class_name ChunkWorld
extends VoxelWorld

const RADIUS := 1
const CHUNK_SIZE := 16
const SECTION_COUNT := 8
const DEFAULT_STREAM_RADIUS := 4
const DEFAULT_COLLISION_RADIUS := 4
const MAX_JOBS := 2
const UNLOAD_MARGIN := 1
const MAX_UNLOADS_PER_UPDATE := 12
const WorldJobScript := preload("res://src/world/world_job.gd")
const AtlasScript := preload("res://src/world/block_texture_atlas.gd")
const VegetationScript := preload("res://src/world/vegetation_generator.gd")
const TerrainScript := preload("res://src/world/terrain_generator.gd")

@export var world_seed: int = 123456
var features_seed: int = -1

var _palette: Array[Color]
var _column_nodes: Dictionary = {}
var _queue: Array[Vector2i] = []
var _active: Array = []
var _centre := Vector2i(0, 0)
var _stream_radius := DEFAULT_STREAM_RADIUS
var _collision_radius := DEFAULT_COLLISION_RADIUS
var _collision_on: Dictionary = {}
var _collision_centre := Vector2i(2147483647, 2147483647)
var _vegetation = null
var _terrain = null
var _vegetation_done: Dictionary = {}
# B-22: player edits survive a streamed column leaving and coming back. Keyed
# by column position, then by the local block cell, and valued with the numeric
# block id the player left there. In memory only; an on-disk save is P3-07.
var _edits: Dictionary = {}

func _ready() -> void:
	add_to_group(&"voxel_world")
	_material = StandardMaterial3D.new()
	_material.vertex_color_use_as_albedo = true
	_material.albedo_texture = AtlasScript.build()
	_material.texture_filter = BaseMaterial3D.TEXTURE_FILTER_NEAREST
	_material.roughness = 0.9
	_palette = _build_palette()
	_vegetation = VegetationScript.new(world_seed)
	_terrain = TerrainScript.new(world_seed)
	features_seed = world_seed
	var setting_radius := int(ProjectSettings.get_setting("voxel/stream_radius", DEFAULT_STREAM_RADIUS))
	var env_radius := OS.get_environment("KAKA_STREAM_RADIUS")
	if env_radius != "":
		setting_radius = int(env_radius)
	_stream_radius = setting_radius
	_collision_radius = maxi(1, int(ProjectSettings.get_setting("voxel/collision_radius", DEFAULT_COLLISION_RADIUS)))
	for dz in range(-RADIUS, RADIUS + 1):
		for dx in range(-RADIUS, RADIUS + 1):
			_build_column(Vector2i(dx, dz))
	print("[chunkworld] built %d columns stream_radius=%d" % [_column_nodes.size(), _stream_radius])

func update_streaming(world_position: Vector3) -> void:
	_finish_jobs()
	_centre = ChunkColumn.world_to_column(int(floorf(world_position.x)), int(floorf(world_position.z)))
	_unload_far_columns()
	_refresh_queue(_centre)
	while _active.size() < MAX_JOBS and not _queue.is_empty():
		_start_job(_queue.pop_front())
	_sync_collision()

func column_count() -> int:
	return _column_nodes.size()

func stream_radius() -> int:
	return _stream_radius

func set_stream_radius(value: int) -> void:
	_stream_radius = clampi(value, 2, 30)

# Rebuild the streamed world from a new seed (D45). Runs on the main thread:
# every mounted column is unloaded and any finished job is discarded, the
# generators are reseeded, then the 3x3 block around `around` is rebuilt
# synchronously so the ground under the player exists again immediately; the
# rest of the radius streams back through `update_streaming`.
# Named `rebuild_seed`, not `rebuild`: `VoxelWorld.rebuild() -> void` exists in
# the parent class and GDScript has no overloading (D45).
func rebuild_seed(new_seed: int, around: Vector3, new_features: int = -1) -> void:
	for entry in _active:
		WorkerThreadPool.wait_for_task_completion(entry["id"])
	_active.clear()
	for position in _column_nodes.keys():
		_unload_column(position)
	_queue.clear()
	_collision_on.clear()
	_collision_centre = Vector2i(2147483647, 2147483647)
	_vegetation_done.clear()
	_edits.clear()
	world_seed = new_seed
	features_seed = new_features if new_features >= 0 else new_seed
	_vegetation = VegetationScript.new(features_seed)
	_terrain = TerrainScript.new(world_seed)
	_centre = ChunkColumn.world_to_column(int(floorf(around.x)), int(floorf(around.z)))
	for dz in range(-RADIUS, RADIUS + 1):
		for dx in range(-RADIUS, RADIUS + 1):
			_build_column(_centre + Vector2i(dx, dz))
	_sync_collision()
	print("[chunkworld] rebuilt seed=%d features=%d centre=%s" % [
		world_seed, features_seed, _centre])

func _refresh_queue(centre: Vector2i) -> void:
	var cells: Array = []
	for dz in range(-_stream_radius, _stream_radius + 1):
		for dx in range(-_stream_radius, _stream_radius + 1):
			var d2 := dx * dx + dz * dz
			if d2 > _stream_radius * _stream_radius:
				continue
			var position := centre + Vector2i(dx, dz)
			if _column_nodes.has(position):
				continue
			if _has_active(position):
				continue
			cells.append({"pos": position, "d2": d2})
	cells.sort_custom(func(a, b): return a["d2"] < b["d2"])
	_queue.clear()
	for cell in cells:
		_queue.append(cell["pos"])

func _has_active(position: Vector2i) -> bool:
	for entry in _active:
		if entry["pos"] == position:
			return true
	return false

func _start_job(position: Vector2i) -> void:
	var job = WorldJobScript.new(position, world_seed, features_seed)
	var task_id: int = WorkerThreadPool.add_task(Callable(job, "run").bind(_palette, AtlasScript.COLUMNS), true, "chunk build")
	_active.append({"id": task_id, "job": job, "pos": position, "ms": Time.get_ticks_msec()})
	print("[chunkworld] job start %s" % position)

func _finish_jobs() -> void:
	var index := 0
	while index < _active.size():
		var entry: Dictionary = _active[index]
		if not WorkerThreadPool.is_task_completed(entry["id"]):
			index += 1
			continue
		WorkerThreadPool.wait_for_task_completion(entry["id"])
		entry["job"].apply_to(ChunkManager)
		var near: bool = _distance_squared(entry["pos"], _centre) <= _collision_radius * _collision_radius
		_mount_column_from_job(entry["job"], near)
		print("[chunkworld] job done %s in %dms (total %d)" % [entry["pos"], Time.get_ticks_msec() - int(entry["ms"]), _column_nodes.size()])
		_active.remove_at(index)

func _distance_squared(a: Vector2i, b: Vector2i) -> int:
	var dx := a.x - b.x
	var dz := a.y - b.y
	return dx * dx + dz * dz

# Columns outside the keep radius are freed so node count and memory stay
# bounded. The keep radius is one column wider than the streaming radius so a
# column on the boundary does not throb between loaded and unloaded, and it is
# never smaller than the collision radius: unloading a column under the player
# would drop them through the world again.
func _unload_far_columns() -> void:
	var keep: int = maxi(_stream_radius, _collision_radius) + UNLOAD_MARGIN
	var limit := keep * keep
	var stale: Array = []
	for position in _column_nodes:
		if _distance_squared(position, _centre) > limit:
			stale.append(position)
	var budget := MAX_UNLOADS_PER_UPDATE
	var unloaded := 0
	for position in stale:
		if budget <= 0:
			break
		_unload_column(position)
		budget -= 1
		unloaded += 1
	if unloaded > 0:
		print("[chunkworld] unloaded %d columns (loaded %d)" % [unloaded, _column_nodes.size()])

func _unload_column(column_position: Vector2i) -> void:
	_clear_collision(column_position)
	var node = _column_nodes.get(column_position)
	_column_nodes.erase(column_position)
	if node != null and is_instance_valid(node):
		remove_child(node)
		node.queue_free()
	# B-22: the edit journal keeps the player's changes for the reload.
	ChunkManager.unload_column(column_position)
	_vegetation_done.erase(column_position)

func _build_column(column_position: Vector2i) -> void:
	var job = WorldJobScript.new(column_position, world_seed, features_seed)
	job.run(_palette, AtlasScript.COLUMNS)
	job.apply_to(ChunkManager)
	_mount_column_from_job(job, true)

func _mount_column_from_job(job, with_collision: bool) -> void:
	var column_position: Vector2i = job.column_position
	var node := Node3D.new()
	node.name = "column_%d_%d" % [column_position.x, column_position.y]
	node.position = Vector3(column_position.x * CHUNK_SIZE, 0, column_position.y * CHUNK_SIZE)
	var body := StaticBody3D.new()
	body.name = "body"
	node.add_child(body)
	for s in SECTION_COUNT:
		var mesh = null
		if s < job.meshes.size():
			mesh = job.meshes[s]
		var instance := MeshInstance3D.new()
		instance.name = "mesh_%d" % s
		instance.material_override = _material
		instance.position.y = s * CHUNK_SIZE
		instance.mesh = mesh
		node.add_child(instance)
		var collider := CollisionShape3D.new()
		collider.name = "shape_%d" % s
		collider.position.y = s * CHUNK_SIZE
		if with_collision and mesh != null and mesh.get_surface_count() > 0:
			collider.shape = mesh.create_trimesh_shape()
		body.add_child(collider)
	add_child(node)
	_column_nodes[column_position] = node
	if with_collision:
		_collision_on[column_position] = true
	_plant_ready_columns(column_position)
	# A tree from a neighbour's column may have rewritten this column's cells
	# after the journal was applied, so re-apply around this mount too.
	for dz in range(-1, 2):
		for dx in range(-1, 2):
			_apply_edits(column_position + Vector2i(dx, dz))

# A tree's canopy at a column border belongs to the neighbour column (D43). This
# runs on the main thread, only once the column and all 8 horizontal neighbours
# are mounted, and then remeshes just the sections that changed.
func _plant_ready_columns(position: Vector2i) -> void:
	for dz in range(-1, 2):
		for dx in range(-1, 2):
			var candidate := position + Vector2i(dx, dz)
			if _vegetation_done.has(candidate):
				continue
			if not _all_neighbours_mounted(candidate):
				continue
			_vegetation_done[candidate] = true
			_plant_column(candidate)

func _all_neighbours_mounted(position: Vector2i) -> bool:
	for dz in range(-1, 2):
		for dx in range(-1, 2):
			if not _column_nodes.has(position + Vector2i(dx, dz)):
				return false
	return true

func _plant_column(position: Vector2i) -> void:
	var changed: Array = []
	_vegetation.populate_column(ChunkManager, _terrain, position, changed)
	if changed.is_empty():
		return
	var sections: Dictionary = {}
	for cell in changed:
		var column_position := ChunkColumn.world_to_column(cell.x, cell.z)
		var section_index := ChunkColumn.floor_div(cell.y, CHUNK_SIZE)
		sections[Vector3i(column_position.x, section_index, column_position.y)] = true
	for key in sections:
		_remesh_section(Vector2i(key.x, key.z), key.y)
	print("[chunkworld] planted %s (%d sections)" % [position, sections.size()])

# A column far from the player is mounted without colliders, and a column that
# was mounted far away must still become solid when the player walks back to it.
# This keeps the collision set in sync with the current centre instead of
# deciding once at mount time (which left streamed chunks non-solid forever).
func _sync_collision() -> void:
	if _centre == _collision_centre:
		return
	_collision_centre = _centre
	var limit := _collision_radius * _collision_radius
	var stale: Array = []
	for position in _collision_on:
		if _distance_squared(position, _centre) > limit:
			stale.append(position)
	for position in stale:
		_clear_collision(position)
	for dz in range(-_collision_radius, _collision_radius + 1):
		for dx in range(-_collision_radius, _collision_radius + 1):
			if dx * dx + dz * dz > limit:
				continue
			var position := _centre + Vector2i(dx, dz)
			if not _collision_on.has(position):
				_build_collision(position)

func _build_collision(column_position: Vector2i) -> void:
	var node = _column_nodes.get(column_position)
	if node == null:
		return
	var body := node.get_node_or_null("body") as StaticBody3D
	if body == null:
		return
	for s in SECTION_COUNT:
		var collider := body.get_node_or_null("shape_%d" % s) as CollisionShape3D
		if collider == null:
			continue
		var instance := node.get_node_or_null("mesh_%d" % s) as MeshInstance3D
		if instance == null or instance.mesh == null or instance.mesh.get_surface_count() == 0:
			collider.shape = null
			continue
		collider.shape = instance.mesh.create_trimesh_shape()
	_collision_on[column_position] = true

func _clear_collision(column_position: Vector2i) -> void:
	_collision_on.erase(column_position)
	var node = _column_nodes.get(column_position)
	if node == null:
		return
	var body := node.get_node_or_null("body") as StaticBody3D
	if body == null:
		return
	for s in SECTION_COUNT:
		var collider := body.get_node_or_null("shape_%d" % s) as CollisionShape3D
		if collider != null:
			collider.shape = null

func _remesh_section(column_position: Vector2i, section_index: int) -> void:
	if section_index < 0 or section_index >= SECTION_COUNT:
		return
	var column = ChunkManager.get_column(column_position, false)
	if column == null:
		return
	var node = _column_nodes.get(column_position)
	if node == null:
		return
	var section = column.sections[section_index]
	var mesh := VoxelMesher.build_mesh(section, _palette, ChunkManager.get_neighbors_for(section.position), AtlasScript.COLUMNS)
	var instance := node.get_node("mesh_%d" % section_index) as MeshInstance3D
	if instance != null:
		instance.mesh = mesh
	var body := node.get_node("body") as StaticBody3D
	if body == null:
		return
	var collider := body.get_node_or_null("shape_%d" % section_index) as CollisionShape3D
	if collider == null:
		return
	if _collision_on.has(column_position) and mesh.get_surface_count() > 0:
		collider.shape = mesh.create_trimesh_shape()
	else:
		collider.shape = null

func get_block(x: int, y: int, z: int) -> int:
	return ChunkManager.get_block_world(x, y, z)

func set_block(x: int, y: int, z: int, value: int) -> void:
	_record_edit(x, y, z, value)
	_write_block(x, y, z, value)


func _record_edit(x: int, y: int, z: int, value: int) -> void:
	var column_position := ChunkColumn.world_to_column(x, z)
	var cell := Vector3i(ChunkColumn.local_coord(x), y, ChunkColumn.local_coord(z))
	var column_edits: Dictionary = _edits.get(column_position, {})
	column_edits[cell] = value
	_edits[column_position] = column_edits


func _apply_edits(column_position: Vector2i) -> void:
	if not _column_nodes.has(column_position):
		return
	var column_edits = _edits.get(column_position)
	if column_edits == null or column_edits.is_empty():
		return
	var base_x := column_position.x * CHUNK_SIZE
	var base_z := column_position.y * CHUNK_SIZE
	var sections: Dictionary = {}
	for cell in column_edits:
		ChunkManager.set_block_world(base_x + cell.x, cell.y, base_z + cell.z, column_edits[cell])
		sections[ChunkColumn.floor_div(cell.y, CHUNK_SIZE)] = true
	for section_index in sections:
		_remesh_section(column_position, section_index)


func _write_block(x: int, y: int, z: int, value: int) -> void:
	ChunkManager.set_block_world(x, y, z, value)
	var column_position := ChunkColumn.world_to_column(x, z)
	var section_index := ChunkColumn.floor_div(y, CHUNK_SIZE)
	var local_y := ChunkColumn.local_coord(y)
	var local_x := ChunkColumn.local_coord(x)
	var local_z := ChunkColumn.local_coord(z)
	_remesh_section(column_position, section_index)
	if local_y == 0:
		_remesh_section(column_position, section_index - 1)
	if local_y == CHUNK_SIZE - 1:
		_remesh_section(column_position, section_index + 1)
	if local_x == 0:
		_remesh_section(column_position + Vector2i(-1, 0), section_index)
	if local_x == CHUNK_SIZE - 1:
		_remesh_section(column_position + Vector2i(1, 0), section_index)
	if local_z == 0:
		_remesh_section(column_position + Vector2i(0, -1), section_index)
	if local_z == CHUNK_SIZE - 1:
		_remesh_section(column_position + Vector2i(0, 1), section_index)

func surface_y_at(x: int, z: int) -> int:
	var column = ChunkManager.get_column(ChunkColumn.world_to_column(x, z), false)
	if column == null:
		return -1
	return column.get_surface_y()

func height_at(x: int, z: int) -> int:
	var column = ChunkManager.get_column(ChunkColumn.world_to_column(x, z), false)
	if column == null:
		return -1
	for y in range(ChunkColumn.SECTIONS_PER_COLUMN * ChunkColumn.CHUNK_SIZE - 1, -1, -1):
		if column.get_block_world(x, y, z) != 0:
			return y
	return -1

func find_spawn_point() -> Vector3:
	var best := Vector3(8, 9, 8)
	var best_y := -1
	for dz in range(-RADIUS, RADIUS + 1):
		for dx in range(-RADIUS, RADIUS + 1):
			var x: int = dx * CHUNK_SIZE + 4
			var z: int = dz * CHUNK_SIZE + 4
			var h: int = height_at(x, z)
			if h > best_y:
				best_y = h
				best = Vector3(x, h + 2, z)
	return best
