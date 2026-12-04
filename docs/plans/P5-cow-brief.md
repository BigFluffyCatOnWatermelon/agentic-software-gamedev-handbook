# Task Brief: P5-COW — корова: спавн, ИИ, скин, дроп

## Routing

- Milestone: Phase 5 (P5-01 mob base + P5-02 passive animal; user-requested vertical slice)
- Shape: vertical slice (entity + data + wiring + test)
- Implementer agent: `implementer` (local Strata `strata/qwen3.8-flash-next-coder-iq1_m`), один исполнитель на всё задание
- Expected context/input files: перечислены ниже; читать их самому, не переспрашивать оркестратора
- Owner/reviewer: оркестратор ведёт гейты, `reviewer` читает diff
- Required skill IDs: `incremental-implementation`, `test-driven-development`
- Required tool capabilities: `read`, `edit`, `write`, `glob`, `grep`, `shell`
- Assigned branch/worktree: текущая ветка `main`, рабочее дерево `C:\OpenCode\kaka`
- Git owner: оркестратор; коммит/push — **не делать**
- Commit/push authorized? **no**

## Goal

Корова появляется на поверхности рядом с игроком, бродит по воксельному миру, убегает, когда её ударяют (ЛКМ), при смерти оставляет мясо, которое существующий подбор (`item_drops`) кладёт в инвентарь.

## Why

Запрос пользователя: «сделаем моба — корову, её спавн, ии, скин и т.д». В roadmap это P5-01 (W3) и P5-02 (W2); пока они `not started`.

## Current state (проверено оркестратором)

- `src/main.gd` строит `ChunkWorld`, `Hud`, `Player` (из `src/player/player.tscn`), затем `ItemDropManager` и вызывает `drops.setup(player)`. `_process` вызывает `_world.update_streaming(_player.global_position)`.
- `src/world/item_drop_manager.gd`: `extends Node3D`, группа `&"item_drops"`, `setup(player)`, `spawn_drop(item: StringName, count: int, numeric: int, at: Vector3, floor_y: float) -> int`, `count()`, `drop_position(index)`. Цвет куба = `BlockRegistry.get_by_numeric(numeric).color`, иначе `Color.WHITE`.
- `src/core/item_drops.gd` (`ItemDropPool`, `RefCounted`): `spawn(item, count, at, floor_y) -> int`, `step(delta)`, `collect(player_pos) -> Array`, `count()`, `clear()`, `entries()`.
- `src/core/item_registry.gd`: `ITEM_SCENES: Array[ItemType]` = `stone.tres`, `stick.tres`; `get_all()`, `get_item(id)`, `has_item(id)`, `ids()`.
- `src/data/item_type.gd`: `id`, `display_name`, `icon`, `stack_size`, `place_block_id`, `tool_kind`, `tool_tier`, `max_durability`.
- `src/core/inventory.gd`: `add_item(id, count, max_stack := 64) -> int`, `total_count(id)`, сигнал `changed`.
- `src/player/block_interaction.gd`: `_ray()` — `intersect_ray` из камеры на `reach` 5.0, `exclude = [_player.get_rid()]`; `_try_break()` берёт клетку `hit.position - hit.normal * 0.5`, ломает блок, спавнит дроп через группу `item_drops`; `_try_place()` ставит блок. Коллизия мира — `StaticBody3D` с trimesh (слой по умолчанию 1).
- `src/world/chunk_world.gd`: `height_at(x, z) -> int` (верхний солидный блок, включает крону дерева, `-1` если колонка не загружена), `surface_y_at(x, z) -> int`, `update_streaming(pos)`, радиус стрима 4 колонки (64 м), радиус коллизии 4.
- `tests/probe_drops.gd` — образец харнесса: `extends SceneTree`, `_initialize()` → `_run.call_deferred()`, `_check(cond, label)` печатает `PASS:`/`FAIL:` и копит `failures`, в конце `ALL CHECKS PASS` + `quit(0)` или `%d CHECK(S) FAILED` + `quit(1)`. `await process_frame` / `await physics_frame` для кадров.
- `tests/smoke_items.gd` сейчас жёстко проверяет **2** предмета (`all.size() == 2`, `ids()[0] == &"stone"`, `ids()[1] == &"stick"`).

