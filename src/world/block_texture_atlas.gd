class_name BlockTextureAtlas
extends RefCounted

# One 16x16 grayscale tile per numeric block id, laid out in a single row,
# plus two wood tiles at columns 7 and 8 (bark on the sides, growth rings on
# the top/bottom face). The mesher picks a tile with UVs; block colour and
# face shade still come from the palette, so the texture only adds grain.

const TILE_SIZE := 16
const COLUMNS := 9

static func build() -> ImageTexture:
	var image := Image.create(COLUMNS * TILE_SIZE, TILE_SIZE, false, Image.FORMAT_RGBA8)
	for column in COLUMNS:
		_fill_tile(image, column)
	return ImageTexture.create_from_image(image)

static func _fill_tile(image: Image, column: int) -> void:
	var rng := RandomNumberGenerator.new()
	rng.seed = 7919 + column * 104729
	var base := 0.72 - 0.03 * float(column % 3)
	var spread := 0.06 + 0.02 * float(column % 4)
	for py in TILE_SIZE:
		for px in TILE_SIZE:
			var value := base + rng.randf_range(-spread, spread)
			if column == 4:
				value = (base - 0.16) if px % 4 == 0 else (base + rng.randf_range(-0.04, 0.04))
			elif column == 5:
				value = (base + 0.16) if (px + py) % 3 == 0 else (base - 0.10 + rng.randf_range(-0.04, 0.04))
			elif column == 6:
				value = (base + 0.30) if (px * 7 + py * 13) % 29 == 0 else (base + rng.randf_range(-0.05, 0.05))
			elif column == 7:
				# Bark: dark vertical grooves with a little pixel noise.
				value = (base - 0.20 + 0.012 * float(py % 5)) if px % 3 == 0 else (base + 0.04 + rng.randf_range(-0.06, 0.06))
			elif column == 8:
				# Growth rings: bands of a Chebyshev distance from the centre.
				var ring := maxi(absi(px - 7), absi(py - 7))
				value = base + (0.16 if ring % 3 == 0 else -0.04) + rng.randf_range(-0.02, 0.02)
			value = clampf(value, 0.2, 1.0)
			image.set_pixel(column * TILE_SIZE + px, py, Color(value, value, value, 1.0))
