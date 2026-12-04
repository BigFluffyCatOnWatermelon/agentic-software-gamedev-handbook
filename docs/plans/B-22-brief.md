# Brief B-22 — правки игрока переживают уход/возврат колонки

**Цикл:** c-b22 (срочный дефект, найден пользователем 2026-12-03; unscored polish, приоритет выше B-20c).
**Симптом:** поставил блок, отошёл — колонка отгрузилась, вернулся — блок исчез; выломанные блоки вернулись, мир «изменился».
**Причина (проверено по коду):** `ChunkWorld._unload_column()` вызывает `ChunkManager.unload_column()`, который стирает колонку целиком (`chunk_manager.gd:37-42`); при повторной загрузке `_build_column()`/`_start_job()` заново генерируют колонку из сида через `WorldJob`, поэтому `set_block_world`-правки игрока теряются. Это зафиксированный компромисс D41 «lost edits until save/load (P3-07)»; пользователь его отклонил. Диск-сохранения по-прежнему нет — это P3-07, не эта задача.

## Current state

- `src/world/chunk_world.gd`:
  - vars: `_column_nodes`, `_queue`, `_active`, `_vegetation_done` (line 31).
  - `rebuild_seed(new_seed, around, new_features := -1)` (line 80): ждёт задачи, `_unload_column` для всех, `_queue/_collision_on/_vegetation_done.clear()`, новые генераторы, сборка 3x3, `_sync_collision()`.
  - `_unload_column()` (line 174): `_clear_collision`, удаление узла, `ChunkManager.unload_column(column_position)`, `_vegetation_done.erase`.
  - `_mount_column_from_job(job, with_collision)` (line 190): создаёт узел, меши из `job.meshes`, ставит `_column_nodes[column_position] = node`, в конце `_plant_ready_columns(column_position)`.
  - `_plant_ready_columns(position)` (line 223): сажает 3x3 вокруг `position`, где все 8 соседей смонтированы (`_vegetation_done`, `_plant_column`).
  - `_remesh_section(column_position, section_index)` (line 309) — пересобирает меш и коллайдер секции, если узел есть.
  - `set_block(x, y, z, value)` (line 337): `ChunkManager.set_block_world` + пересборка затронутых секций (своей, соседних при border-координатах).
- `ChunkManager.set_block_world(x, y, z, value)` создаёт колонку при отсутствии (`get_column(..., true)`) — поэтому писать в незагруженную колонку нельзя.
- Образец теста: `tests/probe_unload.gd` (SceneTree, `KAKA_STREAM_RADIUS`, `_settle`, нетипизированный `world`).
- Инварианты: `ChunkColumn.world_to_column`, `ChunkColumn.local_coord`, `ChunkColumn.floor_div`, `CHUNK_SIZE := 16`, `stone` numeric id = 3.

## Required changes (точные)

### 1. `src/world/chunk_world.gd` — журнал правок

После `var _vegetation_done: Dictionary = {}` (line 31) добавить:

```gdscript
# B-22: player edits survive a streamed column leaving and coming back. Keyed
# by column position, then by the local block cell, and valued with the numeric
# block id the player left there. In memory only; an on-disk save is P3-07.
var _edits: Dictionary = {}
```

### 2. `set_block` → запись + общий помощник

Заменить тело `func set_block(...)` (строки 337-356) целиком на:

