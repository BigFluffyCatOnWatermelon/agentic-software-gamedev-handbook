class_name Constants

const CHUNK_SIZE := 16
const WORLD_HEIGHT := 16
const CHUNK_AREA := CHUNK_SIZE * CHUNK_SIZE


# Index of a voxel inside one chunk: x is fastest, then z, then y.
static func block_index(x: int, y: int, z: int) -> int:
	return x + z * CHUNK_SIZE + y * CHUNK_AREA
