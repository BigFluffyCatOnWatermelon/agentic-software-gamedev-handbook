class_name VoxelMesher
extends RefCounted

# Face table: for each face, the neighbour direction to test, the emitted
# normal, the per-face shade factor and the 4 corner offsets relative to the
# voxel's minimum corner, already wound counter-clockwise (Godot front face).
const FACE_DIRS: Array[Vector3i] = [
	Vector3i(1, 0, 0),
	Vector3i(-1, 0, 0),
	Vector3i(0, 1, 0),
	Vector3i(0, -1, 0),
	Vector3i(0, 0, 1),
	Vector3i(0, 0, -1),
]

const FACE_NORMALS: Array[Vector3] = [
	Vector3(1, 0, 0),
	Vector3(-1, 0, 0),
	Vector3(0, 1, 0),
	Vector3(0, -1, 0),
	Vector3(0, 0, 1),
	Vector3(0, 0, -1),
]

const FACE_SHADES: Array[float] = [0.85, 0.85, 1.0, 0.55, 0.7, 0.7]

const FACE_CORNERS: Array[Vector3] = [
	# +X
	Vector3(1, 0, 0), Vector3(1, 1, 0), Vector3(1, 1, 1), Vector3(1, 0, 1),
	# -X
	Vector3(0, 0, 1), Vector3(0, 1, 1), Vector3(0, 1, 0), Vector3(0, 0, 0),
	# +Y
	Vector3(0, 1, 1), Vector3(1, 1, 1), Vector3(1, 1, 0), Vector3(0, 1, 0),
	# -Y
	Vector3(0, 0, 0), Vector3(1, 0, 0), Vector3(1, 0, 1), Vector3(0, 0, 1),
	# +Z
	Vector3(0, 0, 1), Vector3(1, 0, 1), Vector3(1, 1, 1), Vector3(0, 1, 1),
	# -Z
	Vector3(1, 0, 0), Vector3(0, 0, 0), Vector3(0, 1, 0), Vector3(1, 1, 0),
]

# Triangle order inside one face's 4 corners: 0, 2, 1 and 0, 3, 2.
# Godot treats CLOCKWISE triangles as front-facing, so the counter-clockwise
# corner table above must be emitted in reversed order.
const FACE_INDICES: Array[int] = [0, 2, 1, 0, 3, 2]

const FACE_KEYS: Array[String] = ["x_pos", "x_neg", "y_pos", "y_neg", "z_pos", "z_neg"]

# Atlas layout: one 16x16 tile per block id, plus two wood tiles at columns
# 7 (bark, for the sides) and 8 (growth rings, for top/bottom). Corner order
# matches FACE_CORNERS, so a face maps onto the whole tile.
const TILE_SIZE := 16
# One UV corner per face corner. v follows world Y on every side face, so a
# vertical texture (bark grooves) stays vertical on all four sides; a single
# shared table would rotate the +X/-X faces by 90 degrees.
const FACE_UV_CORNERS: Array[Vector2] = [
	Vector2(0, 0), Vector2(0, 1), Vector2(1, 1), Vector2(1, 0),  # +X
	Vector2(1, 0), Vector2(1, 1), Vector2(0, 1), Vector2(0, 0),  # -X
	Vector2(0, 0), Vector2(1, 0), Vector2(1, 1), Vector2(0, 1),  # +Y
	Vector2(0, 0), Vector2(1, 0), Vector2(1, 1), Vector2(0, 1),  # -Y
	Vector2(0, 0), Vector2(1, 0), Vector2(1, 1), Vector2(0, 1),  # +Z
	Vector2(1, 0), Vector2(0, 0), Vector2(0, 1), Vector2(1, 1),  # -Z
]
const WOOD_ID := 4
const BARK_TILE := 7
const RING_TILE := 8

# Half-texel inset keeps nearest filtering inside the block's own tile, so the
# material must stay on TEXTURE_FILTER_NEAREST (ChunkWorld sets it).
static func _tile_uv(tile: int, corner: Vector2, columns: int) -> Vector2:
	var column := tile if tile < columns else 0
	var pixel_u := float(column * TILE_SIZE) + 0.5 + corner.x * float(TILE_SIZE - 1)
	var pixel_v := 0.5 + corner.y * float(TILE_SIZE - 1)
	return Vector2(pixel_u / float(columns * TILE_SIZE), pixel_v / float(TILE_SIZE))

