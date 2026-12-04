class_name ChunkStreamer
extends RefCounted

# Streams ChunkManager columns around a centre column: loads the missing
# columns of a circular set (radius in columns, squared distance), nearest
# first, up to load_budget per update, and unloads the columns this streamer
# loaded once they leave the radius. Ties break on x then z so the order is
# deterministic. Unloading discards edits; regeneration is a full rewrite.

const DEFAULT_RADIUS := 4
const DEFAULT_LOAD_BUDGET := 4

var radius: int = DEFAULT_RADIUS
var load_budget: int = DEFAULT_LOAD_BUDGET
var pipeline: Callable = Callable()

var _manager
var _active: Dictionary = {}

func _init(p_manager, p_radius: int = DEFAULT_RADIUS, p_load_budget: int = DEFAULT_LOAD_BUDGET) -> void:
	_manager = p_manager
	set_radius(p_radius)
	set_load_budget(p_load_budget)

func set_radius(p_radius: int) -> void:
	radius = max(0, p_radius)

func set_load_budget(p_load_budget: int) -> void:
	load_budget = max(0, p_load_budget)

func set_pipeline(callback: Callable) -> void:
	pipeline = callback

func in_radius(column_position: Vector2i, center: Vector2i) -> bool:
	return _distance_squared(column_position, center) <= radius * radius

func _distance_squared(a: Vector2i, b: Vector2i) -> int:
	var dx := a.x - b.x
	var dz := a.y - b.y
	return dx * dx + dz * dz

func desired_columns(center: Vector2i) -> Array:
	var cells: Array = []
	for dx in range(-radius, radius + 1):
		for dz in range(-radius, radius + 1):
			var d2 := dx * dx + dz * dz
			if d2 > radius * radius:
				continue
			cells.append({"pos": center + Vector2i(dx, dz), "d2": d2})
	for i in range(1, cells.size()):
		var candidate: Dictionary = cells[i]
		var j := i - 1
		while j >= 0 and _comes_after(cells[j], candidate):
			cells[j + 1] = cells[j]
			j -= 1
		cells[j + 1] = candidate
	var result: Array = []
	for cell in cells:
		result.append(cell["pos"])
	return result

func _comes_after(a: Dictionary, b: Dictionary) -> bool:
	if a["d2"] != b["d2"]:
		return a["d2"] > b["d2"]
	var pa: Vector2i = a["pos"]
	var pb: Vector2i = b["pos"]
	if pa.x != pb.x:
		return pa.x > pb.x
	return pa.y > pb.y

func update(center: Vector2i) -> Dictionary:
	var unloaded := 0
	var stale: Array = []
	for key in _active.keys():
		var pos := Vector2i(key)
		if not in_radius(pos, center):
			stale.append(pos)
	for pos in stale:
		var removed: bool = _manager.unload_column(pos)
		_active.erase(pos)
		if removed:
			unloaded += 1
	var desired := desired_columns(center)
	var loaded := 0
	for pos in desired:
		if loaded >= load_budget:
			break
		if _manager.has_column(pos):
			continue
		_manager.load_column(pos)
		if pipeline.is_valid():
			pipeline.call(pos)
		_active[pos] = true
		loaded += 1
	var pending := 0
	for pos in desired:
		if not _manager.has_column(pos):
			pending += 1
	return {"loaded": loaded, "unloaded": unloaded, "pending": pending}

func active_columns() -> Array:
	return _active.keys()
