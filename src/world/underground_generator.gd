class_name UndergroundGenerator
extends RefCounted

const DEFAULT_SEED := 20261202
const ORE_CHANCE_PERCENT := 2
const ORE_MIN_DEPTH := 4

var world_seed: int = DEFAULT_SEED
var stone_id: int = 3
var ore_id: int = 6

func _init(p_seed: int = DEFAULT_SEED) -> void:
	world_seed = p_seed

func hash3(world_x: int, y: int, world_z: int) -> int:
	var h := (world_x * 73856093) ^ (y * 19349663) ^ (world_z * 83492791) ^ (world_seed * 2654435761)
	return h & 0x7fffffff

func is_ore(world_x: int, y: int, world_z: int) -> bool:
	return hash3(world_x, y, world_z) % 100 < ORE_CHANCE_PERCENT

func apply_column(manager, terrain, column_position: Vector2i) -> int:
	var column = manager
	if not (manager is ChunkColumn):
		column = manager.get_column(column_position, true)
	var size: int = 16
	var ore_count := 0
	var base_x := column_position.x * size
	var base_z := column_position.y * size
	for lx in size:
		for lz in size:
			var world_x := base_x + lx
			var world_z := base_z + lz
			var h: int = terrain.surface_height(world_x, world_z)
			for y in range(0, h - 1):
				var value := stone_id
				if y >= ORE_MIN_DEPTH and is_ore(world_x, y, world_z):
					value = ore_id
					ore_count += 1
				var section: int = y >> 4
				var chunk: Chunk = column.sections[section]
				chunk.blocks[lx + lz * size + (y & 15) * size * size] = value
	return ore_count