```gdscript
func set_block(x: int, y: int, z: int, value: int) -> void:
	_record_edit(x, y, z, value)
	_write_block(x, y, z, value)


func _record_edit(x: int, y: int, z: int, value: int) -> void:
	var column_position := ChunkColumn.world_to_column(x, z)
	var cell := Vector3i(ChunkColumn.local_coord(x), y, ChunkColumn.local_coord(z))
	var column_edits: Dictionary = _edits.get(column_position, {})
	column_edits[cell] = value
	_edits[column_position] = column_edits


func _apply_edits(column_position: Vector2i) -> void:
	if not _column_nodes.has(column_position):
		return
	var column_edits = _edits.get(column_position)
	if column_edits == null or column_edits.is_empty():
		return
	var base_x := column_position.x * CHUNK_SIZE
	var base_z := column_position.y * CHUNK_SIZE
	var sections: Dictionary = {}
	for cell in column_edits:
		ChunkManager.set_block_world(base_x + cell.x, cell.y, base_z + cell.z, column_edits[cell])
		sections[ChunkColumn.floor_div(cell.y, CHUNK_SIZE)] = true
	for section_index in sections:
		_remesh_section(column_position, section_index)


func _write_block(x: int, y: int, z: int, value: int) -> void:
	ChunkManager.set_block_world(x, y, z, value)
	var column_position := ChunkColumn.world_to_column(x, z)
	var section_index := ChunkColumn.floor_div(y, CHUNK_SIZE)
	var local_y := ChunkColumn.local_coord(y)
	var local_x := ChunkColumn.local_coord(x)
	var local_z := ChunkColumn.local_coord(z)
	_remesh_section(column_position, section_index)
	if local_y == 0:
		_remesh_section(column_position, section_index - 1)
	if local_y == CHUNK_SIZE - 1:
		_remesh_section(column_position, section_index + 1)
	if local_x == 0:
		_remesh_section(column_position + Vector2i(-1, 0), section_index)
	if local_x == CHUNK_SIZE - 1:
		_remesh_section(column_position + Vector2i(1, 0), section_index)
	if local_z == 0:
		_remesh_section(column_position + Vector2i(0, -1), section_index)
	if local_z == CHUNK_SIZE - 1:
		_remesh_section(column_position + Vector2i(0, 1), section_index)
```

`_write_block` — это дословное старое тело `set_block` (без `_record_edit`), чтобы `_apply_edits` не записывал правки заново.

### 3. `_mount_column_from_job` — применить журнал после посадки растительности

В конце функции (line 218) после `_plant_ready_columns(column_position)` добавить:

```gdscript
	# A tree from a neighbour's column may have rewritten this column's cells
	# after the journal was applied, so re-apply around this mount too.
	for dz in range(-1, 2):
		for dx in range(-1, 2):
			_apply_edits(column_position + Vector2i(dx, dz))
```

### 4. `_unload_column` — комментарий, поведение не менять

Перед `ChunkManager.unload_column(column_position)` (line 181) добавить строку:

```gdscript
	# B-22: the edit journal keeps the player's changes for the reload.
```

Сама `_edits` не очищается.

### 5. `rebuild_seed` — новый мир = чистый журнал

После `_vegetation_done.clear()` (line 89) добавить:

```gdscript
	_edits.clear()
```

Причина: «Rebuild world» — это свежий мир (D45), его правки старого мира не переносятся (D52).

### 6. Новый `tests/probe_edit_persistence.gd`

Создать файл ровно таким (headless-харнесс; `world` — нетипизированный, `chunks` через `root.get_node`, иначе autoload недоступен в `--script`):

