class_name NeighborCheck
extends RefCounted

const CHUNK_SIZE := 16

func are_neighbors(chunk_a: Chunk, chunk_b: Chunk) -> bool:
	if chunk_a == null or chunk_b == null:
		return false
	var pos_a := chunk_a.position
	var pos_b := chunk_b.position
	var diff := pos_b - pos_a
	var axis := 0
	if diff.x == 0 and diff.y == 0 and diff.z == 0:
		return false
	var changed := 0
	var differing_axis := -1
	if diff.x != 0:
		changed += 1
		differing_axis = 0
	if diff.y != 0:
		changed += 1
		differing_axis = 1
	if diff.z != 0:
		changed += 1
		differing_axis = 2
	if changed != 1:
		return false
	var delta := 0
	if differing_axis == 0:
		delta = diff.x
	elif differing_axis == 1:
		delta = diff.y
	else:
		delta = diff.z
	return abs(delta) == CHUNK_SIZE

func get_neighbor_direction(chunk_a: Chunk, chunk_b: Chunk) -> String:
	if not are_neighbors(chunk_a, chunk_b):
		return ""
	var diff := chunk_b.position - chunk_a.position
	if diff.x > 0:
		return "x_pos"
	if diff.x < 0:
		return "x_neg"
	if diff.y > 0:
		return "y_pos"
	if diff.y < 0:
		return "y_neg"
	if diff.z > 0:
		return "z_pos"
	return "z_neg"
