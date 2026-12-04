class_name BlockType
extends Resource

@export var id: StringName = &""
@export var numeric_id: int = 0
@export var display_name: String = ""
@export var color: Color = Color.WHITE
@export var is_solid: bool = true
@export_range(0.0, 50.0, 0.05) var hardness: float = 1.0
@export var tool_kind: StringName = &""
