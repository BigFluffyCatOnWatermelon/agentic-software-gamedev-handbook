extends Resource

@export var station: StringName = &"hand"
@export var pattern: Array[StringName] = []
@export var output_item_id: StringName = &""
@export_range(1, 64) var output_count: int = 1
@export var cook_time: float = 0.0
