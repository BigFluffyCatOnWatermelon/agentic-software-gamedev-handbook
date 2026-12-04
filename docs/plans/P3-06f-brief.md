# Brief P3-06f — harden the mining gate (B-27 false-green exits, B-28 bar geometry)

**Cycle:** P3-06 follow-up (unscored; P3-06 is already accepted at 59/100).
**Owner:** `implementer`. **Model:** `strata/qwen3.8-flash-next-coder-iq1_m`.
**Language:** English comments/labels, tabs, existing style.

## Why

The P3-06 review left two gate defects:

- **B-27** — `tests/probe_mining_flow.gd` calls `_finish()` with `failures == 0` on
  the "missing node" path and on the `BLOCKED: only N verified cells` path, so a
  terrain/planting regression prints `ALL CHECKS PASS` and exits 0.
- **B-28** — nothing asserts that the HUD wear bar is actually *proportional*.
  `src/ui/hud.gd` sets `anchor_right = frac` / `offset_right = 4.0 - 8.0 * frac`,
  so the drawn width should be `frac * (slot_width - 8)`; only `durability_fraction`
  is tested today.

## Allowed files (only these two)

1. `tests/probe_mining_flow.gd`
2. `tests/probe_mining.gd`

Do **not** touch `src/**`, `project.godot`, other tests or docs. No commit, no push.
If a new assertion fails, report the failure with the numbers — do not edit `src/`
to make it pass.

## B-27 — no false green on the early-exit paths

In `tests/probe_mining_flow.gd`:

1. The missing-node branch (currently:
   `if worlds.is_empty() or drops.is_empty() or ... : _finish() / return`) must
   first record a failure, e.g.
   `_check(false, "the mounted scene carries every node the flow probe needs")
   then `_finish()` / `return`, so the probe prints `FAIL:` and exits 1.
2. The short-collection branch (`if cells.size() < 3: print("BLOCKED: ...")`) must
   first call `_check(false, "three verified stone cells are available")`, keep the
   `BLOCKED` print, then `_finish()` / `return`.
3. Add a deterministic way to prove the branch really fails: read
   `var force_block := OS.get_environment("KAKA_PROBE_FLOW_BLOCK") == "1"` and, when
   it is true, skip the planting loop entirely (`cells` stays empty). Print one line
   `FLOAT_BLOCK=<0|1>` so the run is self-describing. The normal run must be unchanged.

## B-28 — assert the bar geometry in `tests/probe_mining.gd`

In `_probe_hud()` (it already drives slot 8 through `Inventory.damage_tool`), add:

1. Grab the live bar control: `var bar: Control = hud._slot_bars[8]` and the slot
   width: `var slot_w: float = bar.get_parent().size.x`. Print
   `BAR slot=%f width=%f` (slot width, bar width) for each measured state.
2. With a **fresh** pickaxe in slot 8: `_check(not bar.visible, "a full pickaxe draws no wear bar")`.
3. After `damage_tool(8, 30)` (fraction 0.5): `hud._refresh()`, `await process_frame`,
   then `_check(absf(bar.size.x - 0.5 * (slot_w - 8.0)) <= 1.0, "a half-worn tool draws half the bar")`.
4. Then damage down to 15 left (fraction 0.75, e.g. `damage_tool(8, 15)`), refresh,
   await a frame, and check `absf(bar.size.x - 0.75 * (slot_w - 8.0)) <= 1.0`, plus
   `bar.size.x` for 0.75 is greater than for 0.5 (monotonic).
5. Keep every existing fraction/clear-on-exhaustion check and its order; the new
   checks go right after each state they measure. If `slot_w <= 8.0` or the measured
   `size.x` is 0, that is a real FAIL — report the numbers, do not weaken the check.

## Checks (report each as passed/failed/blocked/not run with exit code and key line)

From the project root with `.\Godot_v4.7.2-stable_win64_console.exe`:

1. `--headless --script res://tests/probe_mining.gd` — old 62 checks still PASS plus
   the new ones, `ALL CHECKS PASS`, exit 0; report the new PASS count and the `BAR`
   numbers.
2. Windowed (no `--headless`) `--script res://tests/probe_mining_flow.gd` — unchanged
   27 PASS / 1 designed SKIP, exit 0, `FLOAT_BLOCK=0`.
3. Windowed with the forced block, in PowerShell:
   `$env:KAKA_PROBE_FLOW_BLOCK='1'` -> run the same probe -> `FLOAT_BLOCK=1`,
   a `BLOCKED` line, at least one `FAIL:`, `CHECK(S) FAILED`, **exit 1**
   (then `Remove-Item Env:KAKA_PROBE_FLOW_BLOCK`).
4. `--headless --script res://tests/probe_break.gd` (5 PASS)
5. `--headless --script res://tests/smoke_held.gd` (10 PASS)
6. `--headless --script res://tests/smoke_items.gd` (23 PASS)
7. `--headless --script res://tests/probe_crafting.gd` (40 PASS)
8. `--headless --script res://tests/probe_drops.gd` (26 PASS)
9. `--headless --script res://tests/probe_mob.gd` (52 PASS)
10. `--headless --quit-after 120` (exit 0; no `SCRIPT ERROR` / `ERROR`)

One failed command may be retried once after a fix; the same command failing twice
unchanged means stop and report the exact error. Use `$LASTEXITCODE`.

## Report

Changed paths, one line per check with the real outcome and key numbers, the new
`probe_mining` PASS count, the measured `BAR slot/width` values for 0.5 and 0.75,
the forced-block run's exit code and FAIL line, deviations, remaining risk.
No status block, no commit.
