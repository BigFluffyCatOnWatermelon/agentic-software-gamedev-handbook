# Brief P3-06a — block mining data + pure speed rules (step A of 3)

**Cycle:** P3-06 (scored, weight 3; step A = data + pure math). **Owner:** `implementer`.
**Cycle id for the report:** `c-p3-06a`.
**Cycle start (UTC):** 2026-12-04 02:59 (step A launched; steps B/C follow in the same numbered cycle P3-06).
**Language:** code, comments, identifiers, test labels and printed strings in English; keep the existing file style (tabs, typed GDScript, no `class_name` on new scripts — D21).
**Model:** `strata/qwen3.8-flash-next-coder-iq1_m` (provider `strata`, `http://127.0.0.1:8080/v1`). Do not change models.

## Goal (one observable result)

A headless probe run proves the mining math from data alone: each solid block declares `hardness` and the tool kind that speeds it up, and a pure static function turns `(held item, block)` into a speed multiplier and seconds-to-break. No UI, no input and no durability yet (steps B and C).

## Current state (verified by the orchestrator)

- `src/data/block_type.gd` currently exports `id`, `numeric_id`, `display_name`, `color`, `is_solid` only.
- `src/data/blocks/*.tres` (grass, dirt, stone, wood, leaves, ore) set only those fields.
- `src/data/item_type.gd` already has `tool_kind: StringName`, `tool_tier: int`, `max_durability: int` (do not edit it).
- `src/core/` has `crafting.gd` as the precedent for a pure static engine: plain `extends RefCounted`-style script with `static func`s, no scene, no autoload.
- `tests/probe_crafting.gd` is the precedent probe: `extends SceneTree`, `_initialize()` calls `_run.call_deferred()`, `_check(condition, label)` counts failures, prints `probe_crafting: ALL CHECKS PASS` (exit 0) or `N CHECK(S) FAILED` (exit 1).

## Allowed files (only these)

1. `src/data/block_type.gd` — add two exports.
2. `src/data/blocks/grass.tres`, `dirt.tres`, `stone.tres`, `wood.tres`, `leaves.tres`, `ore.tres` — add two properties each.
3. `src/core/mining_rules.gd` — new file.
4. `tests/probe_mining.gd` — new file.

Do **not** touch `src/core/inventory.gd`, `src/player/block_interaction.gd`, `src/ui/hud.gd`, `src/data/item_type.gd`, `src/core/item_registry.gd`, any item/recipe `.tres`, `project.godot`, other tests, or docs.

## Contracts

### `src/data/block_type.gd`

Append after `is_solid` (keep the existing fields and order):

```gdscript
@export_range(0.0, 50.0, 0.05) var hardness: float = 1.0
@export var tool_kind: StringName = &""
```

### Block resources

| file | hardness | tool_kind |
|---|---|---|
| `grass.tres` | `0.6` | `&"shovel"` |
| `dirt.tres` | `0.5` | `&"shovel"` |
| `stone.tres` | `1.5` | `&"pickaxe"` |
| `wood.tres` | `1.2` | `&"axe"` |
| `leaves.tres` | `0.2` | `&"axe"` |
| `ore.tres` | `3.0` | `&"pickaxe"` |

Write them as normal `.tres` properties after `is_solid = true`, e.g. `hardness = 1.5` and `tool_kind = &"pickaxe"`. Do not reorder or rewrite unrelated lines.

### `src/core/mining_rules.gd` (new, no `class_name`, no autoload)

```gdscript
extends RefCounted

const MIN_SECONDS := 0.05

static func speed_for(item: ItemType, block: BlockType) -> float:
	# bare hand, a non-tool item, or a tool kind that does not match: 1.0
	# a matching tool: 1.0 + tool_tier (tier 1 => 2.0, tier 2 => 3.0)

static func break_seconds(item: ItemType, block: BlockType) -> float:
	# maxf(hardness clamped to >= MIN_SECONDS, MIN_SECONDS) / speed_for(...)
	# a 0.0 or negative hardness must never divide by zero or return 0

static func wear_on_break(item: ItemType) -> int:
	# 1 only for a real tool: tool_kind != &"" and max_durability > 0; else 0
```

Exact rules:

- `speed_for`: `1.0` when `item == null`, when `item.tool_kind == &""`, or when `block != null and block.tool_kind != &"" and item.tool_kind != block.tool_kind`; otherwise `1.0 + float(item.tool_tier)`. A `null` block counts as no requirement (`&""`) but still returns the tier speed for a real tool.
- `break_seconds`: `var h := MIN_SECONDS` when `block == null`, else `maxf(block.hardness, MIN_SECONDS)`; return `h / maxf(speed_for(item, block), 0.01)`.
- `wear_on_break`: `1` when `item != null and item.tool_kind != &"" and item.max_durability > 0`, else `0`.

### `tests/probe_mining.gd` (new)

Follow the `probe_crafting.gd` shape. Load `res://src/data/blocks/stone.tres`, `wood.tres` and build a `BlockType.new()` for edge cases; build `ItemType.new()` for synthetic tools (set `tool_kind`, `tool_tier`, `max_durability`). Assert at least:

1. `ItemRegistry.get_all().size() == 3` (registry untouched).
2. `ItemRegistry.get_item(&"stone").tool_kind == &""`, and `MiningRules.speed_for(stone_item, stone_block) == 1.0`.
3. A synthetic `&"pickaxe"` tier 1 tool: `speed_for == 2.0` against `stone`; tier 2: `3.0`.
4. The pickaxe against `wood` (`tool_kind &"axe"`) returns `1.0`.
5. `break_seconds(bare_hand_stone_item, stone_block)` ≈ `1.5` and `break_seconds(pickaxe_t1, stone_block)` ≈ `0.75` (compare with an epsilon such as `0.0001`).
6. A block with `hardness == 0.0` gives `break_seconds > 0.0` and `<= MIN_SECONDS`; a negative hardness also gives `> 0.0`.
7. `wear_on_break` is `1` for the pickaxe, `0` for the plain `stone` item, and `0` for a tool with `max_durability == 0`.
8. Loaded `stone.tres` reports `hardness == 1.5` and `tool_kind == &"pickaxe"`.

Print `probe_mining: ALL CHECKS PASS` on success and quit 0; otherwise `probe_mining: %d CHECK(S) FAILED` and quit 1.

## Checks (run all, report each result)

Use the engine binary in the project root (`Godot_v4.7.2-stable_win64_console.exe`) from the project root:

1. `--headless --path . --check-only --script res://src/core/mining_rules.gd` — exit 0, no parse error.
2. `--headless --path . --script res://tests/probe_mining.gd` — `ALL CHECKS PASS`, exit 0.
3. `--headless --path . --script res://tests/probe_break.gd` — unchanged `ALL CHECKS PASS` (5), exit 0.
4. `--headless --path . --script res://tests/smoke_items.gd` — unchanged `23` PASS, exit 0 (23 since it prints a PASS count line; keep it stable).
5. `--headless --path . --quit-after 120` — exit 0 and no `SCRIPT ERROR` / `ERROR` lines in the output.

Report `passed` / `failed` / `blocked` / `not run` for every check with the real exit code and the key output line. If the same command fails twice, stop and report the exact blocker; never retry it a third time.

## Report format

Short: changed paths, one line per check with its real outcome, any deviation from this brief, and what remains for steps B/C (durability, pickaxe item/recipe, hold-to-mine, HUD bar). No commit, no push, no doc edits.
