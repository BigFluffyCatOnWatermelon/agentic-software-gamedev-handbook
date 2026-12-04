class_name VegetationGenerator
extends RefCounted

const DEFAULT_SEED := 20261202
const TREE_CHANCE_PERCENT := 2
const SPARSE_CHANCE_PERCENT := 1
const GROVE_FREQUENCY := 0.004
const CLEARING_THRESHOLD := -0.35
const MIN_TRUNK := 4
const MAX_TRUNK := 6

var world_seed: int = DEFAULT_SEED
var wood_id: int = 4
var leaves_id: int = 5
var _groves: FastNoiseLite

func _init(p_seed: int = DEFAULT_SEED) -> void:
	world_seed = p_seed
	_groves = FastNoiseLite.new()
	_groves.seed = p_seed + 7919
	_groves.noise_type = FastNoiseLite.TYPE_SIMPLEX_SMOOTH
	_groves.frequency = GROVE_FREQUENCY
	_groves.fractal_type = FastNoiseLite.FRACTAL_FBM
	_groves.fractal_octaves = 2

func hash_at(world_x: int, world_z: int) -> int:
	var h := (world_x * 73856093) ^ (world_z * 19349663) ^ (world_seed * 83492791)
	return h & 0x7fffffff

# 0 inside a clearing, a lower share on its edge, the full chance in a grove.
func density_percent(world_x: int, world_z: int) -> int:
	var n := _groves.get_noise_2d(float(world_x), float(world_z))
	if n < CLEARING_THRESHOLD:
		return 0
	if n < 0.0:
		return SPARSE_CHANCE_PERCENT
	return TREE_CHANCE_PERCENT

func should_plant(world_x: int, world_z: int) -> bool:
	var percent := density_percent(world_x, world_z)
	if percent <= 0:
		return false
	return hash_at(world_x, world_z) % 100 < percent

func trunk_height(world_x: int, world_z: int) -> int:
	return MIN_TRUNK + (hash_at(world_x, world_z) / 100) % (MAX_TRUNK - MIN_TRUNK + 1)

# The real planting cell: the terrain height only counts when the block there is
# still soil with air above it. Cave entrances carve the top cells away, which
# used to leave trees hanging in the air; those columns are skipped instead.
func planting_surface(manager, terrain, world_x: int, world_z: int) -> int:
	var h: int = terrain.surface_height(world_x, world_z)
	var ground: int = manager.get_block_world(world_x, h, world_z)
	if ground != terrain.grass_id and ground != terrain.dirt_id:
		return -1
	if manager.get_block_world(world_x, h + 1, world_z) != 0:
		return -1
	return h

func plant_tree(manager, terrain, world_x: int, world_z: int, changed = null) -> int:
	var surface: int = planting_surface(manager, terrain, world_x, world_z)
	var top: int = surface + trunk_height(world_x, world_z)
	if surface < 1 or top + 1 > 127:
		return 0
	var writes := 0
	for y in range(surface + 1, top + 1):
		if manager.set_block_world(world_x, y, world_z, wood_id):
			writes += 1
			if changed != null:
				changed.append(Vector3i(world_x, y, world_z))
	for dy in [-1, 0]:
		for dz in range(-1, 2):
			for dx in range(-1, 2):
				var cx := world_x + dx
				var cz := world_z + dz
				var cy: int = top + dy
				if manager.get_block_world(cx, cy, cz) == 0:
					if manager.set_block_world(cx, cy, cz, leaves_id):
						writes += 1
						if changed != null:
							changed.append(Vector3i(cx, cy, cz))
	if manager.get_block_world(world_x, top + 1, world_z) == 0:
		if manager.set_block_world(world_x, top + 1, world_z, leaves_id):
			writes += 1
			if changed != null:
				changed.append(Vector3i(world_x, top + 1, world_z))
	return writes

# Terrain for the whole region must already be generated before populate runs.
func populate(manager, terrain, min_column: Vector2i, max_column: Vector2i) -> int:
	var placed := 0
	for column_x in range(min_column.x, max_column.x + 1):
		for column_z in range(min_column.y, max_column.y + 1):
			for lz in range(0, 16):
				for lx in range(0, 16):
					var world_x := column_x * 16 + lx
					var world_z := column_z * 16 + lz
					if should_plant(world_x, world_z):
						placed += plant_tree(manager, terrain, world_x, world_z)
	return placed

# Plants only this column's trees and returns how many trees were placed.
# Every successful write is appended to `changed`, so the caller remeshes exactly
# the sections that changed; the canopy may cross into a neighbour column.
func populate_column(manager, terrain, column: Vector2i, changed: Array) -> int:
	var placed := 0
	for lz in 16:
		for lx in 16:
			var world_x := column.x * 16 + lx
			var world_z := column.y * 16 + lz
			if not should_plant(world_x, world_z):
				continue
			if plant_tree(manager, terrain, world_x, world_z, changed) > 0:
				placed += 1
	return placed