```gdscript
extends SceneTree

# B-22 regression probe: a streamed column that leaves and comes back used to
# lose every player edit because `ChunkManager.unload_column()` drops the blocks
# and the reload regenerates them from the seed. The edit journal must bring the
# placed block and the broken block back, and a world rebuild must start clean.
# Run headless:
#   godot --headless --path . --script res://tests/probe_edit_persistence.gd

const WORLD_SCRIPT_PATH := "res://src/world/chunk_world.gd"
const CHUNK_SIZE := 16
const STONE_ID := 3

var failures := 0


func _initialize() -> void:
	_run.call_deferred()


func _run() -> void:
	OS.set_environment("KAKA_STREAM_RADIUS", "2")
	var world = load(WORLD_SCRIPT_PATH).new()
	root.add_child(world)
	await process_frame
	world.set_stream_radius(2)
	var chunks = root.get_node("ChunkManager")

	var near_position := Vector3(8, 0, 8)
	world.update_streaming(near_position)
	await _settle(world, near_position, 13)

	var top: int = world.height_at(8, 8)
	_check(top > 0, "the centre column has ground (top %d)" % top)
	var control: int = world.get_block(9, top - 1, 9)
	var placed_y: int = top + 1
	var broken_y: int = top
	var placed_before: int = world.get_block(8, placed_y, 8)
	var broken_before: int = world.get_block(8, broken_y, 8)
	_check(placed_before == 0, "the cell above the surface starts empty")
	_check(broken_before != 0, "the surface cell starts solid")
	world.set_block(8, placed_y, 8, STONE_ID)
	world.set_block(8, broken_y, 8, 0)
	_check(world.get_block(8, placed_y, 8) == STONE_ID, "the placed block is in the world now")
	_check(world.get_block(8, broken_y, 8) == 0, "the surface cell is broken now")

	var far_column := Vector2i(20, 20)
	var far_position := Vector3(far_column.x * CHUNK_SIZE + 8, 0, far_column.y * CHUNK_SIZE + 8)
	world.update_streaming(far_position)
	await _settle(world, far_position, 13)
	_check(not chunks.has_column(Vector2i(0, 0)), "the edited column unloaded on the way out")
	_check(not world._column_nodes.has(Vector2i(0, 0)), "the edited column node is gone")

	world.update_streaming(near_position)
	await _settle(world, near_position, 13)
	_check(world._column_nodes.has(Vector2i(0, 0)), "the edited column came back")
	_check(world.get_block(8, placed_y, 8) == STONE_ID, "the placed block survived the reload")
	_check(world.get_block(8, broken_y, 8) == 0, "the broken block stayed broken after the reload")
	_check(world.get_block(9, top - 1, 9) == control, "an untouched neighbour block is unchanged")

	# A rebuild is a fresh world (D52): the journal is dropped with it.
	world.rebuild_seed(world.world_seed, near_position)
	_check(world.get_block(8, placed_y, 8) == placed_before, "a rebuild clears the placed edit")
	_check(world.get_block(8, broken_y, 8) == broken_before, "a rebuild restores the broken cell")

	_finish()


func _settle(world, position: Vector3, expected: int) -> void:
	for i in 600:
		await process_frame
		world.update_streaming(position)
		if world._active.is_empty() and world.column_count() >= expected:
			return


func _finish() -> void:
	if failures == 0:
		print("probe_edit_persistence: ALL CHECKS PASS")
		quit(0)
	else:
		print("probe_edit_persistence: %d CHECK(S) FAILED" % failures)
		quit(1)


func _check(condition: bool, label: String) -> void:
	if condition:
		print("PASS: " + label)
	else:
		print("FAIL: " + label)
		failures += 1
```

## Allowlist (touch nothing else)

Менять: `src/world/chunk_world.gd`; создать `tests/probe_edit_persistence.gd`; новые логи `tests/out_probe_edit_persistence.txt`, `tests/out_boot_b22.txt`.
**Запрещено:** `src/main.gd`, `src/ui/hud.gd`, `src/world/world_job.gd`, `src/world/chunk_manager.gd`, сцены, `project.godot`, прочие тесты, docs. (B-20c идёт отдельно в `main.gd`/`hud.gd` — не трогать.)

## Checks to run (реальный бинарник `Godot_v4.7.2-stable_win64_console.exe`, из корня проекта)

1. `--headless --path . --script res://tests/probe_edit_persistence.gd` → `probe_edit_persistence: ALL CHECKS PASS`, 13 `PASS`, exit 0.
2. `--headless --path . --script res://tests/probe_unload.gd` → 11 `PASS`, exit 0 (выгрузка не сломана).
3. `--headless --path . --script res://tests/probe_stream.gd` → 6 `PASS`, exit 0.
4. `--headless --path . --script res://tests/probe_features_seed.gd` → 13 `PASS`, exit 0.
5. `--headless --path . --script res://tests/probe_seed.gd` → 12 `PASS`, exit 0.
6. `--headless --path . --script res://tests/smoke_world.gd` → 39 `PASS`, exit 0.
7. `--headless --path . --script res://tests/smoke_vegetation.gd` → 29 `PASS`, exit 0.
8. `--headless --path . --script res://tests/probe_trees.gd` → 4 `PASS`, exit 0.
9. `--headless --path . --quit` → exit 0, без `SCRIPT ERROR`/`Parse Error` (pre-existing `ObjectDB instances leaked` допустимо).

## Stop conditions

- Останавливаться и сообщать, если одна проверка падает дважды по одной причине.
- Не ослаблять тест, чтобы он позеленел. Если ожидание харнесса неверно — сообщить измеренные значения, а не править ассерт.

## Report format

`Files changed:` путь + одна строка что и почему. `Checks:` для каждой команды — `passed`/`failed`, exit code, ключевая строка (`ALL CHECKS PASS` / число PASS / текст ошибки). `Deviations:` нет или точное отклонение и причина. `Not run:` что пропущено.
