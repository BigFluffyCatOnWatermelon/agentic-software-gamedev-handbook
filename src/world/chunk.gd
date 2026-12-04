class_name Chunk
extends RefCounted

const SIZE := 16
const HEIGHT := 16

var position: Vector3i = Vector3i(0, 0, 0)
var blocks: PackedByteArray

func _init() -> void:
	blocks = PackedByteArray()
	blocks.resize(SIZE * SIZE * HEIGHT)

func index(x: int, y: int, z: int) -> int:
	return x + z * SIZE + y * SIZE * SIZE

func in_bounds(x: int, y: int, z: int) -> bool:
	return x >= 0 and y >= 0 and z >= 0 and x < SIZE and y < HEIGHT and z < SIZE

func get_block(x: int, y: int, z: int) -> int:
	if not in_bounds(x, y, z):
		return 0
	return blocks[index(x, y, z)]

func set_block(x: int, y: int, z: int, value: int) -> void:
	if in_bounds(x, y, z):
		blocks[index(x, y, z)] = value

func fill_layer(y: int, value: int) -> void:
	for z in SIZE:
		for x in SIZE:
			set_block(x, y, z, value)
