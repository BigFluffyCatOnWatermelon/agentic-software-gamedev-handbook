class_name ChunkColumn
extends RefCounted

const CHUNK_SIZE := 16
const SECTIONS_PER_COLUMN := 8

var column_position: Vector2i = Vector2i(0, 0)
var sections: Array[Chunk]

func _init(pos: Vector2i = Vector2i(0, 0)) -> void:
	column_position = pos
	sections = []
	for i in SECTIONS_PER_COLUMN:
		var chunk := Chunk.new()
		chunk.position = Vector3i(column_position.x, i, column_position.y)
		sections.append(chunk)

# Floor division so negative world coordinates land in the correct cell.
static func floor_div(value: int, divisor: int) -> int:
	return (value - posmod(value, divisor)) / divisor

static func local_coord(value: int) -> int:
	return posmod(value, CHUNK_SIZE)

static func world_to_column(x: int, z: int) -> Vector2i:
	return Vector2i(floor_div(x, CHUNK_SIZE), floor_div(z, CHUNK_SIZE))

func section_index_for_y(world_y: int) -> int:
	return floor_div(world_y, CHUNK_SIZE)

func get_section(section: int) -> Chunk:
	if section < 0 or section >= sections.size():
		return null
	return sections[section]

# Highest non-empty block in this column as a world y, or -1 when empty.
func get_surface_y() -> int:
	for section in range(sections.size() - 1, -1, -1):
		var chunk := sections[section]
		for y in range(chunk.HEIGHT - 1, -1, -1):
			for z in chunk.SIZE:
				for x in chunk.SIZE:
					if chunk.get_block(x, y, z) != 0:
						return section * CHUNK_SIZE + y
	return -1

func get_block_world(x: int, y: int, z: int) -> int:
	var chunk := get_section(section_index_for_y(y))
	if chunk == null:
		return 0
	return chunk.get_block(local_coord(x), local_coord(y), local_coord(z))

func set_block_world(x: int, y: int, z: int, value: int) -> bool:
	var chunk := get_section(section_index_for_y(y))
	if chunk == null:
		return false
	chunk.set_block(local_coord(x), local_coord(y), local_coord(z), value)
	return true
