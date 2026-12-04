extends Node

# Every block type shipped with the game, registered at startup. Index 0 is
# always the empty "air" block, so numeric ids double as the byte stored in a
# chunk (0..255).

const BLOCK_SCENES: Array[BlockType] = [
	preload("res://src/data/blocks/air.tres"),
	preload("res://src/data/blocks/grass.tres"),
	preload("res://src/data/blocks/dirt.tres"),
	preload("res://src/data/blocks/stone.tres"),
	preload("res://src/data/blocks/wood.tres"),
	preload("res://src/data/blocks/leaves.tres"),
	preload("res://src/data/blocks/ore.tres"),
]

var _by_id: Dictionary = {}
var _by_numeric: Dictionary = {}
var _all: Array[BlockType] = []


func _ready() -> void:
	for block in BLOCK_SCENES:
		if block == null:
			continue
		_all.append(block)
		_by_id[block.id] = block
		_by_numeric[block.numeric_id] = block
	_validate()
	print("[blocks] loaded %d" % _all.size())


func _validate() -> void:
	if _by_numeric.get(0) == null:
		push_error("[blocks] air block missing: nothing registered at numeric_id 0")
	var seen_ids: Dictionary = {}
	var seen_numerics: Dictionary = {}
	for block in _all:
		if block == null:
			continue
		if block.numeric_id < 0 or block.numeric_id > 255:
			push_error("[blocks] '%s' has numeric_id %d outside 0..255" % [
				String(block.id),
				block.numeric_id,
			])
		if seen_ids.has(block.id):
			push_error("[blocks] duplicate id '%s' (numeric_id %d)" % [
				String(block.id),
				block.numeric_id,
			])
		else:
			seen_ids[block.id] = true
		if seen_numerics.has(block.numeric_id):
			push_error("[blocks] duplicate numeric_id %d (id '%s')" % [
				block.numeric_id,
				String(block.id),
			])
		else:
			seen_numerics[block.numeric_id] = true


func get_by_id(id: StringName) -> BlockType:
	return _by_id.get(id)


func get_by_numeric(n: int) -> BlockType:
	return _by_numeric.get(n)


func get_all() -> Array[BlockType]:
	return _all


func get_placeable() -> Array[BlockType]:
	var placeable: Array[BlockType] = []
	for block in _all:
		if block != null and block.numeric_id != 0:
			placeable.append(block)
	return placeable


func get_default_block() -> BlockType:
	return get_by_id(&"stone")
