extends Node

signal changed(numeric_id: int)

var numeric_id: int = 1


func select_block(id: int) -> void:
	if id == numeric_id:
		return
	numeric_id = id
	changed.emit(id)
