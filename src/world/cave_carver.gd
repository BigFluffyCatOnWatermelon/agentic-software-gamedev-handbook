class_name CaveCarver
extends RefCounted

const DEFAULT_SEED := 20261202
const CAVE_FREQUENCY := 0.035
const CAVE_THRESHOLD := 0.45
const MIN_CAVE_Y := 1
const CARVE_TOP_MARGIN := 2
const ENTRANCE_DEPTH := 3

var cave_seed: int = DEFAULT_SEED
var air_id: int = 0
var _noise: FastNoiseLite

func _init(p_seed: int = DEFAULT_SEED) -> void:
	cave_seed = p_seed
	_noise = FastNoiseLite.new()
	_noise.seed = p_seed
	_noise.noise_type = FastNoiseLite.TYPE_SIMPLEX_SMOOTH
	_noise.frequency = CAVE_FREQUENCY
	_noise.fractal_type = FastNoiseLite.FRACTAL_FBM
	_noise.fractal_octaves = 2

func is_cave(world_x: int, y: int, world_z: int) -> bool:
	return _noise.get_noise_3d(float(world_x), float(y), float(world_z)) > CAVE_THRESHOLD

func carve_column(manager, terrain, column_position: Vector2i) -> int:
	var column = manager
	if not (manager is ChunkColumn):
		column = manager.get_column(column_position, true)
	var carved := 0
	var base_x := column_position.x * 16
	var base_z := column_position.y * 16
	for lx in 16:
		for lz in 16:
			var world_x := base_x + lx
			var world_z := base_z + lz
			var h: int = terrain.surface_height(world_x, world_z)
			var entrance := false
			for y in range(maxi(MIN_CAVE_Y, h - ENTRANCE_DEPTH), h - CARVE_TOP_MARGIN + 1):
				if is_cave(world_x, y, world_z):
					entrance = true
			for y in range(MIN_CAVE_Y, h - CARVE_TOP_MARGIN + 1):
				if not is_cave(world_x, y, world_z):
					continue
				if _clear(column, lx, y, lz):
					carved += 1
			if entrance:
				for y in range(maxi(MIN_CAVE_Y, h - ENTRANCE_DEPTH), h + 1):
					if _clear(column, lx, y, lz):
						carved += 1
	return carved

func _clear(column, lx: int, y: int, lz: int) -> bool:
	var section: int = y >> 4
	if section < 0 or section >= column.sections.size():
		return false
	var chunk: Chunk = column.sections[section]
	var index := lx + lz * 16 + (y & 15) * 16 * 16
	if chunk.blocks[index] == air_id:
		return false
	chunk.blocks[index] = air_id
	return true
