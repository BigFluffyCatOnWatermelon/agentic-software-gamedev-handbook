extends Node

const HOTBAR_SLOTS := 9
const SLOT_COUNT := 36

signal changed()

var _slots: Array[Dictionary] = []
var _durability: Array[int] = []
var _selected: int = 0

func _init() -> void:
	_slots.clear()
	_durability.clear()
	for i in range(SLOT_COUNT):
		_slots.append({"item": &"", "count": 0})
		_durability.append(0)

func slot_count() -> int:
	return SLOT_COUNT

func hotbar_size() -> int:
	return HOTBAR_SLOTS

func selected_slot() -> int:
	# The hotbar slot the player currently holds; the HUD keeps it in sync.
	return _selected


func select(slot: int) -> void:
	if slot < 0 or slot >= SLOT_COUNT or slot == _selected:
		return
	_selected = slot
	changed.emit()


func selected_item() -> StringName:
	return item_at(_selected)


func selected_durability() -> int:
	return durability_at(_selected)


func item_at(slot: int) -> StringName:
	if slot < 0 or slot >= SLOT_COUNT:
		return &""
	return _slots[slot]["item"]

func count_at(slot: int) -> int:
	if slot < 0 or slot >= SLOT_COUNT:
		return 0
	return _slots[slot]["count"]

func set_slot(slot: int, item: StringName, count: int) -> void:
	if slot < 0 or slot >= SLOT_COUNT:
		return
	var previous: StringName = _slots[slot]["item"]
	count = max(0, count)
	_slots[slot]["item"] = item
	_slots[slot]["count"] = count
	if item == &"" or count == 0:
		_durability[slot] = 0
	elif item != previous:
		# A different item id replaces the stack: drop the old budget first so
		# the new item always starts from its own (0 for stackables, max_durability
		# for tools). add_item's merge branch is safe: tools stack_size 1, so
		# durability is never merged across different ids.
		_durability[slot] = 0
		_seed_durability(slot, item)
	else:
		_seed_durability(slot, item)
	changed.emit()

func durability_at(slot: int) -> int:
	if slot < 0 or slot >= SLOT_COUNT or _slots[slot]["item"] == &"":
		return 0
	return _durability[slot]

func damage_tool(slot: int, amount: int) -> int:
	# Wears a tool stack: never touches a stackable non-tool (its durability is
	# 0), clears the slot when the budget reaches 0, returns the value left.
	if amount <= 0 or durability_at(slot) <= 0:
		return 0
	var left := maxi(durability_at(slot) - amount, 0)
	if left == 0:
		set_slot(slot, &"", 0)
	else:
		_durability[slot] = left
		changed.emit()
	return left

func _seed_durability(slot: int, item: StringName) -> void:
	# A slot that receives an item with a durability budget starts at that
	# budget; stackable non-tools keep 0. An existing value is never lowered.
	var def: ItemType = ItemRegistry.get_item(item)
	if def != null and def.max_durability > 0 and _durability[slot] == 0:
		_durability[slot] = def.max_durability

func clear(slot: int) -> void:
	set_slot(slot, &"", 0)

func add_item(id: StringName, count: int, max_stack: int = 64) -> int:
	if id == &"" or count <= 0:
		return 0
	max_stack = max(1, max_stack)
	var remaining := count
	for i in range(SLOT_COUNT):
		if remaining <= 0:
			break
		if _slots[i]["item"] == id and _slots[i]["count"] < max_stack:
			var space: int = max_stack - _slots[i]["count"]
			var added: int = min(space, remaining)
			_slots[i]["count"] += added
			remaining -= added
			changed.emit()
	for i in range(SLOT_COUNT):
		if remaining <= 0:
			break
		if _slots[i]["item"] == &"":
			var amt: int = min(max_stack, remaining)
			_slots[i]["item"] = id
			_slots[i]["count"] = amt
			_seed_durability(i, id)
			remaining -= amt
			changed.emit()
	return count - remaining

func remove_item(slot: int, count: int) -> int:
	if slot < 0 or slot >= SLOT_COUNT or count <= 0:
		return 0
	if _slots[slot]["item"] == &"":
		return 0
	var removed: int = min(_slots[slot]["count"], count)
	_slots[slot]["count"] -= removed
	if _slots[slot]["count"] <= 0:
		_slots[slot]["count"] = 0
		_slots[slot]["item"] = &""
		_durability[slot] = 0
	changed.emit()
	return removed

func total_count(id: StringName) -> int:
	var total := 0
	for i in range(SLOT_COUNT):
		if _slots[i]["item"] == id:
			total += _slots[i]["count"]
	return total
