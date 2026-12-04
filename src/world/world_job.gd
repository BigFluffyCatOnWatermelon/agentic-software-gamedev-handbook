class_name WorldJob
extends RefCounted

# One background world-generation job. A worker thread builds a column and its
# per-section meshes into private objects (thread-safe: the shared inputs are
# read-only and the job touches no scene tree / ChunkManager). The main thread
# applies the finished column with apply_to().

const TerrainScript := preload("res://src/world/terrain_generator.gd")
const UndergroundScript := preload("res://src/world/underground_generator.gd")
const CaveScript := preload("res://src/world/cave_carver.gd")
const MesherScript := preload("res://src/world/voxel_mesher.gd")

var column_position: Vector2i
var seed: int
var feature_seed: int
var column = null
var meshes: Array = []
var surface_y: int = -1

func _init(p_position: Vector2i, p_seed: int, p_features_seed: int = -1) -> void:
	column_position = p_position
	seed = p_seed
	feature_seed = p_features_seed if p_features_seed >= 0 else p_seed

# Runs on a worker thread. Builds this job's own column and meshes only.
# Vegetation is planted later on the main thread by ChunkWorld (D43): tree
# canopy at a column border must spill into the neighbour column, and a bare
# ChunkColumn cannot do that safely off the main thread.
func run(palette: Array[Color], tile_columns: int = 0) -> void:
	var t_start := Time.get_ticks_msec()
	var terrain = TerrainScript.new(seed)
	var column_script = load("res://src/world/chunk_column.gd")
	column = column_script.new(column_position)
	terrain.generate_column(column)
	var t_terrain := Time.get_ticks_msec() - t_start
	var underground = UndergroundScript.new(feature_seed)
	underground.apply_column(column, terrain, column_position)
	var t_under := Time.get_ticks_msec() - t_start
	var cave = CaveScript.new(feature_seed)
	cave.carve_column(column, terrain, column_position)
	var t_cave := Time.get_ticks_msec() - t_start
	meshes.clear()
	surface_y = column.get_surface_y()
	var top_section: int = mini(column.sections.size() - 1, surface_y / 16 + 1)
	for s in column.sections.size():
		if s > top_section:
			meshes.append(ArrayMesh.new())
			continue
		var mesh = MesherScript.build_mesh(column.sections[s], palette, {}, tile_columns)
		meshes.append(mesh)
	var t_mesh := Time.get_ticks_msec() - t_start
	print("[pass] terrain=%d underground=%d caves=%d mesh=%d" % [
		t_terrain,
		t_under - t_terrain,
		t_cave - t_under,
		t_mesh - t_cave,
	])

# Runs on the main thread. Only call after run() completed.
func apply_to(manager) -> void:
	if column == null:
		return
	manager.columns[column_position] = column
