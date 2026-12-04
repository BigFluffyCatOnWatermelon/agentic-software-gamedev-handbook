extends Node3D

# View + pickup for the mining-drop pool. The pool owns the drop data; this
# node mirrors it into small cubes and feeds picked drops to the inventory.

const ItemDropPool := preload("res://src/core/item_drops.gd")
const BOX_SIZE := 0.3

var _pool: ItemDropPool
var _player: Node3D


func _ready() -> void:
	add_to_group(&"item_drops")
	_pool = ItemDropPool.new()


func setup(player: Node3D) -> void:
	_player = player


func spawn_drop(item: StringName, count: int, numeric: int, at: Vector3, floor_y: float, tint := Color.WHITE) -> int:
	var index := _pool.spawn(item, count, at, floor_y)
	if index < 0:
		return -1
	var view := MeshInstance3D.new()
	var box := BoxMesh.new()
	box.size = Vector3.ONE * BOX_SIZE
	var material := StandardMaterial3D.new()
	var block = BlockRegistry.get_by_numeric(numeric)
	if numeric > 0 and block != null:
		material.albedo_color = block.color
	else:
		material.albedo_color = tint
	box.material = material
	view.mesh = box
	view.position = _pool.entries()[index]["position"]
	add_child(view)
	# The pool owns the data fields; "node" is a view-only back reference.
	_pool.entries()[index]["node"] = view
	return index


func _process(delta: float) -> void:
	_pool.step(delta)
	for entry in _pool.entries():
		if entry.get("node") != null:
			entry["node"].position = entry["position"]
	if _player == null:
		return
	for pick in _pool.collect(_player.global_position):
		# collect() hands back the removed entries themselves, so the view
		# attached before removal is still reachable here.
		if pick.get("node") != null:
			pick["node"].queue_free()
		Inventory.add_item(pick["item"], pick["count"], _stack_size(pick["item"]))


func count() -> int:
	return _pool.count()


func drop_position(index: int) -> Vector3:
	var entries := _pool.entries()
	if index < 0 or index >= entries.size():
		return Vector3.ZERO
	return entries[index]["position"]


func _stack_size(id: StringName) -> int:
	var type = ItemRegistry.get_item(id)
	if type != null:
		return type.stack_size
	return 64