## Allowed files

| Проект-путь | Create/modify | Зачем |
|---|---|---|
| `src/data/mob_type.gd` | create | `MobType` resource: конфиг моба |
| `src/data/mobs/cow.tres` | create | конфиг коровы |
| `src/mobs/cow.gd` | create | тело коровы: скин, гравитация, блуждание, бегство, удар, смерть/дроп |
| `src/world/mob_spawner.gd` | create | спавн стада около игрока на поверхности, despawn за радиусом, добор |
| `src/core/item_registry.gd` | modify | зарегистрировать `meat.tres` |
| `src/data/items/meat.tres` | create | предмет «мясо», `place_block_id = &""` |
| `src/world/item_drop_manager.gd` | modify | опциональный цвет куба для не-блочных предметов |
| `src/main.gd` | modify | создать `MobSpawner` после игрока |
| `src/player/block_interaction.gd` | modify | ЛКМ по мобу → `take_hit`, не ломать блок |
| `tests/smoke_items.gd` | modify | ожидание 3 предметов с сохранением смысла проверок |
| `tests/probe_mob.gd` | create | новый probe коровы |

Ничего вне списка не менять. Если нужен другой файл — стоп и отчёт с причиной.

## Contracts (обязательно соблюсти)

1. `MobType` (`src/data/mob_type.gd`): `class_name MobType`, `extends Resource`:
   - `@export var id: StringName = &""`
   - `@export var display_name: String = ""`
   - `@export var max_health: int = 10`
   - `@export var move_speed: float = 1.6`
   - `@export var flee_speed: float = 3.2`
   - `@export var wander_interval: float = 3.0`
   - `@export var flee_time: float = 2.5`
   - `@export var drop_item: StringName = &""`
   - `@export var drop_min: int = 1`
   - `@export var drop_max: int = 2`
2. `cow.tres`: `id = &"cow"`, `display_name = "Cow"`, `max_health = 10`, `move_speed = 1.6`, `flee_speed = 3.2`, `wander_interval = 3.0`, `flee_time = 2.5`, `drop_item = &"meat"`, `drop_min = 1`, `drop_max = 2`.
3. `meat.tres`: `id = &"meat"`, `display_name = "Meat"`, `stack_size = 64`, `place_block_id` не задавать (остаётся `&""`).
4. `src/core/item_registry.gd`: в `ITEM_SCENES` третьим элементом `preload("res://src/data/items/meat.tres")` (порядок: stone, stick, meat).
5. `src/mobs/cow.gd`: `class_name Cow` **не использовать**; `extends CharacterBody3D`; корень сцены создаётся кодом (`Cow.new()`), `.tscn` не нужен.
   - `const MobTypeScript := preload("res://src/data/mobs/cow.tres")` не нужно; загрузить конфиг: `const CowType = preload("res://src/data/mobs/cow.tres")`.
   - Публичные поля/функции (их будет вызывать probe и spawner):
     - `var type: MobType` (по умолчанию `CowType`)
     - `var health: int`
     - `func setup(config: MobType, world_node: Node) -> void` — запоминает тип и мир (`ChunkWorld`), ставит `health = config.max_health`, строит скин один раз.
     - `func take_hit(amount: int, from: Vector3) -> void` — `health -= amount`; если `health <= 0` → `_die()`; иначе включить бегство: `_flee_timer = type.flee_time`, `_flee_dir = (global_position - from)` с обнулённым `y`, normalized.
     - `func is_fleeing() -> bool`
     - `func is_alive() -> bool` (`health > 0`)
   - Скин строится в коде: `MeshInstance3D` + `BoxMesh` с `StandardMaterial3D.albedo_color`. Минимум: туловище, голова, 4 ноги, 2 рога, 2 глаза + тёмные пятна (>= 6 дочерних `MeshInstance3D`). Тело: белое `Color(0.92, 0.92, 0.9)`, пятна/копыта/глаза тёмные `Color(0.12, 0.12, 0.12)`, рога `Color(0.85, 0.8, 0.65)`. Высота тела примерно 1.4 м; ноги стоят на `y = 0` (корень на земле).
   - Коллизия: `CollisionShape3D` + `CapsuleShape3D` (`radius = 0.45`, `height = 1.3`), позиция по центру тела. Слой коллизии по умолчанию 1 (не менять `collision_layer`/`collision_mask`).
   - Гравитация в `_physics_process(delta)`:
     - `const GRAVITY := 18.0` (как у игрока),
     - если `not is_on_floor()`: `velocity.y -= GRAVITY * delta`, иначе `velocity.y = 0` (не накапливать),
     - горизонтальная скорость: блуждание `type.move_speed`, бегство `type.flee_speed`; применить `move_and_slide()`.
   - Блуждание: таймер `_wander_left`; когда истёк — выбрать новое направление из `_rng` (`RandomNumberGenerator`, `randomize()` в `_ready`) и сбросить таймер на `type.wander_interval`. Если `is_on_wall()` — сразу выбрать новое направление. При бегстве таймер блуждания не двигает корову.
   - `_die()`: один раз (guard `_dead`), спавнит мясо через `get_tree().get_first_node_in_group(&"item_drops")`:
     `drops.spawn_drop(type.drop_item, _roll_drop_count(), 0, global_position + Vector3(0, 0.3, 0), global_position.y, Color(0.78, 0.36, 0.33))`; если группы нет — `Inventory.add_item(type.drop_item, count, 64)`. Затем `queue_free()`.
     `_roll_drop_count()` = `drop_min + (_rng.randi() % (drop_max - drop_min + 1))` при `drop_max >= drop_min`, иначе `drop_min`.
