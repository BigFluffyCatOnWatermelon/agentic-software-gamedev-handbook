# 05 — Data Model

Данные игры — `Resource`-файлы. Логика читает их через реестр и не содержит таблиц блоков/рецептов в коде.

## BlockType

`src/data/block_type.gd`

```gdscript
class_name BlockType
extends Resource

@export var id: StringName = &""                 # стабильный ключ, напр. &"stone"
@export_range(0, 255) var numeric_id: int = 0    # хранение в чанке
@export var display_name: String = ""
@export var solid: bool = true                   # участвует в коллизии
@export var opaque: bool = true                  # скрывает соседние грани
@export var hardness: float = 1.0                # время добычи (Фаза 3)
@export var atlas_tiles: Dictionary = {}         # &"top"|&"side"|&"bottom" -> Vector2i
@export var drops: Array[StringName] = []        # id предметов/блоков (Фаза 3)
```

Правила:

- `id` уникален, в нижнем регистре, `snake_case`.
- `numeric_id = 0` зарезервирован под воздух.
- `atlas_tiles` содержит минимум `&"side"`; `top`/`bottom` опциональны (иначе `side`).
- `opaque = false` для листвы/стекла; в Фазе 1 такие блоки либо не используются, либо рендерятся с `alpha_scissor`.
- `hardness` не влияет на Фазу 1 (ломание мгновенное), используется в Фазе 3.

## Стартовый набор (Фаза 1)

| id | numeric_id | solid | opaque | примечание |
|---|---:|---|---|---|
| `air` | 0 | false | false | пустота, не рисуется |
| `grass` | 1 | true | true | top=трава, side=трава-бок, bottom=земля |
| `dirt` | 2 | true | true | один тайл |
| `stone` | 3 | true | true | один тайл |
| `wood` | 4 | true | true | top/bottom=срез, side=кора |
| `leaves` | 5 | true | false | alpha_scissor, позже |

## BlockRegistry

`src/core/block_registry.gd` (autoload `BlockRegistry`).

Контракт:

```gdscript
func get_by_id(id: StringName) -> BlockType
func get_by_numeric(numeric_id: int) -> BlockType
func get_solid_numeric_ids() -> PackedInt32Array
```

Поведение:

- При старте сканирует `res://src/data/blocks/*.tres`, загружает `BlockType`.
- Валидирует: уникальность `id`, уникальность и диапазон `numeric_id`, наличие `air = 0`.
- При ошибке — `push_error` с именем файла и конфликтующим полем и остановка инициализации (не «тихо выбрать первый»).
- Не хранит состояние мира. Только справочник.

Расширение: добавить `.tres` в папку — реестр подхватит. Мешер и игрок не меняются.

## Атлас

`src/world/texture_atlas.gd`

- Сетка `16 × 16` тайлов, тайл `16 × 16 px` (атлас 256×256). Константы вынесены, увеличение — без смены кода.
- `Vector2i(col, row)` → UV-прямоугольник с отступом `0.5 px` внутрь тайла против bleeding.
- Материал: `texture_filter = nearest`, без mipmaps на старте.
- Тайлы рисуются процедурно или простым пиксель-артом; лицензия — только собственная/CC0.

## ItemType (Фаза 3)

```gdscript
class_name ItemType
extends Resource

@export var id: StringName = &""
@export var display_name: String = ""
@export var icon: Texture2D
@export_range(1, 64) var stack_size: int = 64
@export var place_block_id: StringName = &""     # если предмет ставит блок
@export var tool_kind: StringName = &""          # &"pickaxe"|&"axe"|&"shovel"|&""
@export var tool_tier: int = 0
@export var max_durability: int = 0
```

## Recipe (Фаза 3)

```gdscript
class_name Recipe
extends Resource

@export var station: StringName = &"hand"        # &"hand"|&"workbench"|&"furnace"
@export var pattern: Array[StringName] = []      # 9 слотов, &"" = пусто
@export var output_item_id: StringName = &""
@export_range(1, 64) var output_count: int = 1
@export var cook_time: float = 0.0               # для печи
```

Рецепты не хардкодятся в `crafting.gd`: система ищет совпадение по данным и возвращает `null`, если рецепта нет.

## Сохранение: схема дельты (Фаза 3)

```json
{
  "format_version": 1,
  "seed": 123456,
  "player": { "position": [0.0, 70.0, 0.0], "yaw": 0.0, "pitch": 0.0 },
  "time_of_day": 0.25,
  "inventory": [ { "slot": 0, "item": "stone", "count": 12 } ],
  "blocks": { "12,64,-3": "stone", "12,65,-3": "wood" }
}
```

- Ключ — мировые координаты `x,y,z`; значение — строковый `id` блока.
- Восстановление: сгенерировать мир по seed → применить дельту.
- `format_version` обязателен; неизвестная версия → понятная ошибка загрузки, мир не перезаписывается.
- Числовые ID в сейв не пишутся — только строковые.

## Правила эволюции данных

1. Никогда не менять `id` существующего блока/предмета — только добавлять новый и (при необходимости) мигрировать сейвы.
2. `numeric_id` можно менять только вместе с миграцией; в Фазе 1 он не попадает в сейвы.
3. Удаление ресурса блока допускается только если он не используется в рецептах/сейвах и это зафиксировано в `docs/DECISIONS.md`.
4. Все новые поля `Resource` имеют безопасное значение по умолчанию, чтобы старые `.tres` продолжали загружаться.
