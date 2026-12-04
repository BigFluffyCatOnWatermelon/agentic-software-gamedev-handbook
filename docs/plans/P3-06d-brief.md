# Brief P3-06d — real hold-to-mine evidence, proportional wear bar, latched slot (P3-06 continuation)

**Cycle:** P3-06 (weight 3; still unaccepted — this continuation closes the review findings).
**Owner:** `implementer`. **Model:** `strata/qwen3.8-flash-next-coder-iq1_m`.
**Language:** English code/comments/labels, tabs, existing style.

## Why (review verdict on steps A–C)

Reviewer verdict: `accepted-with-minors`, no blockers. Three findings need fixing
before P3-06 can be accepted:

1. **major** — no test drives the real `BlockInteraction` hold loop; only the pure
   `MiningState` math is proven.
2. **minor** — the HUD wear bar has a fixed 3 px width; it only changes colour, so a
   nearly worn tool looks the same size as a fresh one.
3. **minor** — `_process` reads `Inventory.selected_item()` every frame, so switching
   hotbar slots mid-hold changes the speed and wears the newly selected slot.

Also apply the trivial nits listed in "Nits" below.

## Allowed files (only these)

1. `src/player/block_interaction.gd` — latch the mining slot; typed locals.
2. `src/ui/hud.gd` — proportional bar width only.
3. `src/data/item_type.gd` — `tool_tier` range only.
4. `tests/probe_mining_flow.gd` — new.
5. `tests/capture_mining.gd` — new.

Do **not** touch other files, `project.godot`, docs, other tests. No commit, no push.

## Important runtime fact

`--headless` clips `Input.mouse_mode` to `0`, and `_process` bails unless the mode is
`CAPTURED`. Therefore `tests/probe_mining_flow.gd` and `tests/capture_mining.gd` must be
run **without** `--headless` (windowed, like `tests/capture_held.gd`). Do not "fix" this by
removing the mouse-mode gate from `_process`.

## Contracts

### 1. Latched mining slot (`src/player/block_interaction.gd`)

- Add `var _mining_slot: int = -1`.
- `_begin_break()`: on a successful begin (after `_state.aim(cell)` / `_state.reset()`) set
  `_mining_slot = Inventory.selected_slot()`, then `_mining = true`.
- `_process(delta)`: replace the per-frame
  `var held: ItemType = ItemRegistry.get_item(Inventory.selected_item())` with
  `ItemRegistry.get_item(Inventory.item_at(_mining_slot))`. Do not re-read the selected slot.
- `_complete_break(cell, numeric)`: wear with `_mining_slot`
  (`if _mining_slot >= 0 and MiningRulesScript.wear_on_break(held) > 0:
  Inventory.damage_tool(_mining_slot, 1)`), where `held` is the item at `_mining_slot`.
- `_stop_mining()`: also reset `_mining_slot = -1`.
- Typed locals: `var _state := MiningStateScript.new()`, and in both
  `BlockRegistry.get_by_numeric(numeric)` sites use `var block: BlockType = ...`.

### 2. Proportional wear bar (`src/ui/hud.gd` only)

In `_refresh()`, when `frac > 0.0`, the bar's drawn width must be proportional to `frac`
(e.g. with `anchor_left = 0.0` recompute `anchor_right`/`offset_right` so a full tool draws
the full slot-wide bar, `0.5` draws about half, and a nearly worn tool draws a thin sliver),
keeping a 4 px left inset. Hidden when `frac == 0.0`. Do not change `durability_fraction`
(0 for a full tool and for an empty slot stays as briefed). Keep the colour shift.

### 3. `src/data/item_type.gd`

`@export_range(0, 4) var tool_tier: int = 0` (range only; keep the default).

### 4. `tests/probe_mining_flow.gd` (new, windowed run)

`extends SceneTree`, deferred `_run`, `_check` counter, same `ALL CHECKS PASS` /
`N CHECK(S) FAILED` print and `quit(0/1)` contract as `probe_mining.gd`. Instantiate
`res://main.tscn`, find the player's `BlockInteraction` node and the `ChunkWorld`
(group `voxel_world`), and use `BlockRegistry.get_by_id(&"stone").numeric_id`.

