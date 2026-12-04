extends RefCounted

# Hold-to-mine progress for one aimed cell (P3-06 step C). `aim` re-targets
# (resetting progress only when the cell changes), `tick` accumulates delta
# against the seconds-to-break from MiningRules and reports completion.

var cell: Vector3i = Vector3i.ZERO
var progress: float = 0.0


func aim(target: Vector3i) -> void:
	if target != cell:
		cell = target
		progress = 0.0


func reset() -> void:
	progress = 0.0


func tick(delta: float, seconds: float) -> bool:
	if seconds <= 0.0:
		progress = 0.0
		return true
	progress = minf(progress + maxf(delta, 0.0) / seconds, 1.0)
	if progress >= 1.0:
		progress = 0.0
		return true
	return false
