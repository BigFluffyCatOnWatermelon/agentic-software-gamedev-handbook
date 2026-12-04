extends RefCounted

const RecipeRegistryScript := preload("res://src/core/recipe_registry.gd")
const ItemRegistryScript := preload("res://src/core/item_registry.gd")

const GRID_SIZE := 9


static func empty_grid() -> Array[StringName]:
	var grid: Array[StringName] = []
	for i in GRID_SIZE:
		grid.append(&"")
	return grid


static func matches(recipe: Resource, station: StringName, grid: Array[StringName]) -> bool:
	if recipe == null or recipe.station != station:
		return false
	if recipe.pattern.size() != GRID_SIZE or grid.size() != GRID_SIZE:
		return false
	for i in GRID_SIZE:
		if recipe.pattern[i] != grid[i]:
			return false
	return true


static func find(station: StringName, grid: Array[StringName]) -> Resource:
	for recipe in RecipeRegistryScript.get_all():
		if matches(recipe, station, grid):
			return recipe
	return null


static func requirements(recipe: Resource) -> Dictionary:
	var need := {}
	if recipe == null:
		return need
	for id in recipe.pattern:
		if id == &"":
			continue
		need[id] = int(need.get(id, 0)) + 1
	return need


static func can_craft(inventory, recipe: Resource) -> bool:
	var need := requirements(recipe)
	if need.is_empty():
		return false
	for id in need:
		if inventory.total_count(id) < int(need[id]):
			return false
	return true


static func craft(inventory, recipe: Resource) -> bool:
	if not can_craft(inventory, recipe):
		return false
	var need := requirements(recipe)
	for id in need:
		var left: int = int(need[id])
		for slot in inventory.slot_count():
			if left <= 0:
				break
			if inventory.item_at(slot) == id:
				left -= inventory.remove_item(slot, left)
	inventory.add_item(recipe.output_item_id, recipe.output_count, _stack_size(recipe.output_item_id))
	return true


static func find_and_craft(inventory, station: StringName, grid: Array[StringName]) -> Resource:
	var recipe := find(station, grid)
	if recipe == null:
		return null
	if not craft(inventory, recipe):
		return null
	return recipe


static func _stack_size(id: StringName) -> int:
	var item = ItemRegistryScript.get_item(id)
	if item == null:
		return 64
	return item.stack_size