Plant a stone cell above the surface within the mounted 3x3 columns near the player
(`set_block` then read it back; if the read-back is not the stone id, try the next candidate
cell and print a FAIL naming the blocker). Point the camera at the cell centre from about
2.5 blocks above it, looking straight down, and assert `bi._ray()` really returns that cell
before the sequence. Then assert, with no `await` between begin/hold/completion calls (the
engine calls `_process` only between frames):

1. Direct completion: slot 0 = pickaxe, `bi._complete_break(cell, stone)` → `get_block == 0`,
   `durability_at(0) == 59`, the `item_drops` group node gained one child.
2. Hold: replant stone on a second cell, aim, `bi._begin_break()`, `bi._process(0.4)` →
   still stone and durability 59; `bi._process(0.4)` → air and durability 58;
   `bi._process(0.8)` → no further drop or wear change (exactly one break per hold).
3. Release resets: replant, `_begin_break()`, `_process(0.4)`, `bi._stop_mining()`,
   `_process(0.8)` → still stone, durability unchanged.
4. Latched slot: pickaxe in slot 0 (60), stone in slot 1; `Inventory.select(0)`,
   `_begin_break()`, `_process(0.4)`, `Inventory.select(1)`, `_process(0.4)` → block air,
   `durability_at(0) == 59`, `durability_at(1) == 0`, slot 1 still holds one stone.

If a ray-based step is genuinely non-deterministic in a windowed headless-less run, do not
delete the assertion: report the exact blocker and keep the deterministic checks that pass.

### 5. `tests/capture_mining.gd` (new, windowed run)

Like `tests/capture_held.gd`: instantiate `main.tscn`, seed hotbar slot 0 with a pickaxe,
`damage_tool(0, 30)`, `Inventory.select(0)`, call the HUD `_refresh()`, wait two frames,
save `get_viewport().get_texture().get_image()` to `res://tests/shot_mining.png`, then print
`MINING_SHOT=<width>x<height> FRACTION=<durability_fraction(0)>` and `quit(0/1)`.
The fraction must be `0.5` (30 of 60 worn).

## Checks (report each as passed/failed/blocked/not run with exit code and the key line)

From the project root with `.\\Godot_v4.7.2-stable_win64_console.exe`:

1. `--check-only --script res://src/player/block_interaction.gd`
2. `--check-only --script res://src/ui/hud.gd`
3. `--script res://tests/probe_mining_flow.gd` (**without** `--headless`; windowed)
4. `--headless --script res://tests/probe_mining.gd` (62 PASS, unchanged)
5. `--headless --script res://tests/probe_break.gd` (5 PASS)
6. `--headless --script res://tests/smoke_held.gd` (10 PASS)
7. `--headless --script res://tests/smoke_items.gd` (23 PASS)
8. `--headless --script res://tests/probe_crafting.gd` (40 PASS)
9. `--headless --script res://tests/probe_drops.gd` (26 PASS)
10. `--headless --script res://tests/probe_mob.gd` (52 PASS)
11. `--script res://tests/capture_mining.gd` (**without** `--headless`; saves `shot_mining.png`)
12. `--headless --quit-after 120` (exit 0; no `SCRIPT ERROR` / `ERROR`)

Stop after two failures of the same command and report the exact error; never retry it a third
time. Use `$LASTEXITCODE` (windowed runs do not have `--headless`'s exit-code quirk, but check
the printed `MINING_SHOT=` / `ALL CHECKS PASS` lines too).

## Nits (only in the allowed files)

- Keep `Inventory.selected_durability()` — the previous brief required it.
- Do not change tool-destruction UX, drop yields, `add_item` merge behaviour, or the "full tool
  shows no bar" rule; those are follow-ups.

## Report

Changed paths, one line per check with the real outcome and key numbers, the final
`probe_mining_flow` PASS count, the `shot_mining.png` size and `FRACTION`, deviations from the
brief, and any remaining risk. No status block, no commit.