# A log shows bark on its four sides and growth rings on its top/bottom face.
# Every other block samples the tile with its own numeric id.
static func _tile_for(id: int, face: int) -> int:
	if id == WOOD_ID:
		return RING_TILE if face == 2 or face == 3 else BARK_TILE
	return id

static func build_mesh(chunk: Chunk, palette: Array[Color], neighbors: Dictionary = {}, tile_columns: int = 0) -> ArrayMesh:
	var vertices := PackedVector3Array()
	var normals := PackedVector3Array()
	var colors := PackedColorArray()
	var uvs := PackedVector2Array()
	var indices := PackedInt32Array()
	var blocks := chunk.blocks
	var size := chunk.SIZE
	var height := chunk.HEIGHT
	for y in height:
		for z in size:
			for x in size:
				var id := blocks[x + z * size + y * size * size]
				if id == 0:
					continue
				var base := Vector3(x, y, z)
				for f in FACE_DIRS.size():
					var dir := FACE_DIRS[f]
					var nx := x + dir.x
					var ny := y + dir.y
					var nz := z + dir.z
					var culled := false
					if nx >= 0 and nx < size and ny >= 0 and ny < height and nz >= 0 and nz < size:
						culled = blocks[nx + nz * size + ny * size * size] != 0
					else:
						culled = _face_culled(chunk, neighbors, x, y, z, dir, f)
					if culled:
						continue
					var normal := FACE_NORMALS[f]
					var face_color := palette[id] if id < palette.size() else Color.MAGENTA
					var shade := FACE_SHADES[f]
					face_color = Color(face_color.r * shade, face_color.g * shade, face_color.b * shade, face_color.a)
					var first_vertex := vertices.size()
					for i in 4:
						vertices.append(base + FACE_CORNERS[f * 4 + i])
						normals.append(normal)
						colors.append(face_color)
						if tile_columns > 0:
							uvs.append(_tile_uv(_tile_for(id, f), FACE_UV_CORNERS[f * 4 + i], tile_columns))
					for i in FACE_INDICES.size():
						indices.append(first_vertex + FACE_INDICES[i])
	if indices.is_empty():
		return ArrayMesh.new()
	var arrays := []
	arrays.resize(Mesh.ARRAY_MAX)
	arrays[Mesh.ARRAY_VERTEX] = vertices
	arrays[Mesh.ARRAY_NORMAL] = normals
	arrays[Mesh.ARRAY_COLOR] = colors
	arrays[Mesh.ARRAY_INDEX] = indices
	if tile_columns > 0:
		arrays[Mesh.ARRAY_TEX_UV] = uvs
	var mesh := ArrayMesh.new()
	mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arrays)
	return mesh

static func _face_culled(chunk: Chunk, neighbors: Dictionary, x: int, y: int, z: int, dir: Vector3i, f: int) -> bool:
	if chunk.get_block(x + dir.x, y + dir.y, z + dir.z) != 0:
		return true
	var escaped := (dir.x != 0 and (x + dir.x < 0 or x + dir.x >= chunk.SIZE)) or \
		(dir.y != 0 and (y + dir.y < 0 or y + dir.y >= chunk.HEIGHT)) or \
		(dir.z != 0 and (z + dir.z < 0 or z + dir.z >= chunk.SIZE))
	if not escaped:
		return false
	var key := FACE_KEYS[f]
	if not neighbors.has(key):
		return false
	var neighbor: Variant = neighbors[key]
	if not (neighbor is Chunk):
		return false
	var nx := ((x + dir.x) % chunk.SIZE + chunk.SIZE) % chunk.SIZE
	var ny := ((y + dir.y) % chunk.HEIGHT + chunk.HEIGHT) % chunk.HEIGHT
	var nz := ((z + dir.z) % chunk.SIZE + chunk.SIZE) % chunk.SIZE
	return neighbor.get_block(nx, ny, nz) != 0

