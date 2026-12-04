extends Node

@export var reach := 5.0
@export var camera_path: NodePath = ^"../Camera3D"

const MiningRulesScript := preload("res://src/core/mining_rules.gd")
const MiningStateScript := preload("res://src/core/mining_state.gd")

var _camera: Camera3D
var _player: CharacterBody3D
var _world: VoxelWorld
var _state := MiningStateScript.new()
var _mining := false
# The hotbar slot the hold was started with: mining speed and tool wear stay
# pinned to it even when the player switches slots mid-hold (P3-06d).
var _mining_slot: int = -1


func _ready() -> void:
	_player = get_parent() as CharacterBody3D
	_camera = get_node_or_null(camera_path) as Camera3D
	_world = get_tree().get_first_node_in_group(&"voxel_world") as VoxelWorld


func _unhandled_input(event: InputEvent) -> void:
	if Input.mouse_mode != Input.MOUSE_MODE_CAPTURED:
		return
	if event.is_action_pressed(&"break_block"):
		_begin_break()
	elif event.is_action_released(&"break_block"):
		_stop_mining()
	elif event.is_action_pressed(&"place_block"):
		_try_place()


func _ray() -> Dictionary:
	if _camera == null or _world == null:
		return {}
	var from := _camera.global_position
	var to := from + (-_camera.global_transform.basis.z) * reach
	var query := PhysicsRayQueryParameters3D.create(from, to)
	if _player != null:
		query.exclude = [_player.get_rid()]
	return _camera.get_world_3d().direct_space_state.intersect_ray(query)


# A mob body (group &"mobs" or anything exposing take_hit) swallows the click:
# LMB feeds the mob instead of editing the world behind it.
func _is_mob(collider) -> bool:
	return collider != null and (collider.is_in_group(&"mobs") or collider.has_method("take_hit"))


# LMB starts a hold (P3-06 step C): the click either feeds a mob — an instant
# hit, and the hold stops — or arms mining on the aimed solid cell. Releasing
# the button stops the hold and forgets the progress accumulated so far.
func _begin_break() -> void:
	var hit := _ray()
	if hit.is_empty():
		return
	if _is_mob(hit.collider):
		hit.collider.take_hit(1, _camera.global_position)
		_stop_mining()
		return
	var target: Vector3 = hit.position - hit.normal * 0.5
	var cell := Vector3i(floori(target.x), floori(target.y), floori(target.z))
	var numeric: int = _world.get_block(cell.x, cell.y, cell.z)
	if numeric <= 0:
		return
	_state.aim(cell)
	_state.reset()
	_mining_slot = Inventory.selected_slot()
	_mining = true


func _stop_mining() -> void:
	_mining = false
	_state.reset()
	_mining_slot = -1


# While the button stays down, the aim is re-rayed every frame: an empty cell,
# a mob or the mouse losing capture only forgets the progress, a cell change
# re-aims from zero, and holding the same cell accumulates delta / seconds.
func _process(delta: float) -> void:
	if not _mining:
		return
	if Input.mouse_mode != Input.MOUSE_MODE_CAPTURED:
		_stop_mining()
		return
	var hit := _ray()
	if hit.is_empty():
		_state.reset()
		return
	if _is_mob(hit.collider):
		_state.reset()
		return
	var target: Vector3 = hit.position - hit.normal * 0.5
	var cell := Vector3i(floori(target.x), floori(target.y), floori(target.z))
	if cell != _state.cell:
		_state.aim(cell)
	var numeric: int = _world.get_block(cell.x, cell.y, cell.z)
	if numeric <= 0:
		_state.reset()
		return
	var block: BlockType = BlockRegistry.get_by_numeric(numeric)
	if block == null:
		_state.reset()
		return
	# The rules work on the item definition, so the held slot's id is looked
	# up first; a bare hand (no item) leaves the block's hardness untouched.
	var held: ItemType = ItemRegistry.get_item(Inventory.item_at(_mining_slot))
	var seconds := MiningRulesScript.break_seconds(held, block)
	if _state.tick(delta, seconds):
		_complete_break(cell, numeric)


# The hold completed: the world edit and drop path from the old instant break,
# plus one unit of wear on the tool the player is holding (a bare hand or a
# stackable item costs nothing).
func _complete_break(cell: Vector3i, numeric: int) -> void:
	_world.set_block(cell.x, cell.y, cell.z, 0)
	var block: BlockType = BlockRegistry.get_by_numeric(numeric)
	if block == null:
		return
	for item in ItemRegistry.get_all():
		if item.place_block_id == block.id:
			var drops = get_tree().get_first_node_in_group(&"item_drops")
			if drops != null:
				drops.spawn_drop(item.id, 1, numeric, Vector3(cell) + Vector3(0.5, 0.0, 0.5), float(cell.y))
			else:
				Inventory.add_item(item.id, 1, item.stack_size)
			break
	var held: ItemType = ItemRegistry.get_item(Inventory.item_at(_mining_slot))
	if _mining_slot >= 0 and MiningRulesScript.wear_on_break(held) > 0:
		Inventory.damage_tool(_mining_slot, 1)


func _try_place() -> void:
	var hit := _ray()
	if hit.is_empty():
		return
	if _is_mob(hit.collider):
		return
	var normal := Vector3i(roundi(hit.normal.x), roundi(hit.normal.y), roundi(hit.normal.z))
	var target: Vector3 = hit.position + Vector3(normal) * 0.5
	var cell := Vector3i(floori(target.x), floori(target.y), floori(target.z))
	if _world.get_block(cell.x, cell.y, cell.z) != 0:
		return
	var numeric: int = BlockSelection.numeric_id
	if numeric <= 0:
		return
	if _overlaps_player(cell):
		return
	_world.set_block(cell.x, cell.y, cell.z, numeric)


func _overlaps_player(cell: Vector3i) -> bool:
	if _player == null:
		return false
	var player_min := _player.global_position + Vector3(-0.35, 0.05, -0.35)
	var player_max := _player.global_position + Vector3(0.35, 1.75, 0.35)
	var block_min := Vector3(cell)
	var block_max := Vector3(cell) + Vector3.ONE
	return not (player_max.x <= block_min.x or player_min.x >= block_max.x) \
		and not (player_max.y <= block_min.y or player_min.y >= block_max.y) \
		and not (player_max.z <= block_min.z or player_min.z >= block_max.z)