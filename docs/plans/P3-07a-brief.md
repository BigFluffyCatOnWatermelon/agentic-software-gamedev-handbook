# Brief P3-07a — save schema: pure snapshot / validate / parse / stringify (P3-07 step A)

**Cycle:** P3-07 (weight 4; this is step A of 3 — A schema, B scene wiring, C restart proof).
**Owner:** `implementer`. **Model:** `strata/qwen3.8-flash-next-coder-iq1_m`.
**Language:** English code/comments/labels, tabs, existing style.

## Outcome

A pure, dependency-free save module that turns the live game state into the JSON
document from `docs/voxel-sandbox/05-data-model.md` ("Сохранение: схема дельты") and
back, with explicit validation and a clear error string instead of a silent crash.
No scene wiring and no file IO in this step.

## Allowed files (only these two)

1. `src/core/save_game.gd` — new.
2. `tests/probe_save.gd` — new.

Do **not** touch `src/main.gd`, `src/world/**`, `src/core/inventory.gd`, `project.godot`,
other tests or docs. No commit, no push.

## Contract for `src/core/save_game.gd`

Plain script (D21: **no `class_name`**), `extends RefCounted`, all functions `static`.
Tabs, typed parameters.

```gdscript
const FORMAT_VERSION := 1
const REQUIRED_KEYS := ["format_version", "seed", "player", "time_of_day", "inventory", "blocks"]
```

1. `static func snapshot(world_seed: int, features_seed: int, position: Vector3, yaw: float, pitch: float, time_of_day: float, inventory_rows: Array, edits: Dictionary) -> Dictionary`
   - Returns exactly:
     ```
     {
       "format_version": 1,
       "seed": <world_seed as int>,
       "features_seed": <features_seed as int>,
       "player": { "position": [x, y, z], "yaw": yaw, "pitch": pitch },
       "time_of_day": <float 0.0..1.0>,
       "inventory": [ { "slot": i, "item": "stone", "count": 3, "durability": 59 } ],
       "blocks": { "12,64,-3": "stone" }
     }
     ```
   - `inventory_rows` come from the caller as `Array[Dictionary]` with keys `slot`, `item`, `count`, `durability`; skip empty rows (`item == &""` or `count <= 0`); normalise `item` to `String`; omitting `durability` is allowed (write it only when `> 0`).
   - `edits` arrives as the world journal `{ Vector2i column: { Vector3i cell: int numeric } }`; convert to `{ "x,y,z": "<block id string>" }` using `BlockRegistry.get_by_numeric(numeric)` (look it up via `Engine.get_singleton`? **No** — see "no autoloads" below).
   - **Block ids must be strings**, never numeric ids (schema rule). To stay autoload-free, take a resolver:
     `snapshot(..., block_id_of: Callable)` where `block_id_of` maps `int -> StringName`, and `parse/validate` take `known_blocks: Array[StringName]` and `known_items: Array[StringName]`. The probe passes handlers built from `BlockRegistry`/`ItemRegistry`; the scene will pass the same later.
   - Sort `inventory` by `slot` and `blocks` keys lexicographically, so two runs of the same state produce byte-identical JSON.
2. `static func validate(data: Dictionary, known_blocks: Array[StringName] = [], known_items: Array[StringName] = []) -> String`
   - `""` means valid. Otherwise a short human message, no stack trace:
     - not a Dictionary / `format_version` missing or not int -> `"format_version missing"`
     - `format_version != 1` -> `"unsupported save version <n>"`
     - missing required key -> `"missing field <name>"`
     - wrong types (`seed` not int, `player` not Dictionary, `position` not 3 numbers, `time_of_day` not a number in `0..1`, `inventory` not Array, `blocks` not Dictionary) -> `"bad field <name>"`
     - inventory row without `slot`/`item`/`count`, `count < 1`, `slot` outside `0..35`, duplicate slot -> `"bad inventory row"`
     - `blocks` key not `"x,y,z"` of three integers, value not a String -> `"bad block entry <key>"`
     - non-empty `known_blocks`/`known_items`: unknown id -> `"unknown block <id>"` / `"unknown item <id>"`
   - `validate` must be callable without the registries (empty arrays skip the id check).
