extends RefCounted

const MIN_SECONDS := 0.05


static func speed_for(item: ItemType, block: BlockType) -> float:
	# Bare hand, a non-tool item, or a tool kind that does not match: 1.0.
	# A matching tool: 1.0 + tool_tier (tier 1 => 2.0, tier 2 => 3.0).
	if item == null or item.tool_kind == &"":
		return 1.0
	if block != null and block.tool_kind != &"" and item.tool_kind != block.tool_kind:
		return 1.0
	return 1.0 + float(item.tool_tier)


static func break_seconds(item: ItemType, block: BlockType) -> float:
	# Hardness is clamped to at least MIN_SECONDS, so a 0.0 or negative hardness
	# never divides by zero and the result is never 0.
	var h := MIN_SECONDS
	if block != null:
		h = maxf(block.hardness, MIN_SECONDS)
	return h / maxf(speed_for(item, block), 0.01)


static func wear_on_break(item: ItemType) -> int:
	# 1 only for a real tool with a durability budget; otherwise no wear.
	if item != null and item.tool_kind != &"" and item.max_durability > 0:
		return 1
	return 0