6. `src/world/item_drop_manager.gd`: `spawn_drop(item, count, numeric, at, floor_y, tint := Color.WHITE) -> int`; цвет: если `numeric > 0` и блок найден — `block.color`, иначе `tint`. Остальное поведение не менять; старые вызовы (4–5 аргументов) должны работать.
7. `src/world/mob_spawner.gd`: `extends Node3D`, `class_name` не использовать, группа `&"mobs"`.
   - `const CowScene := preload("res://src/mobs/cow.gd")`
   - `const CowTypeRes := preload("res://src/data/mobs/cow.tres")`
   - `var _world = null`, `var _player: Node3D = null`, `var _cows: Array = []`, `var _rng: RandomNumberGenerator`.
   - `const MAX_COWS := 6`, `const SPAWN_MIN := 8.0`, `const SPAWN_MAX := 20.0`, `const KEEP_RADIUS := 48.0`, `const RESPAWN_DELAY := 4.0`.
   - `func setup(player: Node3D, world_node: Node) -> void` — сохранить ссылки и заспавнить стартовое стадо (`for i in range(3): _spawn_one()`).
   - `func spawn_cow_at(position: Vector3) -> Node` — публичный, создаёт корову, `setup(CowTypeRes, _world)`, ставит позицию, добавляет в `self`, в `_cows`, возвращает корову.
   - `func count() -> int` — количество живых коров.
   - `func _spawn_one() -> void` — выбрать точку на кольце `SPAWN_MIN..SPAWN_MAX` вокруг `_player.global_position` (`_rng.randf_range`, угол `_rng.randf() * TAU`), `y = _world.height_at(...) + 2`, пропустить если `height_at < 0`; иначе `spawn_cow_at(Vector3(x, y, z))`.
   - `_process(delta)`: раз в `RESPAWN_DELAY` — убрать мёртвых (`is_instance_valid` false / `is_alive()` false / дальше `KEEP_RADIUS` — `queue_free`) и добрать до `MAX_COWS` одной коровой за тик.
   - Не писать блоки в мир (только читать `height_at`).
8. `src/player/block_interaction.gd`:
   - `_try_break()`: получить `hit`; если `hit.collider` — это моб (в группе `&"mobs"`, либо метод `take_hit` есть), вызвать `collider.take_hit(1, _camera.global_position)` и `return` (блок не ломать). Иначе прежняя логика без изменений.
   - `_try_place()`: если `hit.collider` — моб, `return`.