3. `static func parse(raw: String) -> Dictionary`
   - `{"ok": true, "error": "", "data": <Dictionary>}` or `{"ok": false, "error": "<message>", "data": {}}`.
   - Empty input -> `ok false`, `"empty save"`. Invalid JSON -> `ok false`, `"invalid json"`. A JSON array/scalar -> `ok false`, `"not an object"`. Otherwise run `validate` (without known ids) and return its message.
4. `static func stringify(data: Dictionary) -> String`
   - `JSON.stringify(data)`; **never** a numeric block id.

## Test `tests/probe_save.gd` (headless)

Same harness contract as `probe_mining.gd`: `extends SceneTree`, deferred `_run`,
`_check` counter, `ALL CHECKS PASS` / `N CHECK(S) FAILED`, `quit(0/1)`. Fetch autoloads
through `root.get_node("BlockRegistry")` / `root.get_node("ItemRegistry")` (autoloads are
not resolvable from a `--script` entry). Aim for ≥ 30 checks, including:

1. Round-trip: a snapshot of a known state (seed 777, features 777, position
   `(1.5, 70.0, -3.25)`, yaw 1.25, pitch -0.5, time 0.25, two inventory rows with a
   pickaxe at durability 59 and stone x12, two edits) -> `stringify` -> `parse` ->
   `validate` -> the parsed data equals the snapshot (compare `str()` of both) and the
   player/block/inventory values survive.
2. Determinism: the same state stringifies to the identical string twice; two
   dictionaries built in different key order produce the same sorted output.
3. Only string block ids: the JSON text contains `"stone"` and no occurrence of a bare
   numeric id in `blocks` (assert every `blocks` value is a String).
4. `format_version`: missing -> `"format_version missing"`; `2` ->
   `"unsupported save version 2"`.
5. Missing field: drop `seed` -> `"missing field seed"`.
6. Bad types: `inventory` as a Dictionary, `position` with 2 numbers, `time_of_day` 1.5,
   a `blocks` key `"12,64"` -> each returns a message starting with `"bad "`.
7. Inventory rows: `count` 0, a slot 36, a duplicate slot -> `"bad inventory row"`.
8. Unknown ids with `known_blocks` / `known_items` filled from the registries:
   `"unobtainium"` block -> `"unknown block unobtainium"`, item -> `"unknown item ..."`;
   the real ids (`stone`, `wood`, `dirt`, `grass`, `leaves`, `ore`, `stick`, `pickaxe`,
   `meat`) all pass.
9. `parse("")` -> `"empty save"`, `parse("{")` -> `"invalid json"`, `parse("[1]")` ->
   `"not an object"`, and a valid save parses with `ok == true` and empty `error`.
10. Edits: a `Vector2i`/`Vector3i` journal with two entries becomes two `"x,y,z"` keys;
    a journal glyph for an unknown numeric id is skipped (no numeric fallback).

## Checks (report each as passed/failed/blocked/not run with exit code and key line)

1. `--headless --script res://tests/probe_save.gd` — `ALL CHECKS PASS`, exit 0; report the PASS count.
2. `--headless --quit-after 120` — exit 0, no `SCRIPT ERROR` / `ERROR` (proves the new
   script does not break boot).
3. `--check-only --script res://src/core/save_game.gd` — expect exit 0 if the script has
   no autoload references; if it fails with `Identifier not found`, report it and rely on
   check 1 (documented D29 limitation).

One failed command may be retried once after a fix; the same command failing twice
unchanged means stop and report the exact error. Use `$LASTEXITCODE`.

## Report

Changed paths, one line per check with the real outcome, the PASS count, deviations from
the contract (with reasons), and any remaining risk. No status block, no commit.
