extends RefCounted

const RECIPES := [
	preload("res://src/data/recipes/stick_from_stone.tres"),
	preload("res://src/data/recipes/pickaxe.tres"),
]


static func get_all() -> Array:
	return RECIPES.duplicate()
