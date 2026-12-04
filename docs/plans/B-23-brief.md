# Brief B-23 — убрать флейк `probe_features_seed` (surface heights)

**Цикл:** c-b22 (тестовая устойчивость, найдена при гейтах B-22). **Только тест.**
**Симптом:** `--headless --script res://tests/probe_features_seed.gd` падает через раз: `FAIL: the surface heights match the originals again` (1 прогон PASS из 3).
**Причина (проверено):** `_heights()` использует `world.surface_y_at()` → `ChunkColumn.get_surface_y()`, а тот возвращает **самый верхний непустой блок, включая крону дерева**. `heights_before` снимается после 30 physics_frame частичного стриминга, когда часть колонок уже посажена (`_vegetation_done`), а после `rebuild_seed(...)` смонтирован только 3x3 — соседей нет, растительность ещё не посажена (`_plant_ready_columns` ждёт 8 соседей), поэтому `surface_y_at` там равен вегетационно-чистой поверхности `WorldJob.surface_y` (`world_job.gd:44`). Сравнение «до» (с кроной) с «после» (без кроны) зависит от порядка завершения фоновых задач — отсюда флейк. B-20b уже зафиксировал это свойство (крона в `get_surface_y` — pre-existing) и сравнивал сиды через `WorldJob.surface_y`. Это не связано с B-22: `probe_edit_persistence` — отдельный пробник, а `_apply_edits` только пересобирает меши и не сажает деревья.

## Замена (не ослабление)

Проверка «после возврата того же сида мир снова прежний» становится детерминированной: смонтированный 3x3 сразу после `rebuild_seed` **вегетационно-чистый**, поэтому его `surface_y_at` обязан совпасть с `WorldJob.surface_y` для сидов `(DEFAULT_SEED, DEFAULT_SEED)` — это `surfaces_old`, уже вычисленный в пробнике до пересева на строке 50. Это более сильная проверка: сравнивается реально смонтированная колонка с эталоном из задачи, без гонки.

## Current state (`tests/probe_features_seed.gd`)

- Строки 36-41: `heights_before := _heights(world)`, цикл `all_positive`, `_check(all_positive, ...)`.
- Строка 50: `var surfaces_old := _surfaces_of_jobs(world, DEFAULT_SEED, DEFAULT_SEED)`.
- Строка 60: `_check(_heights(world) == heights_before, "the surface heights match the originals again")`.
- `_heights(world) -> Array[int]` (строки 70-75) и `_surfaces_of_jobs` (95-102) остаются как есть.

## Exact edits

### 1. Удалить снимок «до» (строки 36-41)

Удалить:

```gdscript
	var heights_before: Array[int] = _heights(world)
	var all_positive := true
	for h in heights_before:
		if h <= 0:
			all_positive = false
	_check(all_positive, "every 3x3 chunk centre has a surface before the reseed")
```

### 2. Проверка «есть поверхность» — по эталону задачи, после его вычисления

После строки 51 (`var surfaces_new := _surfaces_of_jobs(world, DEFAULT_SEED, OTHER_SEED)`) вставить:

```gdscript
	var all_positive := true
	for h in surfaces_old:
		if h <= 0:
			all_positive = false
	_check(all_positive, "every 3x3 chunk centre has a surface before the reseed")
```

### 3. Проверка возврата сида — против эталона, а не против гоночного снимка

Строку 60 заменить на:

```gdscript
	_check(_heights(world) == surfaces_old, "the mounted 3x3 matches the default-seed jobs again")
```

Комментарий-объяснение над строкой 58 не менять (он верен); при желании добавить одну строку над новой проверкой:

```gdscript
	# After a rebuild only the 3x3 is mounted and no neighbour exists, so no tree
	# is planted: `surface_y_at` is vegetation free here, exactly the job surface.
```

### 4. Ничего больше не менять

`_heights`, `_surfaces_of_jobs`, `_check`, `_finish`, остальные `_check`-и, `main.tscn` и игровой код — без изменений. Функция `_heights` остаётся (используется в новой проверке).

## Allowlist

Только `tests/probe_features_seed.gd` и новый лог `tests/out_probe_features_seed_b23.txt`. Ничего другого.

## Checks to run

1. `--headless --path . --script res://tests/probe_features_seed.gd` — **три раза подряд**: каждый `ALL CHECKS PASS`, 13 `PASS`, exit 0 (флейка больше нет).
2. `--headless --path . --script res://tests/probe_edit_persistence.gd` → 13 `PASS`, exit 0 (регрессия B-22).
3. `--headless --path . --script res://tests/probe_seed.gd` → 12 `PASS`, exit 0.
4. `--headless --path . --quit` → exit 0, без `SCRIPT ERROR`/`Parse Error`.

## Stop conditions

- Если после правки прогон 1 всё ещё падает — не «чинить» дальше вслепую: сообщить точный FAIL, измеренные `_heights`/`surfaces_old` и остановиться.

## Report format

`Files changed:` путь + строка. `Checks:` каждая команда, `passed`/`failed`, exit code, ключевая строка (PASS count/ALL CHECKS PASS/FAIL text). `Deviations:` нет или точное. `Not run:` что пропущено.
