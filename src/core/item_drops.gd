extends RefCounted

# Pure pool of mining drops. The pool owns the data fields of every entry;
# the optional "node" field is view-only and attached by the drop manager.

const PICKUP_RADIUS := 1.25
const PICKUP_HEIGHT := 1.5
const FALL_SPEED := 8.0
const REST_HEIGHT := 0.35
const MAX_DROPS := 256

var _drops: Array[Dictionary] = []


func count() -> int:
	return _drops.size()


func entries() -> Array[Dictionary]:
	return _drops


func spawn(id: StringName, count: int, at: Vector3, floor_y: float) -> int:
	if id == &"" or count <= 0 or _drops.size() >= MAX_DROPS:
		return -1
	_drops.append({
		"item": id,
		"count": count,
		"position": Vector3(at.x, maxf(at.y, floor_y + REST_HEIGHT), at.z),
		"floor_y": floor_y,
	})
	return _drops.size() - 1


func step(delta: float) -> void:
	for entry in _drops:
		var rest_y: float = entry["floor_y"] + REST_HEIGHT
		if entry["position"].y > rest_y:
			entry["position"] = Vector3(
				entry["position"].x,
				maxf(rest_y, entry["position"].y - FALL_SPEED * delta),
				entry["position"].z,
			)


func collect(player_position: Vector3, radius := PICKUP_RADIUS, height := PICKUP_HEIGHT) -> Array[Dictionary]:
	var picked: Array[Dictionary] = []
	var taken: Array[int] = []
	for i in range(_drops.size() - 1, -1, -1):
		var entry := _drops[i]
		var flat := Vector2(
			entry["position"].x - player_position.x,
			entry["position"].z - player_position.z,
		)
		if flat.length() <= radius and absf(entry["position"].y - player_position.y) <= height:
			taken.append(i)
			picked.append(entry)
	for i in taken:
		_drops.remove_at(i)
	picked.reverse()
	return picked


func clear() -> void:
	_drops.clear()
