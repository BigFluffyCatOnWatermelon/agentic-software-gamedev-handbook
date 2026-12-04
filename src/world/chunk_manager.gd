extends Node

# Horizontal neighbours only for columns; vertical neighbours are sections of
# the same column. Keys match VoxelMesher.FACE_KEYS. Chunk.position is in
# section coordinates, not block coordinates.
const NEIGHBOR_OFFSETS := {
	"x_pos": Vector3i(1, 0, 0),
	"x_neg": Vector3i(-1, 0, 0),
	"y_pos": Vector3i(0, 1, 0),
	"y_neg": Vector3i(0, -1, 0),
	"z_pos": Vector3i(0, 0, 1),
	"z_neg": Vector3i(0, 0, -1),
}

signal block_changed(chunk_position: Vector3i)
signal column_loaded(column_position: Vector2i)
signal column_unloaded(column_position: Vector2i)

var columns: Dictionary = {}

func has_column(column_position: Vector2i) -> bool:
	return columns.has(column_position)

func get_column(column_position: Vector2i, create: bool = true) -> ChunkColumn:
	if columns.has(column_position):
		return columns[column_position] as ChunkColumn
	if not create:
		return null
	var column := ChunkColumn.new(column_position)
	columns[column_position] = column
	column_loaded.emit(column_position)
	return column

func load_column(column_position: Vector2i) -> ChunkColumn:
	return get_column(column_position, true)

func unload_column(column_position: Vector2i) -> bool:
	if not columns.has(column_position):
		return false
	columns.erase(column_position)
	column_unloaded.emit(column_position)
	return true

func get_block_world(x: int, y: int, z: int) -> int:
	var column := get_column(ChunkColumn.world_to_column(x, z), false)
	if column == null:
		return 0
	return column.get_block_world(x, y, z)

func set_block_world(x: int, y: int, z: int, value: int) -> bool:
	var column := get_column(ChunkColumn.world_to_column(x, z), true)
	if not column.set_block_world(x, y, z, value):
		return false
	block_changed.emit(Vector3i(
		ChunkColumn.floor_div(x, ChunkColumn.CHUNK_SIZE),
		ChunkColumn.floor_div(y, ChunkColumn.CHUNK_SIZE),
		ChunkColumn.floor_div(z, ChunkColumn.CHUNK_SIZE)
	))
	return true

func get_neighbors_for(chunk_position: Vector3i) -> Dictionary:
	var result := {}
	var column := get_column(Vector2i(chunk_position.x, chunk_position.z), false)
	if column == null:
		return result
	for key in NEIGHBOR_OFFSETS:
		var offset: Vector3i = NEIGHBOR_OFFSETS[key]
		var neighbor: Chunk = null
		if offset.y != 0:
			neighbor = column.get_section(chunk_position.y + offset.y)
		else:
			var other := get_column(
				Vector2i(chunk_position.x, chunk_position.z) + Vector2i(offset.x, offset.z),
				false
			)
			if other != null:
				neighbor = other.get_section(chunk_position.y)
		if neighbor != null:
			result[key] = neighbor
	return result
