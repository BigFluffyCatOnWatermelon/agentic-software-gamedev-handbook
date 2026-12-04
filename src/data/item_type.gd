class_name ItemType
extends Resource

@export var id: StringName = &""
@export var display_name: String = ""
@export var icon: Texture2D
@export_range(1, 64) var stack_size: int = 64
@export var place_block_id: StringName = &""
@export var tool_kind: StringName = &""
@export_range(0, 4) var tool_tier: int = 0
@export var max_durability: int = 0