9. `src/main.gd`: `const MobSpawnerScene := preload("res://src/world/mob_spawner.gd")`, после `drops.setup(player)` добавить `var mobs = MobSpawnerScene.new()`, `add_child(mobs)`, `mobs.setup(player, world)`. Порядок: player → drops → mobs.
10. `tests/smoke_items.gd`: обновить ожидания до 3 предметов (`all.size() == 3`, `ids()[2] == &"meat"`, `get_item(&"meat")` не null, `place_block_id == &""`). Не удалять существующие проверки stone/stick, не ослаблять `stack_size`-проверки.
11. Стиль: табы, `snake_case`, `:=` где тип очевиден, без `class_name` для скриптов, которые не готовы в кэш классов (см. D21), комментарии на английском.

## Acceptance checks (реальные команды из корня проекта)

| # | Команда | Ожидание |
|---|---|---|
| 1 | `.\Godot_v4.7.2-stable_win64_console.exe --headless --path . --script res://tests/probe_mob.gd` | `probe_mob: ALL CHECKS PASS`, exit 0, без `SCRIPT ERROR` |
| 2 | `... --script res://tests/smoke_items.gd` | 18+ PASS (3 предмета), `ALL CHECKS PASS`, exit 0 |
| 3 | `... --script res://tests/probe_drops.gd` | 26 PASS, `ALL CHECKS PASS`, exit 0 |
| 4 | `... --script res://tests/smoke_inventory.gd` | `ALL CHECKS PASS`, exit 0 |
| 5 | `... --headless --path . --quit-after 120` | exit 0, без `SCRIPT ERROR`/`ERROR`/`WARNING` (кроме pre-existing leak `smoke_inventory`) |

`tests/probe_mob.gd` (новый `extends SceneTree`, харнесс как `probe_drops`), минимум 20 проверок:
- `MobType`/`cow.tres`: `id == &"cow"`, `max_health == 10`, `drop_item == &"meat"`, `drop_min >= 1`, `drop_max >= drop_min`.
- Реестр: `ItemRegistry.get_item(&"meat") != null`, `ids().size() == 3`.
- `await` реального `main.tscn` (как в `probe_drops`): в группе `&"mobs"` ровно 1 спавнер; `spawner.count() >= 1`.
- Каждая корова в группе: `is_on_floor()` после пары кадров (или `global_position.y` в пределах `height_at(x,z)+1 .. height_at(x,z)+4`), `is_alive()`, дочерних `MeshInstance3D` >= 6 (скин), есть `CollisionShape3D`.
- Блуждание: запомнить позицию, `for i in range(90): await physics_frame`, позиция изменилась по горизонтали больше 0.2 м (или прошло >= 2 смены направления).
- Бегство: `cow.take_hit(1, cow.global_position + Vector3(2, 0, 0))` → `is_fleeing()` и через `for i in range(45): await physics_frame` смещение по X отрицательное (убегает от источника) либо модуль смещения > 0.2.
- Смерть и дроп: перенести корову к игроку (`global_position = player.global_position + Vector3(0.6, 0, 0)`), `inventory_before = Inventory.total_count(&"meat")`, `cow.take_hit(999, player.global_position)`, `await process_frame` x3 → либо `total_count(&"meat") > inventory_before`, либо в группе `item_drops` `count()` вырос. Затем `await process_frame` x2 и `total_count("meat") > before`.
- Спавн не меняет мир: для ближайшей коровы `x,z` запомнить `world.get_block(x, h, z)` и `world.get_block(x, h+1, z)` до/после `spawn_cow_at` рядом — равны (верх солидный, выше — воздух).
- Не спавнить корову внутри блока: `world.get_block(int(x), int(y), int(z)) == 0` для корня коровы (или `y-1` солидный).

## Stop conditions

- Если Godot печатает `SCRIPT ERROR` или `Parse Error` — не маскировать, а отчёт с точным текстом и файлом/строкой.
- Если одна и та же ошибка повторилась дважды — стоп, отчёт с блокером; не делать третий заход.
- Не трогать файлы вне списка; не коммитить, не пушить, не менять `project.godot`.
- Не ослаблять тесты: не удалять проверки, не подменять `exit 0` заглушкой.

## Report format

1. `Changed:` список реально созданных/изменённых путей.
2. `Checks:` каждая команда + `passed|failed` + короткое доказательство (строки PASS/FAIL, exit code); честно `not run`.
3. `Notes:` отклонения от брифа, находки, ограничения.
4. `Blocked:` если что-то не сделано — точная причина.
