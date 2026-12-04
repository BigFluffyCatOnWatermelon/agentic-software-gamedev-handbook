class_name VoxelWorld
extends Node3D

var chunk: Chunk
var _mesh_instance: MeshInstance3D
var _body: StaticBody3D
var _material: StandardMaterial3D

func _ready() -> void:
	add_to_group(&"voxel_world")
	chunk = Chunk.new()
	_fill_test_world()
	_build_nodes()
	rebuild()
	print("[world] chunk built")

func _fill_test_world() -> void:
	for y in 3: chunk.fill_layer(y, 3)          # stone 0..2
	for y in range(3, 6): chunk.fill_layer(y, 2) # dirt 3..5
	chunk.fill_layer(6, 1)                       # grass 6
	# a small landmark so wood/leaves are visible too:
	for y in range(7, 10): chunk.set_block(8, y, 8, 4)   # wood pillar
	chunk.set_block(7, 9, 8, 5); chunk.set_block(9, 9, 8, 5); chunk.set_block(8, 9, 7, 5); chunk.set_block(8, 9, 9, 5); chunk.set_block(8, 10, 8, 5)

func _build_nodes() -> void:
	_material = StandardMaterial3D.new()
	_material.vertex_color_use_as_albedo = true
	_material.roughness = 0.9
	_mesh_instance = MeshInstance3D.new()
	_mesh_instance.material_override = _material
	add_child(_mesh_instance)
	_body = StaticBody3D.new()
	add_child(_body)
	var collider := CollisionShape3D.new()
	_body.add_child(collider)

func rebuild() -> void:
	var palette := _build_palette()
	var mesh := VoxelMesher.build_mesh(chunk, palette)
	_mesh_instance.mesh = mesh
	var collider := _body.get_child(0) as CollisionShape3D
	collider.shape = mesh.create_trimesh_shape()

func _build_palette() -> Array[Color]:
	# index = numeric_id; sizes the array to max numeric_id + 1
	var max_id := 0
	for block in BlockRegistry.get_all(): max_id = maxi(max_id, block.numeric_id)
	var palette: Array[Color] = []
	palette.resize(max_id + 1)
	for block in BlockRegistry.get_all(): palette[block.numeric_id] = block.color
	return palette

func get_block(x: int, y: int, z: int) -> int: return chunk.get_block(x, y, z)
func set_block(x: int, y: int, z: int, value: int) -> void: chunk.set_block(x, y, z, value); rebuild()