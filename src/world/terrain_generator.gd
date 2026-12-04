class_name TerrainGenerator
extends RefCounted

const DEFAULT_SEED := 20261202
const BASE_HEIGHT := 64
const AMPLITUDE := 24.0
const MIN_HEIGHT := 1
const MAX_HEIGHT := 127

var world_seed: int = DEFAULT_SEED
var noise: FastNoiseLite
# Numeric ids mirror src/data/blocks/*.tres (grass=1, dirt=2, stone=3);
# overridable so the generator never depends on the BlockRegistry autoload.
var grass_id: int = 1
var dirt_id: int = 2
var stone_id: int = 3

func _init(p_seed: int = DEFAULT_SEED) -> void:
	world_seed = p_seed
	noise = FastNoiseLite.new()
	noise.seed = p_seed
	noise.noise_type = FastNoiseLite.TYPE_SIMPLEX_SMOOTH
	noise.frequency = 0.01
	noise.fractal_type = FastNoiseLite.FRACTAL_FBM
	noise.fractal_octaves = 4

func surface_height(world_x: int, world_z: int) -> int:
	return clampi(int(round(BASE_HEIGHT + noise.get_noise_2d(float(world_x), float(world_z)) * AMPLITUDE)), MIN_HEIGHT, MAX_HEIGHT)

func max_surface_y(column_position: Vector2i) -> int:
	var max_y := -1
	for lz in range(Chunk.SIZE):
		for lx in range(Chunk.SIZE):
			var h := surface_height(column_position.x * Chunk.SIZE + lx, column_position.y * Chunk.SIZE + lz)
			if h > max_y:
				max_y = h
	return max_y

func generate_column(column: ChunkColumn) -> void:
	var size: int = Chunk.SIZE
	for chunk in column.sections:
		chunk.blocks.fill(0)
	var base_x := column.column_position.x * size
	var base_z := column.column_position.y * size
	for lz in size:
		for lx in size:
			var h := surface_height(base_x + lx, base_z + lz)
			for y in range(h + 1):
				var id := stone_id
				if y == h:
					id = grass_id
				elif y == h - 1:
					id = dirt_id
				var section: int = y >> 4
				if section >= column.sections.size():
					break
				var chunk: Chunk = column.sections[section]
				chunk.blocks[lx + lz * size + (y & 15) * size * size] = id
