# Brief P3-06b — per-slot durability + pickaxe item and recipe (step B of 3)

**Cycle:** P3-06 (scored, weight 3; step B = durability storage + tool content). **Owner:** `implementer`.
**Cycle id for the report:** `c-p3-06b`.
**Language:** English for code/comments/labels; keep the existing file style (tabs, typed GDScript, no `class_name` on new scripts — D21).
**Model:** `strata/qwen3.8-flash-next-coder-iq1_m` (provider `strata`). Do not change models.

## Goal (one observable result)

`Inventory` stores a durability value per slot; a new `pickaxe` item (tier 1, 60 uses) can be crafted from 3 stone + 2 stick through the existing data-driven crafting panel, and `ItemRegistry` exposes it without breaking any probe. No hold-to-mine and no HUD bar yet (step C).

## Current state (verified by the orchestrator)

- `src/core/inventory.gd` (autoload `Inventory`): `_slots: Array[Dictionary]` with `{"item", "count"}`, 36 slots, `set_slot`/`add_item`/`remove_item`/`total_count`, `changed` signal. No durability.
- `src/data/item_type.gd` already has `tool_kind`, `tool_tier`, `max_durability` (do not edit it).
- `src/core/item_registry.gd` preloads `res://src/data/items/{stone,stick,meat}.tres` and exposes `get_all()`, `get_item(id)`, `has_item(id)`, `ids()`.
- `src/core/recipe_registry.gd` preloads `res://src/data/recipes/stick_from_stone.tres`.
- `src/data/recipe.gd` is unchanged and works.
- `tests/smoke_items.gd` lines ~26-33 assert `3` items and the id order `[stone, stick, meat]`.
- `tests/probe_mob.gd` line ~46 asserts `ItemRegistry.ids().size() == 3`.
- `src/core/mining_rules.gd` exists from step A (`speed_for`, `break_seconds`, `wear_on_break`).

## Allowed files (only these)

1. `src/core/inventory.gd`
2. `src/data/items/pickaxe.tres` — new
3. `src/data/recipes/pickaxe.tres` — new
4. `src/core/item_registry.gd`
5. `src/core/recipe_registry.gd`
6. `tests/smoke_items.gd`
7. `tests/probe_mob.gd`
8. `tests/probe_mining.gd`

Do **not** touch `src/player/block_interaction.gd`, `src/ui/hud.gd`, `src/data/block_type.gd`, block `.tres`, `src/core/mining_rules.gd`, `project.godot`, other tests, or docs. No commit, no push.

## Contracts

### `src/core/inventory.gd`

- Add `var _durability: Array[int] = []` next to `_slots`; in `_init` append `0` for each of the 36 slots.
- `func durability_at(slot: int) -> int` — `0` for an invalid/empty slot, else the stored value.
- `func damage_tool(slot: int, amount: int) -> int` — do nothing and return `0` when `amount <= 0`, the slot is empty, or `durability_at(slot) <= 0` (never damages or clears a stackable non-tool such as stone). Otherwise `left = maxi(durability_at(slot) - amount, 0)`; when `left == 0` clear the slot (`set_slot(slot, &"", 0)`), else store `left`. Return `left`.
- Seeding: when a slot receives a stack of an item with `max_durability > 0` and the slot's stored durability is `0`, set it to that item's `max_durability` (use `ItemRegistry.get_item(id)`; guard `null`). This must happen in both `set_slot` and the empty-slot branch of `add_item`, and in the merge branch keep the current durability. Clearing a slot (`&""`/`0`) resets durability to `0`.
- Keep `changed.emit()` semantics exactly as now (one emit per public mutation).

### `src/data/items/pickaxe.tres`

```gdscript
[gd_resource type="Resource" format=3]

[ext_resource type="Script" path="res://src/data/item_type.gd" id="1_it"]

[resource]
script = ExtResource("1_it")
id = &"pickaxe"
display_name = "Pickaxe"
stack_size = 1
tool_kind = &"pickaxe"
tool_tier = 1
max_durability = 60
```

### `src/data/recipes/pickaxe.tres`

```gdscript
[gd_resource type="Resource" format=3]

[ext_resource type="Script" path="res://src/data/recipe.gd" id="1_r"]

[resource]
script = ExtResource("1_r")
station = &"hand"
pattern = Array[StringName]([&"stone", &"stone", &"stone", &"", &"stick", &"", &"", &"stick", &""])
output_item_id = &"pickaxe"
output_count = 1
cook_time = 0.0
```

### Registries

- `item_registry.gd`: add `preload("res://src/data/items/pickaxe.tres")` as the last entry of `ITEM_SCENES` so `ids()` order becomes `[stone, stick, meat, pickaxe]`.
- `recipe_registry.gd`: add `preload("res://src/data/recipes/pickaxe.tres")` to `RECIPES`.

### Test updates

- `tests/smoke_items.gd`: change `3` to `4` for the loaded count and the id order to `[&"stone", &"stick", &"meat", &"pickaxe"]` with the labels updated; keep the total PASS count at the same value it prints today (do not add new assertions here).
- `tests/probe_mob.gd` line ~46: `== 4` with the label updated.

### `tests/probe_mining.gd` — extend

Keep all step-A assertions. Add:

1. `Inventory.durability_at(slot)` is `0` for an empty slot.
2. `Inventory.add_item(&"pickaxe", 1, 1)` into an empty slot seeds `60`; `damage_tool(slot, 25) == 35`; a second `damage_tool(slot, 100) == 0` and the slot is empty.
3. `Inventory.add_item(&"stone", 3)` seeds `0` and `damage_tool(slot, 1) == 0` (stone is never damaged and stays in the slot).
4. `MiningRules.wear_on_break(ItemRegistry.get_item(&"pickaxe")) == 1`.

Use a slot index that the probe clears first (`Inventory.clear(0)` or a high index), so the probe never leaves a stray stack in the hotbar for later assertions.

## Checks (report each as passed/failed/blocked/not run with exit code and key line)

From the project root with `.\Godot_v4.7.2-stable_win64_console.exe`:

1. `--headless --path . --check-only --script res://src/core/inventory.gd`
2. `--headless --path . --script res://tests/probe_mining.gd`
3. `--headless --path . --script res://tests/smoke_items.gd` (same PASS count as before your edits)
4. `--headless --path . --script res://tests/probe_mob.gd` (52 PASS)
5. `--headless --path . --script res://tests/probe_crafting.gd` (40 PASS; the crafting engine must still match `stick_from_stone`)
6. `--headless --path . --quit-after 120` (exit 0; no `SCRIPT ERROR` / `ERROR`)

Stop after two failures of the same command and report the blocker. Report changed paths, per-check lines, deviations, and what remains for step C (hold-to-mine, HUD bar).