static func build_mesh_greedy(chunk: Chunk, palette: Array[Color], neighbors: Dictionary = {}) -> ArrayMesh:
	var tool := SurfaceTool.new()
	tool.begin(Mesh.PRIMITIVE_TRIANGLES)
	var quad_count := 0
	for f in FACE_DIRS.size():
		var dir := FACE_DIRS[f]
		var normal := FACE_NORMALS[f]
		var shade := FACE_SHADES[f]
		var axis := 0
		if dir.x != 0:
			axis = 0
		elif dir.y != 0:
			axis = 1
		else:
			axis = 2
		var a := (axis + 1) % 3
		var b := (axis + 2) % 3
		var size_a := chunk.HEIGHT if a == 1 else chunk.SIZE
		var size_b := chunk.HEIGHT if b == 1 else chunk.SIZE
		var fixed_count := chunk.HEIGHT if axis == 1 else chunk.SIZE
		for fixed in fixed_count:
			var mask: Array = []
			for ai in size_a:
				mask.append([])
				for bi in size_b:
					mask[ai].append(0)
			for ai in size_a:
				for bi in size_b:
					var x := 0
					var y := 0
					var z := 0
					if axis == 0:
						x = fixed
					elif axis == 1:
						y = fixed
					else:
						z = fixed
					if a == 0:
						x = ai
					elif a == 1:
						y = ai
					else:
						z = ai
					if b == 0:
						x = bi
					elif b == 1:
						y = bi
					else:
						z = bi
					var id := chunk.get_block(x, y, z)
					if id == 0:
						continue
					if _face_culled(chunk, neighbors, x, y, z, dir, f):
						continue
					mask[ai][bi] = id
			# greedy merge
			var used := {}
			for ai in size_a:
				for bi in size_b:
					var id: int = mask[ai][bi]
					if id == 0 or used.has(ai * size_b + bi):
						continue
					# extend along the row (axis b)
					var r := bi
					while r + 1 < size_b and mask[ai][r + 1] == id and not used.has(ai * size_b + (r + 1)):
						r += 1
					var run := r - bi + 1
					# extend along the column (axis a)
					var extent := 1
					while ai + extent < size_a:
						var next_ok := true
						for j in run:
							var cj := bi + j
							if mask[ai + extent][cj] != id or used.has((ai + extent) * size_b + cj):
								next_ok = false
								break
						if not next_ok:
							break
						extent += 1
					var face_color := palette[id] if id < palette.size() else Color.MAGENTA
					face_color = Color(face_color.r * shade, face_color.g * shade, face_color.b * shade, face_color.a)
					var first_vertex := quad_count * 4
					for i in 4:
						var off := FACE_CORNERS[f * 4 + i]
						var pos := Vector3(0, 0, 0)
						if axis == 0:
							pos.x = fixed + off.x
						elif axis == 1:
							pos.y = fixed + off.y
						else:
							pos.z = fixed + off.z
						if a == 0:
							pos.x = ai + (extent if off.x == 1 else 0)
						elif a == 1:
							pos.y = ai + (extent if off.y == 1 else 0)
						else:
							pos.z = ai + (extent if off.z == 1 else 0)
						if b == 0:
							pos.x = bi + (run if off.x == 1 else 0)
						elif b == 1:
							pos.y = bi + (run if off.y == 1 else 0)
						else:
							pos.z = bi + (run if off.z == 1 else 0)
						tool.set_normal(normal)
						tool.set_color(face_color)
						tool.add_vertex(pos)
					for i in FACE_INDICES.size():
						tool.add_index(first_vertex + FACE_INDICES[i])
					quad_count += 1
					for da in extent:
						for db in run:
							used[(ai + da) * size_b + (bi + db)] = true
	if quad_count == 0:
		return ArrayMesh.new()
	return tool.commit()

static func profile_mesh(chunk: Chunk, palette: Array[Color], neighbors: Dictionary = {}) -> Dictionary:
	var greedy := build_mesh_greedy(chunk, palette, neighbors)
	var plain := build_mesh(chunk, palette, neighbors)
	var greedy_verts := greedy.surface_get_array_len(0) if greedy.get_surface_count() > 0 else 0
	var greedy_indices := greedy.surface_get_array_index_len(0) if greedy.get_surface_count() > 0 else 0
	var plain_verts := plain.surface_get_array_len(0) if plain.get_surface_count() > 0 else 0
	var plain_indices := plain.surface_get_array_index_len(0) if plain.get_surface_count() > 0 else 0
	return {
		"greedy_faces": greedy_indices / 6,
		"greedy_vertices": greedy_verts,
		"greedy_triangles": greedy_indices / 3,
		"plain_faces": plain_indices / 6,
		"plain_vertices": plain_verts,
		"plain_triangles": plain_indices / 3,
	}

