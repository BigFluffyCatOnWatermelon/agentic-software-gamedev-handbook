class_name ItemRegistry
extends RefCounted

const ITEM_SCENES: Array[ItemType] = [
	preload("res://src/data/items/stone.tres"),
	preload("res://src/data/items/stick.tres"),
	preload("res://src/data/items/meat.tres"),
	preload("res://src/data/items/pickaxe.tres"),
]

static func get_all() -> Array[ItemType]:
	return ITEM_SCENES.duplicate()

static func get_item(id: StringName) -> ItemType:
	for item in ITEM_SCENES:
		if item.id == id:
			return item
	return null

static func has_item(id: StringName) -> bool:
	return get_item(id) != null

static func ids() -> Array[StringName]:
	var result: Array[StringName] = []
	for item in ITEM_SCENES:
		result.append(item.id)
	return result
