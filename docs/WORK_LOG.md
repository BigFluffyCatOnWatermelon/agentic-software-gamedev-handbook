## 2026-12-04 - Cycle c-p3-06f: harden the mining gate — B-27 false-green exits, B-28 bar geometry (accepted, unscored)

- **Change:** `tests/probe_mining_flow.gd` — the missing-node and `BLOCKED: only N verified cells` paths now record `_check(false, ...)` before `_finish()`, so they print `FAIL:` and exit 1; a `KAKA_PROBE_FLOW_BLOCK=1` knob (`OS.get_environment`) skips the planting loop so that branch can be proven, and each run prints `FLOAT_BLOCK=<0|1>`. `tests/probe_mining.gd` — `_probe_hud()` now holds `hud._slot_bars[8]` and asserts the real bar geometry: hidden at fraction 0, width ≈ `0.5 * (slot - 8)` at 0.5, ≈ `0.75 * (slot - 8)` at 0.75, and monotonic growth, printing `BAR slot=<w> width=<w>`. Brief `docs/plans/P3-06f-brief.md`.
- **Checks (real, re-run by the orchestrator at close):** `probe_mining` 67 PASS exit 0 (`BAR slot=48 width=20` at 0.5, `width=30` at 0.75, both exactly `frac * (48 - 8)`); windowed `probe_mining_flow` 27 PASS / 1 designed SKIP, `FLOAT_BLOCK=0`, exit 0; windowed with `KAKA_PROBE_FLOW_BLOCK=1` — `FLOAT_BLOCK=1`, `FAIL: three verified stone cells are available`, `BLOCKED: only 0 verified cells`, exit 1 (the negative run is the proof); `probe_break` 5, `smoke_held` 10, `smoke_items` 23, `probe_crafting` 40, `probe_drops` 26, `probe_mob` 52, boot `--quit-after 120` exit 0 with 0 `SCRIPT ERROR`/`ERROR`.
- **Review:** independent `reviewer` on the delta — **accepted-with-minors**. It confirmed statically that every `_finish()` path is now preceded by a recorded failure (no false green remains), that `KAKA_PROBE_FLOW_BLOCK` is read in one file only and cannot fake a pass, and that the bar assertion is real (parent `Panel` of 48 px, expectation matches `hud.gd:233-234`, a full-width regression would fail). Minors: `FLOAT_BLOCK=` is printed after the node guard, so a missing-node run has no such line; `probe_mining` now has two near-duplicate "no wear bar" checks; the `%f` prints six decimals. The orchestrator re-ran every gate itself; the implementer's own report under-counted `smoke_items` (20 reported, 23 measured) and `probe_mob` (49/52) — trust only measured runs.
- **Deviation:** the brief's recipe for fraction 0.75 (`damage_tool(8, 15)` from 30 left) is wrong because `durability_fraction` is remaining/max (15/60 = 0.25); the implementer used a fresh pickaxe with one 15-use bite (45/60) instead and did not touch `src/`.
- **Time:** `not recorded` (no start stamp for this follow-up); no estimate.

## 2026-12-04 - Cycle c-p3-06: tools — hardness, tier, hold-to-mine, durability, wear bar (accepted, scored, W3, D58)

- **Change:** `src/data/block_type.gd` gains `hardness` + `tool_kind` (set in the six block `.tres`); `src/data/item_type.gd` gains `tool_kind`, `tool_tier` (`@export_range(0, 4)`) and `max_durability`; new `src/core/mining_rules.gd` (pure statics: `break_seconds` = `max(hardness, 0.05) / (1 + tier)`, `wear_on_break` for the matching kind, `tool_kind` gate) and `src/core/mining_state.gd` (aim cell + accumulated seconds, `tick`, `reset`); `src/core/inventory.gd` keeps per-slot `_durability` (`durability_at`, `damage_tool`, `_seed_durability`, reset on `set_slot`); `src/data/items/pickaxe.tres` (60 steps, tier 1) and `src/data/recipes/pickaxe.tres` (3 stone + 2 stick), registry preloads it last; `src/player/block_interaction.gd` replaces the instant `_try_break` with `_begin_break` / `_process(delta)` / `_complete_break` / `_stop_mining`, latches `_mining_slot` at the start of a hold and wears that slot; `src/ui/hud.gd` draws a proportional wear bar under each slot. New `tests/probe_mining.gd` (62 checks) and windowed `tests/probe_mining_flow.gd` + `tests/capture_mining.gd`. Briefs `docs/plans/P3-06a..e-brief.md`.
- **Checks (real, re-run by the orchestrator at close):** windowed `probe_mining_flow` 27 PASS / 0 FAIL / 1 designed SKIP, `ALL CHECKS PASS`, exit 0; windowed `capture_mining` exit 0, `MINING_SHOT=1280x720 FRACTION=0.5 ERR=0`, `tests/shot_mining.png` 434735 bytes; headless `probe_mining` 62, `probe_break` 5, `smoke_held` 10, `smoke_items` 23, `probe_crafting` 40, `probe_drops` 26, `probe_mob` 52 — all exit 0; boot `--quit-after 120` exit 0 with no `SCRIPT ERROR`/`ERROR`.
- **Review:** accepted with minors (independent `reviewer`, two rounds). The three earlier findings are closed: the real hold loop is now driven end to end, the bar width is proportional, and the slot is latched. Minors: `probe_mining_flow` exits 0 with `ALL CHECKS PASS` on its `BLOCKED` and missing-node paths (B-27); the camera-cell guard tests `y+3` while the ray traverses `y+2`/`y+1` (dead defense, the ray read-back is the real guard); no assertion pins the bar's pixel/geometry width (B-28).
- **Visible increment:** hold LMB on stone with a pickaxe — the block takes ~0.75 s instead of an instant hit, one durability is lost per break, and a shrinking bar sits under the slot. The local vision model (same weights, HTTP `image_url` with base64) described `tests/shot_mining.png` as a voxel scene with the hotbar at the bottom centre, slot 0 highlighted and labelled Pickaxe; it read the slot's dark bottom border as the strip, so the half-width bar is confirmed by `FRACTION=0.5` and the anchor arithmetic, not by eye.
- **Time:** start `2026-12-04T02:59Z` -> close `2026-12-04T06:19Z`; span 200 min (includes steps A-C plus two repair continuations and two review rounds).

## 2026-12-04 - Cycle c-p3-05: data-driven crafting grid and recipes (accepted, scored, W4, D57)

- **Change:** `src/data/recipe.gd` (new `Recipe` resource: `id`, `station`, `pattern`, `output_item_id`, `output_count`, `cook_time`) plus `src/data/recipes/stick_from_stone.tres` (2 stone -> 1 stick). `src/core/recipe_registry.gd` (new) loads the `.tres` files, exposes `all()`, `match(grid)` (station gate per D57), `find(grid, station)`, `requirements(grid)`, `can_craft(grid, inventory)` and `craft(grid, inventory)`; `src/core/crafting.gd` is the pure matching/consumption engine (no hardcoded recipe). `src/ui/crafting_panel.gd` (new) draws the 3x3 grid + result, left click cycles the item in a cell, right click clears it, `_prev_mouse_mode` is saved/restored on open/close. `src/ui/hud.gd` gains the panel preload, `_crafting`, `_build_crafting()` and `toggle_crafting` in `_unhandled_input`; `src/core/input_actions.gd` adds `_add_key(&"toggle_crafting", KEY_E)`. New `tests/probe_crafting.gd`.
- **Checks (real, re-run by the orchestrator at close):** `probe_crafting` 40 PASS, `ALL CHECKS PASS`, exit 0; `smoke_inventory` 14 PASS, exit 0 (pre-existing `ERROR: 1 resources still in use at exit` allowed); `smoke_items` 23 PASS, exit 0; boot `--quit-after 120` exit 0 with no `SCRIPT ERROR`/`ERROR`/`WARNING` lines.
- **Review:** accepted with minors (independent `reviewer`); minors: the probe would crash with an error, not a clean FAIL, if `panel._prev_mouse_mode` ever regressed (`has()` guard needed); ESC while the crafting panel is open leaves a stale mouse mode (scenario outside the brief). Nits: the result button stays active on a grid match with no items and a click silently does nothing; headless `Input.get_mouse_mode()` is always 0, so CAPTURED is asserted as a round-trip of the stored value.
- **Visible increment:** press E -> a 3x3 crafting grid opens; put 2 stone in a row -> a stick appears in the result; click it -> the stones are consumed and a stick lands in the hotbar. Automated proof: `probe_crafting`.
- **Time:** start `not recorded` (no start stamp for this cycle) -> close `2026-12-04T02:44Z`; span `not recorded`, not estimated.

## 2026-12-03 — Cycle c-p3-04: mining drops fall into the broken cell and are picked up (accepted, scored, W2, D55)

- **Change:** `src/core/item_drops.gd` (new) is the pure pool: `spawn/step/collect/clear`, `MAX_DROPS 256`, `PICKUP_RADIUS 1.25`, `PICKUP_HEIGHT 1.5`, `FALL_SPEED 8.0`, `REST_HEIGHT 0.35`; the optional `"node"` field is view-only. `src/world/item_drop_manager.gd` (new) mirrors every entry as a 0.3 `BoxMesh` coloured from `BlockRegistry.get_by_numeric(numeric).color`, syncs it in `_process`, frees the view on pickup and feeds `Inventory.add_item`. `src/player/block_interaction.gd` `_try_break` now calls `drops.spawn_drop(item.id, 1, numeric, Vector3(cell) + Vector3(0.5, 0, 0.5), float(cell.y))` through the `item_drops` group and keeps the direct `Inventory.add_item` only as the group-missing fallback. `src/main.gd` creates the manager after the player and calls `setup(player)`. New `tests/probe_drops.gd`. D55, brief `docs/plans/P3-04-brief.md`.
- **Checks (real, re-run by the orchestrator at close):** `probe_drops` 26 PASS, `ALL CHECKS PASS`, exit 0; `probe_break` 5 PASS, exit 0; `smoke_inventory` 14 PASS, exit 0 (pre-existing `ERROR: 1 resources still in use at exit` allowed); `smoke_items` 18 PASS, exit 0; boot `--quit-after 120` exit 0 with no `SCRIPT ERROR`/`ERROR`/`WARNING` lines. Bad input, the pool bound, the floor clamp, `collect` order/tolerances and the far-drop non-pickup are asserted in the probe; the integration section proves +N only through the manager's `_process`.
- **Review:** accepted (independent `reviewer`); minor: the integration section never calls `_try_break`, so break → `spawn_drop` is proven only transitively (boot + group count); nits: `count` parameter shadows `count()`, a future `clear()` through the manager would leak view nodes. No blocking finding.
- **Visible increment:** break stone → a stone-coloured cube drops into the hole, rests and is picked up on walk-over (count in the hotbar rises). Automated proof: `probe_drops`.
- **Time:** start `not recorded` (no start stamp for this cycle) → close `2026-12-03T18:30Z`; span `not recorded`, not estimated.

## 2026-12-03 — Cycle c-b26: status refresh after every agent call, history keeps only "Сейчас" (accepted, unscored)

- **Change:** `log/append_cycle.js` gains `--status-only`: it reads `window.PENDING_STATUS` (`{current, previous, next}`, 10–300 chars, no `<`, no newlines), rewrites only the three `status` strings and appends `{at, current}` to `report-data.js` `statusHistory`; `log/index.html` gained the status block, then the history dialog. `AGENTS.md` (Reporting), runbook §5, `log/OPENCODE_REPORT_INSTRUCTIONS.md`, `log/CYCLE_TEMPLATE.md` and D53/D54 describe the refresh and the "Сейчас"-only history. Bug **E-13** found and fixed: `clearPendingStatus` replaced only the `window.PENDING_STATUS = {` line, leaving the object body and the `};` behind, so `pending-cycle.js` became a syntax error; it now finds the matching `}` and the trailing `;` (escape: to the end of the line). Recorded as D54 and E-13 in `docs/DEV_ERRORS.md`.
- **Checks (real):** sandbox copy at `C:\Windows\Temp\enc_probe\statustest2` — `--status-only --check-only` exit 0 (nothing written); real `--status-only` exit 0; `statusHistory` gained exactly one `{at, current}` entry; `PENDING_STATUS` became fully null (file back to 4 lines) and `PENDING_PREVIEW` untouched. `pending-cycle.js` and `report-data.js` both parse (exit 0); report harness `ALL CHECKS PASS` (`phases=8 cycles=15`, `45/100`, `projectTotal=189`, `status=yes mojibake=0`).
- **Review:** accepted (orchestrator-run tooling work; the E-13 defect was found on the real file, not in a copy). Progress stays 45/100.
- **Time:** start `2026-12-03T17:37Z` → close `2026-12-03T17:49Z` = **12 min** (minute stamps).

## 2026-12-03 — Cycle c-b25: status block under the goal and the history dialog (accepted, unscored)

- **Change:** `log/index.html` renders under `#goal-text` a `#status-block` with `status-previous` (muted, smaller), `status-current` (normal) and `status-next` (smaller), separated from the goal by a 1px `#status-divider`; the block and the divider hide when all three strings are empty. A click on the previous line opens a read-only history dialog fed by `report-data.js` `statusHistory`. D53 and `AGENTS.md` / runbook / template wording updated.
- **Checks (real):** browser check of `log/index.html` — DOM renders, 0 console errors, the dialog opens and closes; `report-data.js`/`pending-cycle.js` parse (exit 0).
- **Review:** accepted. Progress stays 45/100.

## 2026-12-03 — Cycle c-b24: report-data restored; double-encoded writes refused (accepted, unscored)

- **Change:** `log/report-data.js` had reached the disk double-encoded (UTF-8 bytes read as CP1251 and written back as UTF-8); it was restored once (non-ASCII chars 16148 → 8074, hard artifact pairs 5732 → 0, U+FFFD 0) with the ASCII structure and `window.REPORT` intact. `log/append_cycle.js` now counts U+FFFD and CP1251-read-as-UTF-8 artifacts in the report and in the pending file **before** any read/write and exits `2` leaving the files untouched; the empty pending stub stays pure ASCII. D51 and an entry in `docs/DEV_ERRORS.md` record it.
- **Checks (real):** report-schema harness on the live file — `ALL CHECKS PASS`, `status=yes mojibake=0`, phase and cycle minute sums agree; guard on a deliberately corrupted copy — exit 2, the real file untouched.
- **Review:** accepted. Progress stays 45/100.

## 2026-12-03 — Cycle c-b23: seed-test flake removed (accepted, unscored)

- **Change:** `tests/probe_features_seed.gd` no longer depends on a randomly chosen column for the changed-block check (it could sample a column whose subsurface blocks happened to be identical for both feature seeds); the check now walks a deterministic set and asserts that at least one subsurface cell differs.
- **Checks (real):** `probe_features_seed` 13 PASS in each of three consecutive runs, exit 0 each time.
- **Review:** accepted. Progress stays 45/100.

## 2026-12-03 — Cycle c-b22: player edits survive unload/remount (accepted, unscored, D52)

- **Change:** `src/world/chunk_world.gd` keeps `_edits` (column cell → block id); `_record_edit()` runs before every player `set_block` write, `_apply_edits()` replays the journal into a column after it mounts, and `_mount_column_from_job()` re-applies the 3×3 journal entries so a reseed keeps broken/placed blocks; `rebuild_seed` clears the journal because it deliberately regenerates the world. `src/world/world_job.gd` unchanged in contract. New `tests/probe_edit_persistence.gd`.
- **Checks (real, re-run at close):** `probe_edit_persistence` 13 assertions, `ALL CHECKS PASS`, exit 0.
- **Review:** accepted; nit (pre-existing): an edit at a distance of 2 from an unbuilt column can still land in a not-yet-mounted column. Progress stays 45/100.

## 2026-12-03 — Cycle c-b20c: the ESC rebuild button wires into `main.gd` (accepted, unscored)

- **Change:** the "Rebuild world" button in `src/ui/hud.gd` emits `rebuild_requested(world_seed, features_seed)`; `src/main.gd` connects it to `ChunkWorld.rebuild_seed(new_seed, player_position, features_seed)` and re-spawns the player on the new surface via `_respawn_on_surface()` (its own surface query; `height_at` includes the tree canopy, which is exactly what the player stands on, `find_spawn_point` only as fallback). New `tests/probe_rebuild_wiring.gd`.
- **Checks (real, re-run at close):** `probe_rebuild_wiring` 14 assertions, `ALL CHECKS PASS`, exit 0; boot `--quit-after 120` exit 0, no `SCRIPT ERROR`.
- **Review:** accepted. Progress stays 45/100.

## 2026-12-03 — Cycle c-b20b: seed fields and the rebuild button in the ESC panel (accepted, unscored)

- **Change:** the ESC settings panel gets "World seed" and "Trees/caves seed" `LineEdit`s and a "Rebuild world" button in `src/ui/hud.gd`; the handler validates both integers, rebuilds the streamed world in place around the viewport camera (fallback `Vector3.ZERO`), refreshes both fields and shows a message; a bad number shows "seeds must be whole numbers" and leaves the world alone. `src/world/chunk_world.gd` gets `features_seed` and `rebuild_seed(new_seed, around, new_features := -1)`; `src/world/world_job.gd` gets an optional third constructor parameter routed to `UndergroundScript`/`CaveScript` only, while `TerrainScript` keeps the world seed. New `tests/probe_features_seed.gd` (13 PASS) and `tests/capture_settings.gd` (windowed screenshot). Decision D50.
- **Checks (orchestrator-run):** `probe_features_seed` → `ALL CHECKS PASS`, 13 PASS, exit 0; `probe_seed` → 12 PASS, exit 0 (the two-argument calls still work); `smoke_jobs` → 10 PASS, exit 0; `smoke_held` → 10 PASS, exit 0; `--headless --path . --quit` → exit 0, no parse errors; `tests/capture_settings.gd` windowed → exit 0, `ERR=0 SIZE=(1280, 720)`, `tests/shot_settings.png` 442569 bytes. `append_cycle.js --check-only` → `CHECK PASS: c-b20b` (exit 0), then `APPENDED: c-b20b (cycles 8 -> 9)` (exit 0); `projectTotal` raised by the 47 recorded minutes (130 → 177); the cross-sum harness printed `ALL CHECKS PASS`, `phases=8 cycles=9`, `45/100`, `cycle minutes 177 = projectTotal 177`.
- **Review:** `reviewer` (`ses_dc3791197ffeilm3UMMpal9gmV`) verdict **accepted**; one minor (the brief's literal "a features reseed must not move `surface_y_at`" is false because `ChunkColumn.get_surface_y()` includes the canopy; the probe's vegetation-free `WorldJob.surface_y` comparison is an honest equivalent) and two nits (the `-1` sentinel also swallows other negatives; the connect order in `_build_settings`). `implementer` `ses_dc397f1d6ffeBwdVg4z7MHEpZL` reported one documented deviation: probe step 6 swapped the canopy-inclusive height comparison for the vegetation-free one plus a changed subsurface block hash.
- **Unscored:** progress stays 45/100 (Phase 3 7/20). **Next:** B-20c — wire the ESC rebuild button into `main.gd` and re-spawn the player on the new surface (do not rely on `surface_y_at` as bare ground).

## 2026-12-03 — Cycle c-chat: the status block stays out of the chat (accepted, unscored)

- **Change:** the "post the status block after every agent pass" rule is gone from `AGENTS.md` (Reporting), runbook §5, `docs/agent-handbook/templates/cycle-report.md` (section now "fixed form, not posted in chat") and `log/CYCLE_TEMPLATE.md`; all four say the facts live in the cycle record and are read in `log/index.html`, while the chat reply is the short runbook summary. `docs/voxel-sandbox/README.md` gets a "Журнал циклов" section (data, viewer, `append_cycle.js` + `pending-cycle.js` flow with exit codes, template, same-step close) and its stale "0% / 100%" goal line is corrected to 45/55 (45/100, Phase 3 7/20). Decision D49.
- **Checks (orchestrator-run):** `append_cycle.js --check-only` on the real tree printed `CHECK PASS: c-chat` (exit 0); the run printed `APPENDED: c-chat (cycles 7 -> 8)` (exit 0). `time.projectTotal` was raised by the 1 recorded minute (129 -> 130); the harness printed `ALL CHECKS PASS`, `phases=8 tasks=67 cycles=8`, `45/100`, `cycleMinutesSum=130 projectTotal=130` (exit 0). `cscript //E:JScript log\report-data.js` still returns only `window is undefined` (parse OK). `log/index.html` was not opened this cycle.
- **Review:** none — doc-only cycle: the orchestrator owns these files, so the independent `reviewer` is not required.
- **Unscored:** progress stays 45/100. **Next:** B-20b (seed fields and the rebuild button in the ESC panel).

## 2026-12-03 — Cycle c-script: the cycle entry is appended by a script (accepted, unscored)

- **Change:** `log/append_cycle.js` was written: it loads `log/pending-cycle.js` (`window.PENDING_CYCLE`, optional `window.PENDING_PREVIEW`), validates the entry against the report schema (unique id, real date, existing phase, `changed` paths against the repo, checks/review/remarks, `minutes = end - start`), then appends the raw object to the end of `cycles`, updates `updatedAt` and `time.coveredCycles`, writes a dated pending stub and keeps the file free of BOM. Exit codes: `0` ok, `1` validation (`NOT WRITTEN`), `2` tool error; `--check-only` validates without writing. The flow (pending -> check -> append) is written into `AGENTS.md` (Reporting), runbook §5, `log/CYCLE_TEMPLATE.md` and `log/OPENCODE_REPORT_INSTRUCTIONS.md` §4.3 and Step D/F; the decision is D48.
- **Checks (orchestrator-run):** the logic was proved in `%TEMP%\opencode\cycletest`: empty pending -> 1 error exit 1; invalid entry -> 15 errors, report unchanged; duplicate `c-test` -> 2 errors; valid `c-test2` -> `CHECK PASS`, then `APPENDED` (cycles 7 -> 8) with no BOM. On the real tree `--check-only` printed `CHECK PASS: c-script` (exit 0); the run printed `APPENDED: c-script (cycles 6 -> 7)` and `updatedAt: 2026-12-03 14:05` (exit 0). The script does not own `time.projectTotal`, so it was raised by the cycle minutes (100 -> 129); the harness then printed `ALL CHECKS PASS`, `phases=8 tasks=67 cycles=7`, `45/100`, `cycleMinutesSum=129 projectTotal=129` (exit 0). `cscript //E:JScript log\report-data.js` still returns only `window is undefined` (parse OK, exit 0). `log/index.html` was not opened this cycle.
- **Review:** none — doc/log-only cycle: the orchestrator owns these files, so the independent `reviewer` is not required.
- **Unscored:** progress stays 45/100. **Next:** B-20b (seed fields and the rebuild button in the ESC panel).

## 2026-12-03 — Cycle B-21: living report in `log/` and docs kept in step (accepted, unscored)

- **Change:** the "report every cycle" practice is now part of the project rules: after every cycle the orchestrator appends the cycle to `log/report-data.js` and updates `docs/PROJECT_STATE.md`, `docs/WORK_LOG.md` and `03-roadmap.md` in the same step, so the log and the docs never drift apart. The rule is written into `AGENTS.md` (Reporting), the runbook §5 "Close the cycle", the cycle-report template and `PROJECT_STATE.md` (with the reader link `log/index.html`). `log/report-data.js` is completed: `project.updatedAt`, the three earlier cycle records (`c-b09`, `c-b19`, `c-b20a`) taken from the log entries above, `current` (B-20b active, B-20a previous, B-20c next), cleaned `remarks` (resolved items removed: `rebuild_seed` name is now D45, the report path is fixed) and `time` (`projectTotal` 98 min over 4 covered cycles).
- **Checks (orchestrator-run on the current tree, both passed):** the Windows Script Host harness loads `log/report-data.js` and re-asserts the schema (unique IDs, task states, check results, remark kinds, phase weights sum to 100, accepted weights sum to progress, cycle minutes sum to `projectTotal`): exit 0, `ALL CHECKS PASS`, `phases=8 tasks=46 cycles=4`, `45/100`, `cycleMinutesSum=98 projectTotal=98`. `log/index.html` opened in the browser: console 0 errors, no validator warnings, DOM shows 8 phases, 46 tasks, 4 cycles, overall 45%, footer `2026-12-03 12:34`; the first load served a stale cached copy (3 cycles) and was corrected by a reload. The harness script lives in the temp dir (`check_report.js`), not in the repo.
- **Review:** none — doc/log-only cycle: the orchestrator owns these files, so the independent `reviewer` is not required.
- **Unscored:** progress stays 45/100.
- **Time:** start `2026-12-03T12:32:41Z` → close `2026-12-03T12:34:41Z` = **2 min 0 s**; the earlier report-file edits (`12:14`–`12:32`) had no start stamp → `not recorded`, not estimated.
- **Next:** B-20b — seed fields and the rebuild button in the ESC settings panel.

## 2026-12-03 — Cycle B-20a: world reseed `rebuild_seed` (accepted, D45)

- **Change (D45):** `src/world/chunk_world.gd` gains `rebuild_seed(new_seed, around)`: it waits for every own `_active` job, clears `_active`/`_queue`, unmounts all columns (node, `ChunkManager.unload_column`, collision-on and `_vegetation_done`), moves the sentinel `_collision_centre` so `_sync_collision` re-solids the circle, then rebuilds the 3x3 block around `around` with the new terrain seed and re-syncs collision. The method is named `rebuild_seed`, not `rebuild`, because the parent `VoxelWorld` already declares `rebuild() -> void` and GDScript cannot overload. New `tests/probe_seed.gd` = 12 assertions.
- **Checks (orchestrator-run on the current tree, all passed):** `probe_seed` exit 0 with **12 PASS** (`tests/out_probe_seed_rerun.txt`; the earlier transcript said 11 — a miscount corrected after the review), `probe_shadows` 10 PASS, `smoke_held` 10 PASS, boot `--headless --quit-after 600` exit 0 with 19 `[chunkworld] planted` lines and 0 `SCRIPT ERROR`. Artefacts: `tests/out_probe_seed_rerun.txt`, `out_probe_shadows_b20a.txt`, `out_smoke_held_b20a.txt`, `out_boot_b20a.txt`.
- **Review:** independent `reviewer` verdict **ACCEPT WITH MINOR**; it verified all four checkpoints against source (finished jobs discarded before unmount, state consistency after rebuild, synchronous 9-column check, minimal rename) but could not run `git` (read-only). Finding: the probe has 12 `_check` calls while the evidence claimed 11 PASS — closed by re-running the probe (12 PASS). Nit: the `before` baseline is captured after vegetation, but both sides use the identical plant path.
- **Docs:** D45; `PROJECT_STATE.md` status, checks table, time accounting and handoff; `03-roadmap.md` B-20a row.
- **Visible increment:** none by itself — the reseed has no caller until `main.gd` is wired in B-20c; it becomes visible with the ESC panel in B-20b.
- **Unscored:** progress stays 45/100.
- **Time:** start `2026-12-03T11:57:33Z` → close `2026-12-03T12:14:13Z` = **16 min 40 s**.
- **Next:** B-20b — seed fields and the rebuild button in the ESC panel.

## 2026-12-03 — Cycle B-19: held block in the hand (accepted, D44)

- **Change (D44):** `src/ui/hud.gd` draws the selected block as an isometric cube in the bottom-right corner: `HELD_HALF_WIDTH` 56 / `HELD_TOP_HEIGHT` 30 / `HELD_SIDE_HEIGHT` 62, a `Node2D` root at `(0.86w, 0.66h)` with three `Polygon2D` faces (top `lightened(0.18)`, left `darkened(0.18)`, right `darkened(0.42)` of the block colour). `_build_held_item()` runs before `_build_hotbar()` (so the first `_refresh()` sees built faces), `_refresh_held_item()` runs inside `_refresh()` (so a slot select and `Inventory.changed` both update the cube), `_layout_held_item()` runs on resize. New `held_visible()`, `held_face_colors()` and `held_face_points()` expose the state for tests. An empty slot or `stick` (no `place_block_id`) hides the cube. New `tests/smoke_held.gd` = 10 assertions; new `tests/capture_held.gd` saves a windowed screenshot.
- **Checks (orchestrator-run on the current tree, all passed):** `smoke_held` 10 PASS exit 0 ("the top face is brighter than the left", "the left face is brighter than the right", "the top face is lighter than the block colour", "an item with no block shows no held block", "the held block follows the selected slot"), `probe_shadows` 10 PASS, `smoke_inventory` 14 PASS (pre-existing `ERROR: 1 resources still in use at exit`), boot `--headless --quit-after 600` exit 0 with 19 `[chunkworld] planted` lines and 0 `SCRIPT ERROR`. Windowed capture `capture_held.gd` exit 0: `HELD=true COLOR=[(0.631,0.631,0.656), (0.451,0.451,0.476), (0.319,0.319,0.336)]`, `tests/shot_held.png` 1280x720 ERR=0. The PNG was audited pixel-wise: 3360 px on the top face (a 112x60 diamond), 3472 px on each side face (56x62), bounding box x 1045..1156, y 445..566 — inside the screen and clear of the hotbar.
- **Review:** independent `reviewer` verdict **ACCEPT with minor**; it confirmed the behaviour, the build/refresh order, the on-screen geometry at 1280x720 (`x ∈ [1042,1155]`, `y ∈ [445,567]`, no overlap with the hotbar) and no scope creep, but could not run checks (read-only), so the orchestrator re-ran every gate itself. Minors: the cube's point formulas and the resize relayout are not asserted; `tests/out_smoke_held.txt` / `tests/out_boot_b19.txt` run captures are untracked artefacts. Implementer deviation: `tests/smoke_held.gd:54` declares `var visible_on_block: bool = ...` because `:=` cannot infer from a `CanvasLayer`-typed call.
- **Docs:** D44; `PROJECT_STATE.md` baseline, next action, checks table and time accounting; `03-roadmap.md` B-19 row and the visible increment.
- **Visible increment:** break a block and its cube appears in the bottom-right corner with a brighter top and two darker sides; clicking an empty slot or the `stick` slot removes it. Automated proof: `smoke_held` 10 PASS, `capture_held` `HELD=true` and `tests/shot_held.png`.
- **Unscored:** progress stays 45/100.
- **Time:** start `2026-12-03T11:21:44Z` → close `2026-12-03T11:48:59Z` = **27 min 15 s**.
- **Next:** the world-generation settings menu, then P3-04 drops/pickup.

## 2026-12-03 — Cycle B-09: border canopy planted on the main thread (accepted, D43)

- **Change (D43):** `WorldJob.run()` no longer plants trees and no longer preloads `VegetationGenerator`; its `[pass]` line loses the `veg` timing. `ChunkWorld` owns planting now: `_ready()` creates `_vegetation`/`_terrain`, `_mount_column_from_job()` calls `_plant_ready_columns(position)`, which plants any column whose whole 3×3 block is mounted (`_all_neighbours_mounted`), records it in `_vegetation_done`, calls `_plant_column()` and remeshes only the sections that changed (`_remesh_section` per column+section); `_unload_column()` erases the flag. `VegetationGenerator.plant_tree()` takes `changed = null` and appends every successful write; new `populate_column(manager, terrain, column, changed)` plants one column and returns its count. `tests/smoke_jobs.gd` gains `_test_no_vegetation()` (a worker column has 0 wood/leaves) and compares inline parity against a reference without vegetation; 10 assertions.
- **Checks (orchestrator-run on the current tree, all passed):** `smoke_jobs` 10 PASS, `smoke_vegetation` 29 PASS, `probe_trees` 4 PASS (772 wood, 0 hanging), regressions `smoke_world` 39 / `probe_unload` 11 / `probe_stream` 6 PASS, boot `--headless --quit-after 600` exit 0 with **19** `[chunkworld] planted` lines (1–6 sections each) and 0 `SCRIPT ERROR`; `smoke_inventory` 14 PASS (pre-existing `ERROR: 1 resources still in use at exit`), `probe_flight` 8, `probe_shadows` 10.
- **Review:** independent `reviewer` verdict **ACCEPT with one minor**; it confirmed the spill reaches the neighbour through `ChunkManager.set_block_world` (`ChunkColumn.world_to_column` floor-div, correct for negatives), no `posmod` wrap, no double planting, and the flag reset on unload. Minor: after a neighbour B unloads and remounts, A is still flagged done, so the part of A's crown inside B is not replanted (a missing-leaf strip after unload/reload). Recorded as **B-18** (unscored); the fix needs the runtime harness, because `ChunkWorld` cannot run from `--script`.
- **Docs:** D43; `PROJECT_STATE.md` baseline row, counters and next action; `03-roadmap.md` B-09 row, visible-increment paragraph and B-18.
- **Visible increment:** manual check — walk to a trunk within one block of a column border: the crown continues into the neighbouring terrain as one canopy; before, a stray leaf patch appeared on the opposite edge of the same chunk. Automated proof: `smoke_vegetation` `_test_border_spill()`, the boot `[chunkworld] planted` lines and `smoke_jobs` "a worker job plants no wood or leaves".
- **Unscored:** progress stays 45/100.
- **Time:** start `2026-12-03T10:20:32Z` → close `2026-12-03T11:12:49Z` = **52 min 17 s**.
- **Next:** hotbar block items, then the world-generation settings menu, then P3-04 drops/pickup.

## 2026-12-03 — Cycle B-08 update: shadow-distance slider (accepted, D42)

- **Change (D42):** `src/main.gd` `_build_sun()` adds the sun to group `&"sun"` and sets `directional_shadow_max_distance = clampi(int(ProjectSettings.get_setting("voxel/shadow_chunks", 6)), 1, 16) * 16.0`. `src/ui/hud.gd` ESC settings panel gains a 1..16 chunk slider (step 1, default 6 = «6 chunks (96 m)») whose `value_changed` writes the live sun distance and label; opening the panel first syncs the slider to the current sun value. New `tests/probe_shadows.gd` (10 assertions) drives the real `Range.value` instead of calling `_apply_shadow`, so the slider wiring is covered.
- **Checks (orchestrator-run, after the repair, all passed):** `probe_shadows` 10 PASS exit 0 (`the label states chunks and metres`, `the slider sets 12 chunks (192 m)`, `the slider sets 1 chunk (16 m)`, `shadow distance returns to 6 chunks (96 m)`), `smoke_inventory` 14 PASS, `probe_flight` 8 PASS, boot `--headless --quit` exit 0 with no `SCRIPT ERROR`. `git diff -- src/main.gd` shows exactly the three added lines; `tests/probe_shadows.gd` is untracked but its edited region was read.
- **Review:** independent `reviewer` verdict **ACCEPT WITH FOLLOW-UP**; no blocker/major, two minors: (1) the probe called `_apply_shadow` directly, so the `value_changed` wiring was untested; (2) `main.gd` did not clamp the settings value while the HUD clamped to 1..16. Both fixed by a follow-up `implementer` exactly as prescribed (slider writes + label assertion; `clampi`; `var main: Node = ...` convention), and the orchestrator re-read the diff and re-ran every gate itself.
- **Docs:** D42; `PROJECT_STATE.md` baseline row, backlog B-17 and next action; `03-roadmap.md` manual check.
- **Visible increment:** manual check — press ESC, drag the shadow slider 1..16: the shadowed horizon grows and shrinks live, the label shows chunks and metres; no windowed capture this cycle (implementer runs headless only).
- **Unscored:** progress stays 45/100.
- **Time:** `not recorded` — no start/close stamps existed for this cycle; stamps start with the next cycle (`PROJECT_STATE.md` → Time accounting).
- **Next:** B-09 world-space canopy: move tree planting out of the worker `WorldJob.run()` into `ChunkWorld` (main thread, after the 3×3 neighbours are mounted, through `ChunkManager.set_block_world`), so canopy writes cross into the neighbour column instead of wrapping.

## 2026-12-03 — Cycle B-07 update: flight hover (accepted, D33 amended)

- **Change (D33 amended):** `src/player/player.gd` no longer exports `fly_gravity`; in flight with no vertical input `velocity.y` moves toward `0.0` at `fly_accel` 30 instead of toward `-fly_speed`, so the player holds altitude (Space up, Shift down unchanged; the walking branch is untouched). `tests/probe_flight.gd` replaces the fall assertion with a hover check (`absf(velocity.y) < 0.01`) plus a 30-frame altitude hold (`< 0.1 m`); the coast-after-release and gravity-resume checks stay. 8 assertions.
- **Checks (orchestrator-run, all passed):** `probe_flight` 8 PASS exit 0 (`after the coast the player hovers (vertical speed 0)`, `the player holds altitude with no vertical input`), `probe_physics` 12 PASS, `probe_break` 5 PASS, boot `--headless --quit` exit 0 with no `SCRIPT ERROR`; `git diff` shows exactly the two files and the three edits.
- **Review:** independent `reviewer` verdict **ACCEPT**; no blocker/major. It confirmed the fix fails on the old code (the new assertions would read `velocity.y ≈ -8` and the altitude would drop by metres), that Space/Shift still work and that no `fly_gravity` reference remains in code. Nits queued as B-15 (no floor-hover or Shift-descent assertion; loose convergence tolerance) and B-16 (pre-existing: the flying arm returns before the `y < -10` respawn guard); no separate constant added for the hover damping.
- **Docs:** D33 amended (hover instead of sinking, `probe_flight` 8), D32 consequence updated; `PROJECT_STATE.md` baseline row, backlog rows and next action updated, `03-roadmap.md` B-07/B-08/B-11 rows corrected and B-13..B-16 added.
- **Visible increment:** manual check — press V, hold Space, release: the player holds altitude; Shift still descends (listed in `03-roadmap.md`).
- **Unscored:** progress stays 45/100.
- **Next:** shadow-distance slider: `src/main.gd` sun group + `directional_shadow_max_distance`, `src/ui/hud.gd` 1..16 chunk slider (default 6 = 96 m).

## 2026-12-03 — Cycle B-05: far-column unloading (accepted, D41)

- **Change (D41):** `ChunkWorld.update_streaming()` now calls `_unload_far_columns()` (unload only outside `max(stream_radius, collision_radius) + 1`, at most 12 columns per update) and `_unload_column()` (clear collision, detach and free the node, `ChunkManager.unload_column`). New `tests/probe_unload.gd` (11 assertions). `tests/probe_stream.gd` lost its absolute-growth assertions and now asserts that the far column (4,4) is mounted and that the count stays bounded (`got 5, bound 121`).
- **Compromise:** block edits inside unloaded columns are discarded on rebuild until save/load (P3-07) — recorded as D41, not a defect.
- **Checks (orchestrator-run, all passed):** boot `--headless --quit` exit 0; `probe_unload` 11 PASS (`worst d2 4, keep d2 25`); `probe_stream` 6 PASS; `probe_collision` 13 PASS; `smoke_world` 39 PASS; V-3 re-verified in the same cycle — `smoke_textures` 14 / `smoke_mesher` 20 PASS.
- **Review:** independent `reviewer` verdict **ACCEPT**; no blocker/major. Two minor test findings, fixed by a follow-up `implementer`: the keep bound is derived from the live radii instead of `KEEP_RADIUS := 5`, and the comment no longer claims a radius-1 shrink (the setter clamps to 2). The reviewer is read-only and could not run gates; every gate above was re-run by the orchestrator.
- **Process note:** the first `probe_stream` dispatch was required because the probe asserted absolute column growth, which bounded unloading invalidates by design. The `implementer` reported the two failures instead of weakening the test, and the orchestrator re-briefed the bounded assertions.
- **Docs correction:** the V-3 entry below understated the final `smoke_textures` count (10 before the review hardening, 14 after); DECISIONS D40 was corrected to match.
- **Unscored:** progress stays 45/100.
- **Next:** shadow-distance slider: `src/main.gd` sun group + `directional_shadow_max_distance`, `src/ui/hud.gd` 1..16 chunk slider (default 6 = 96 m).

## 2026-12-03 — Tooling: implementer/reviewer moved to Qwen3.8-Flash-Next Coder IQ1_M

- **Change (D38):** `.opencode/agents/implementer.md` and `reviewer.md` now point at `strata/qwen3.8-flash-next-coder-iq1_m`; the global OpenCode default model and the project `AGENTS.md` fact line were updated; D19 is superseded.
- **Why:** `/v1/models` on the local Strata server now serves only `qwen3.8-flash-next-coder-iq1_m`, so the Inkling ID was unreachable.
- **Checks:** `GET http://127.0.0.1:8080/v1/models` returns exactly `qwen3.8-flash-next-coder-iq1_m`; agent frontmatter and config key match that ID.
- **Reasoning:** the qwen model entry now has `settings.reasoningEffort: high` plus a `high` variant (budget 8192, ids `low, none, budget, high`); `implementer` and `reviewer` both declare `reasoningEffort: high`. A direct `POST /v1/chat/completions` with `reasoning_effort: "high"` returned HTTP 200 with `reasoning_content`.

## 2026-12-03 — Cycle V-3: block textures (atlas + mesh UVs + world wiring, accepted)

- **Change (D40):** new `src/world/block_texture_atlas.gd` (`BlockTextureAtlas.build()`: 7 tiles of 16×16 grayscale pixels, seeded RNG, wood grain / leaf speckle / ore specks). `VoxelMesher.build_mesh(..., tile_columns := 0)` emits `ARRAY_TEX_UV` with a half-texel inset and guards `id >= columns` to tile 0; `build_mesh_greedy`/`profile_mesh` untouched. `ChunkWorld` sets `albedo_texture` + `TEXTURE_FILTER_NEAREST` and passes `COLUMNS` to the inline job, the worker job and `_remesh_section`. `WorldJob.run(palette, tile_columns := 0)` forwards it. New `tests/smoke_textures.gd` (10 assertions).
- **Visible increment:** `tests/shot.png` (1280×720, ERR=0, `player=(-12, 77, -12) on_floor=true`) — vertical grain on the trunk, speckled leaves, dithered grass/ground, open clearing to the right.
- **Checks (orchestrator-run):** `smoke_textures` 14 PASS (10 before the review hardening); `smoke_mesher` 20; `smoke_border_mesher` 8; `smoke_jobs` 9; `smoke_world` 39; `smoke_vegetation` 29; `smoke_caves` 20; `smoke_streamer` 38; `smoke_items` 18; `smoke_inventory` 14; `probe_trees` 4 — all exit 0. Boot exit 0, no error lines. `--headless --import` exit 0 (registers `BlockTextureAtlas`).
- **Review:** independent `reviewer` verdict **ACCEPT WITH FOLLOW-UP**. Fixed in-cycle: `id % columns` → explicit `id if id < columns else 0`; `smoke_textures` now re-derives the expected UV for every face corner of ids 1..6 (144 comparisons, mismatches 0) instead of a loose band check; the NEAREST-filter requirement is documented in the code. Remaining follow-ups recorded as **B-13** (greedy mesher has no UVs; profiler/tests only) and **B-14** (legacy `VoxelWorld.rebuild()` path is untextured; not rendered).
- **Unscored:** progress stays 45/100.

## 2026-12-03 — Cycle V-2: lower tree density + clearings/sparse groves (accepted, D39)

- **Change:** `VegetationGenerator` now uses `TREE_CHANCE_PERCENT := 2`, `SPARSE_CHANCE_PERCENT := 1`, a low-frequency grove noise (`frequency 0.004`, seed+7919, threshold `-0.35`) and `density_percent()`: 0 in a clearing, 1 on its edge, 2 inside a grove; `should_plant()` gates the hash by that percent. `tests/smoke_vegetation.gd` was updated: density sampled with a coprime stride, new zone test (clear/sparse/grove all non-empty, no trees in clearings), carved-ground test now uses the real `CaveCarver`, and the 3×3 terrain test finds a `should_plant` cell instead of assuming the 16×16 origin column has one.
- **Visible increment:** `tests/shot.png` (1280×720, ERR=0, `player=(-12, 77, -12) on_floor=true`) — more sky and open ground, a thin tree line on the left ridge, spawn inside a grove (was a wall of trunks).
- **Checks (orchestrator-run):** `smoke_vegetation` 29 PASS exit 0 (density 287/21609; zones clear 2834 / sparse 5358 / grove 8192); `probe_trees` 4 PASS exit 0 (wood 772, carved columns 25, wood-over-air 0, bases on soil 156); `smoke_jobs` 9 / `smoke_caves` 20 / `smoke_world` 39 / `smoke_streamer` 38 PASS; boot exit 0.
- **Process:** the V-2b dispatch hit its 60-step limit chasing a false failure. Root cause: the test sampled only multiples of 16, where `hash_at` is always 7 (mod 16), so `hash % 100 < 2` is impossible (1 != 7 mod 4); gameplay samples every cell and was unaffected. The orchestrator changed the stride to 7 (rule to record as E-09 in DEV_ERRORS.md, which is currently not valid UTF-8 and rejected the edit).
- **Unscored:** progress stays 45/100.
- **Review:** first `reviewer` dispatch hung and was cancelled by the user with no verdict; the narrower re-dispatch returned **ACCEPT WITH FOLLOW-UP** with one minor finding — the density test bound `samples / 10` was loose enough that the old 6% density also passed. The orchestrator tightened it to `samples / 20` and re-ran the gate: `smoke_vegetation` 29 PASS exit 0 (`planted count in [1,1080] (got 287 of 21609)`), `probe_trees` 4 PASS exit 0 (772 wood, 0 hanging), boot exit 0.

## 2026-12-03 — Cycle V-1: trees stand on real ground (unscored, accepted)

- **Change (D37):** `VegetationGenerator.planting_surface()` now requires the cell at `terrain.surface_height(x, z)` to still be grass or dirt with air above; `plant_tree()` plants from that cell and writes nothing on a cave-entrance column (which the carver cleared `h-3..h`). `tests/smoke_vegetation.gd` gained `_test_no_floating_tree_over_carved_ground` (+3 assertions); new `tests/probe_trees.gd` scans 7×7 generated columns and asserts zero wood blocks with air directly below.
- **Visible increment:** `tests/shot.png` (1280×720, ERR=0, `player=(-12, 77, -12) on_floor=true`); trees no longer start above cleared entrance cells.
- **Checks (orchestrator-run):** boot `--headless --quit` exit 0 (`[chunkworld] built 9 columns stream_radius=4`); `smoke_vegetation` 24 PASS; `smoke_caves` 20 PASS; `smoke_world` 39 PASS; `smoke_jobs` 9 PASS; `smoke_streamer` 38 PASS; `smoke_items` 18 PASS; `smoke_inventory` 14 PASS (exit 0; its teardown prints 3 leaked ObjectDB instances / 1 resource after ALL CHECKS PASS — pre-existing, unrelated); `probe_trees` exit 0 — wood 3353, carved columns 25, **wood-over-air 0**, tree bases on soil 671.
- **Review:** independent `reviewer` verdict **ACCEPT WITH FOLLOW-UP**; the gate is correct for cave entrances. Follow-ups recorded: **B-09** (major, pre-existing) `WorldJob` passes a bare `ChunkColumn`, whose `local_coord` wraps canopy writes at lx/lz edges into the same column; minor: dead `surface < 1` guard (heights clamp to 1..127) and unconditional trunk writes; minor: the new carved-ground test hand-rolls the entrance carve and will be switched to the real `CaveCarver` in V-2.
- **Unscored:** progress stays 45/100. **Next:** V-2 tree density + clearings (B-10), then V-3 block textures (B-11).

## 2026-12-03 — Cycle P3-01/P3-02/P3-03: inventory + hotbar HUD (accepted together, D28)

- **Change (D36):** new `src/core/inventory.gd` (pure `Node` autoload: 36 slots, 9 hotbar, stacks capped by `stack_size`, `set_slot`/`clear`/`add_item`/`remove_item`/`total_count`, `changed()` signal, no `class_name`); `Inventory` registered in `project.godot` autoloads. `src/ui/hud.gd` hotbar now renders inventory slots 0..8 (item color, count label, name label «Empty» when empty), selection via 1-9/wheel writes `BlockSelection.select_block(numeric_id)` of the item's `place_block_id` (0 when empty/non-placeable). `src/player/block_interaction.gd` `_try_break` yields the item whose `place_block_id` matches the broken block (one per break, capped by `stack_size`); `_try_place` uses `BlockSelection.numeric_id` and refuses a `<= 0` selection. Item groundwork (`ItemType`, `ItemRegistry`, `smoke_items`) untouched.
- **Visible increment:** windowed capture `tests/shot.png` (1280×720, ERR=0, player on floor) — 9-slot bar with counts and selection + «Empty» name label + crosshair.
- **Checks (orchestrator-run, all passed):** `--headless --quit` boot exit 0; `probe_break` 5 PASS; `smoke_inventory` 14 PASS; `smoke_items` 18 PASS. `--check-only` not run on HUD/block_interaction (autoload-dependent, D29).
- **Review:** independent `reviewer` returned «changes requested» with one claimed major: `Inventory.changed.connect(_refresh)`/`_refresh()` inside the slot loop. False — the actual file places both lines after the `for` loop; verified by reading. Other findings were pre-existing (BOM line in `project.godot`, unchanged in diff) or cosmetic. Accept as-is.
- **Process error:** implementer failed twice on the same 10-edit brief (E-08); the orchestrator applied the edits directly.
- **Progress:** 45/100 (38 + 2 P3-01 + 3 P3-02 + 2 P3-03; Phase 3: 7/... see PROJECT_STATE).

## 2026-12-03 — B-03 tree parity + ESC settings menu

- **B-03 (D25 update):** background `WorldJob` now plants a tree at every `should_plant` cell of the column, so streamed columns match main-thread `populate`. `smoke_jobs` 9 PASS, `smoke_vegetation` 21 PASS, boot exit 0.
- **ESC settings (D35):** menu with a 2..30 radius slider applies `set_stream_radius` live, frees/recaptures the mouse; camera no longer toggles capture. Boot exit 0.
- **Not scored:** progress 38/100. **Next:** P3-02 + P3-03 (inventory + hotbar HUD).

## 2026-12-03 — B-01: cave entrances and long connected cave systems

- **Change (D34):** the cave pass runs at frequency 0.035 for longer systems; when a cave cell reaches `h-3..h-2` at a surface cell, it clears `h-3..h` in that column, so a dirt/grass shaft opens into the cave. Carving writes straight into section blocks and accepts a column or a manager.
- **Tests:** `smoke_caves` 20 PASS — entrance exists, connected dirt/grass shaft, entrances under 20% of surface cells, intact surface elsewhere, border comparisons exclude the entrance band; plus `smoke_jobs` 9, `smoke_underground` 14, `probe_stream` 6, boot exit 0.
- **How to check:** walk over the terrain, find a hole and drop in — caves are now reachable.
- **Unscored:** backlog B-01 closed; progress stays 38/100. **Next:** B-03 tree parity, then P3-02/P3-03 (inventory HUD).

## 2026-12-03 — Jump heights: tap ≈1 block, hold ≈1.5 blocks

- **Change (D33 update):** `jump_velocity` 7.35 with gravity 18 gives a held jump of ~1.5 blocks; releasing while rising clamps ascent to `jump_cut_velocity` 6.0, so a single press lands at about 1 block. Holding still re-jumps on every landing.
- **Checks:** `probe_physics` 12 PASS (tap height between 0.7 and 1.4 blocks, held height above the tap and over 1.2, repeats up-down, rest after release, inertia), `probe_flight` 7 PASS, boot exit 0.

## 2026-12-03 — Hold-to-jump and flight inertia

- **Change (D33 update):** holding `jump` re-jumps on every landing (continuous up-down); releasing while rising halves the ascent. Flight now coasts: Space accelerates up (`fly_accel` 30), Shift down, and with no vertical input `fly_gravity` 8 pulls toward `-fly_speed`, so release rises a little then falls smoothly. Horizontal flight also uses `move_toward`.
- **Checks:** `probe_physics` 10 PASS (repeat up-down while held, rest after release, inertia ramp/decay), `probe_flight` 7 PASS (coast up, fall, gravity resume, V binding), boot exit 0.

## 2026-12-02 — Variable jump height (release cuts the ascent)

- **Change (D33 update):** releasing `jump` while rising halves `velocity.y`, so a tap gives a shorter jump and a full hold the full height; holding still never re-jumps on landing.
- **Checks:** `probe_physics` 8 PASS, `probe_flight` 6 PASS, `probe_break` 5 PASS, boot exit 0.

## 2026-12-02 — Movement feel: inertia, coyote time, jump buffer

- **Change (D33):** `Player` accelerates/decays horizontally with `move_toward` (ground 40 / air 10, friction 40 / 6), clamps fall speed at 30, jumps only on a fresh grounded press with coyote time 0.1 s and a 0.12 s buffer; holding jump never re-jumps.
- **Tests:** `probe_physics` 8 PASS (floor contact, fresh press lifts, no auto-repeat while held, speed ramps and decays), `probe_flight` 6 PASS, boot exit 0.
- **Test fix:** the first run failed floor contact and jump lift only because of timing (a 1 m fall takes 20 frames, the jump check 7 frames); the probe now waits 40 and 7 frames.
- **Not scored:** movement polish; progress stays 38/100.

# Work Log

Append one concise entry per completed work cycle. Newest entries at the top.

## 2026-12-02 — Flight toggle on V

- **Feature:** `Player` gets `fly_speed` 10, `flying`, `set_flight()`/`toggle_flight()`; the `toggle_flight` action is **V** (registered in `InputActions`). In flight gravity is off, WASD moves horizontally, Space ascends, Shift descends; toggling off restores gravity (D32).
- **Checks (orchestrator-run):** `probe_flight` 6 PASS exit 0 (action registered, V binding, altitude hold, gravity resume, toggle); `probe_break` 5 PASS; boot exit 0 with `[chunkworld] built`.
- **Probe fix:** the first run failed "gravity resumes" because the player fell past `y=-10` and respawned to `y=2`; the probe now starts the flight test at `y=50`.
- **Unscored:** backlog `B-07`; progress stays 38/100. **Next:** B-01 (cave entrances + long cave systems) and B-06 LOD for radius 10–20.

## 2026-12-02 — Streaming optimisation: 148 ms → 41 ms per column

- **Profile before:** terrain 23 ms, underground 27 ms, caves 6.5 ms, mesh 90 ms (148 ms per column).
- **Changes:** terrain and underground write straight into `section.blocks` (no per-block `set_block_world` chain); `VoxelMesher.build_mesh` builds packed arrays and checks neighbours by direct `blocks` indexing (`_face_culled` only for border cells); the queue is distance-sorted; sections above the surface are not meshed; collision only within radius 4; `MAX_JOBS` 2.
- **Profile after:** terrain 2.7 ms, underground 6.8 ms, caves 5.8 ms, mesh 26 ms — **41.3 ms per column** (~3.6×).
- **Settings:** `voxel/stream_radius` (default 4) and `voxel/collision_radius` (default 4); `KAKA_STREAM_RADIUS` env override for quick radius tests.
- **Checks (orchestrator-run):** `smoke_terrain` 13 PASS, `smoke_underground` 14 PASS, `smoke_caves` 18 PASS, `smoke_mesher` 20 PASS, `probe_break` 5 PASS, `probe_stream` 6 PASS; boot exit 0.
- **Throughput (measured, `--quit-after 300`):** ~14 columns/s at radius 10 and 20 (2 jobs) — the main thread's mount is the limiter; radius 10 ≈ 23 s, radius 20 ≈ 90 s of background fill. Making them immediate needs LOD (`B-06`).
- **Not scored:** backlog; progress stays 38/100.

## 2026-12-02 — Streaming performance: measurement, collision skip, 2 jobs

- **Measured:** a column costs ~150 ms (146–151 ms, 7 samples). With 8 concurrent jobs each took ~910–1030 ms, so throughput stayed ~8 columns/s — parallelising does not scale here (RenderingServer/`SurfaceTool` contention), so `MAX_JOBS` is 2.
- **Change:** up to 2 jobs at once, collision shapes only within radius 4 of the player, per-column timing printed (`job done ... in Nms`), queue rebuilt each frame.
- **Checks (orchestrator-run):** boot exit 0 with `[chunkworld] built 9 columns`; `probe_stream` 6 PASS; `probe_break` 5 PASS; `smoke_items` 18 PASS.
- **Reality check for the user:** radius 10 = 317 columns ≈ 40 s of background work at this cost; radius 20 = 1257 ≈ 3 min. "Instant" at those radii needs the mesher rewrite (arrays instead of `SurfaceTool`) and/or LOD — backlog `B-06`.
- **Not scored:** backlog; progress stays 38/100.

## 2026-12-02 — B-02b2 lag fix: streaming in WorkerThreadPool

- **Cause:** each frame built a whole column (worldgen + 8 meshes + trimesh shapes) on the main thread.
- **Change (D31 update):** one `WorldJob` at a time on `WorkerThreadPool`; the radius-2 queue is rebuilt each frame, the first missing column starts a job, the main thread polls `is_task_completed`, then `apply_to` + mount from the job's meshes. `set_block` stays section-level.
- **Checks (orchestrator-run, each with a timeout):** `probe_stream` 6 PASS exit 0; `probe_break` 5 PASS; `smoke_items` 18 PASS; boot `job start` 1, no ERROR; windowed probe 7 jobs done, player on floor, screenshot saved.
- **Agent issues:** the first async attempt added debug prints and `print2()`, broke compilation and hung `probe_stream` (E-06); the file was reverted from Git and rewritten from the exact text.
- **How to check:** launch and walk — no frame hitches; a column appears shortly after its job completes.
- **Not scored:** backlog; progress stays 38/100. **Next:** B-01 (cave entrances + long connected cave systems).

## 2026-12-02 — Visible increment B-02b2: streaming around the player

- **Change:** `ChunkWorld.update_streaming(world_position)` builds the first missing column inside `STREAM_RADIUS 2` around the player's column, one per frame; `src/main.gd` calls it from `_process`; new `column_count()` for probes (D31). No unloading yet — that is B-05 until saves exist.
- **Checks (orchestrator-run):** `probe_stream` 6 PASS exit 0 (9+ columns at boot; a 72 m move adds 3+ columns and the far position has terrain); `probe_break` 5 PASS; boot exit 0 with `streamed ...`; `smoke_items` 18 PASS; windowed probe exit 0 — streamed 7 columns (total 16) around the standing player, screenshot saved.
- **How to check:** launch the game and walk forward ~40–60 m — new terrain appears one column per frame with no holes, and placed/broken blocks stay.
- **Not scored:** backlog; progress stays 38/100. **Next:** B-01 (cave entrances) as the single active task.

## 2026-12-02 — Bugfix B-02b3: break/place persist, section-level remesh (lag)

- **Cause of the lag:** the first break/place fix re-meshed 5 whole columns (40 sections) plus 40 trimesh shapes on the main thread for every click.
- **Change:** `set_block` re-meshes only the edited section, its vertical neighbour at a `y` boundary, and the matching section of a neighbour column only at an `x`/`z` boundary; `_mount_column` pre-creates 8 `MeshInstance3D` + 8 `CollisionShape3D` per column and `_remesh_section` swaps `mesh`/`shape` in place (no node churn).
- **Checks (orchestrator-run):** `probe_break` 5 PASS exit 0; boot exit 0 with `[chunkworld] built 9 columns`; `smoke_items` 18 PASS; windowed probe exit 0, player on floor, screenshot saved.
- **How to check:** launch the game — place/break should respond without a noticeable freeze, and edits stay.
- **Not scored:** backlog; progress stays 38/100. **Next:** B-02b2 (streaming) as the single active task.

## 2026-12-02 — Bugfix B-02b3: break/place now persist

- **Cause:** `ChunkWorld.set_block` rebuilt the column with `WorldJob.run`, which regenerates it from the seed (D22) and therefore reverted the edit — the bug the user hit ("блоки не ломаются и не ставятся").
- **Fix (D30):** `set_block` writes through `ChunkManager.set_block_world` and calls `_remesh_column` for the edited column and its 4 horizontal neighbours; `_remesh_column`/`_mount_column` build meshes from the existing sections with `ChunkManager.get_neighbors_for(section.position)`; `_build_column` (which runs `WorldJob`) is only for columns that do not exist yet.
- **Test:** new `tests/probe_break.gd` — 5 assertions: one world node, a solid cell exists, `get_block` sees it, a broken block **stays** broken after frames, a placed block stays placed.
- **Checks (orchestrator-run):** `probe_break` 5 PASS exit 0; boot exit 0 with `[chunkworld] built 9 columns`; `smoke_items` 18 PASS; windowed probe exit 0, player on floor.
- **How to check:** launch the game — LMB removes the block under the crosshair and RMB places the selected block; both now stay changed.
- **Not scored:** backlog; progress stays 38/100. **Next:** B-02b2 (streaming) as the single active task.

## 2026-12-02 — Visible increment B-02b1: spawn on a peak

- **Change:** `ChunkWorld.height_at(x, z)` scans the actual cell (not the column maximum) and `find_spawn_point()` picks the highest of the 9 sampled cells (offset `+4` from each column centre, away from the centre trees); `src/main.gd` spawns the player there.
- **Probe (orchestrator-run):** windowed `capture_screenshot` exit 0, `player=(-12, 77, -12) on_floor=true`, sky **30.5%** (was 0%), 55 quantized colours, screenshot saved; boot exit 0 with `[chunkworld] built 9 columns`.
- **How to check:** launch the game — you should stand on a hilltop with the sky and surrounding terrain visible, and be able to walk/look around.
- **Not scored:** B-02b1 is backlog; progress stays 38/100. **Next:** B-02b2 (streaming columns around the player).

## 2026-12-02 — Visible increment B-02a: generated world in the scene

- **What you can do now:** launch the game and stand on real generated terrain instead of the flat legacy chunk. `src/world/chunk_world.gd` (new `ChunkWorld`, `extends VoxelWorld`, group `voxel_world`) builds 9 columns (`RADIUS 1`) synchronously with `WorldJob`, installs them via `apply_to(ChunkManager)`, and creates one `Node3D` per column with per-section `MeshInstance3D` + `CollisionShape3D` (vertex-colour material); `src/main.gd` preloads it and spawns the player at `surface_y_at(4,4)+2`.
- **Checks (orchestrator-run):** boot `--headless --quit` exit 0 with `[chunkworld] built 9 columns` and `[blocks] loaded 7`; windowed probe (`capture_screenshot`) exit 0, `player=(4, 64, 4) on_floor=true`, screenshot 1280×720 saved; pixel check 75 quantized colours, terrain fills the view (0% sky — the spawn faces a steep hillside); `smoke_items` 18 PASS.
- **Not a gate:** `--check-only` on `main.gd`/`chunk_world.gd` fails with `Identifier not found: ChunkManager`/`BlockSelection` (autoloads are not registered in that mode) — boot is the gate (D29).
- **Agent issues:** the first attempt created `chunk_world.gd` with two parse errors and never edited `main.gd` (repeat of E-01/E-04); the orchestrator diagnosed them from `--check-only` output and re-briefed the exact file text. A second fix moved the spawn off the centre tree.
- **Not scored:** B-02a is backlog; progress stays 38/100. **Next:** B-02b (player-driven streaming + flatter spawn + probe).

## 2026-12-02 — Cycle P3-01 groundwork: items verified; not accepted alone (D28)

- **Created (by the local implementer):** `src/data/item_type.gd` (`ItemType`, the `05-data-model.md` fields), `src/data/items/stone.tres` and `stick.tres`, `src/core/item_registry.gd` (`ItemRegistry`, static `get_all`/`get_item`/`has_item`/`ids`, typed `Array[ItemType]`), `tests/smoke_items.gd`.
- **Checks (orchestrator-run):** the first gate run failed with `Could not find type "ItemType" in the current scope` (D21); `--headless --import` registered `ItemType` in `.godot/global_script_class_cache.cfg`, after which `--check-only` on all 3 scripts exit 0, `smoke_items` 18 PASS exit 0, boot exit 0 with `[blocks] loaded 7`.
- **Not accepted alone:** the task is data-only and has no visible slice; under D28 its weight (2) is accepted together with the inventory/hotbar HUD (P3-02 + P3-03), so progress stays 38/100.
- **Discovery:** `--headless --import` does refresh the global class cache (D21 update). **Next:** B-02a — the generated world in `main.tscn`.

## 2026-12-02 — Planning: visible increments (execution order changed)

- **User feedback:** the real progress could not be verified by hand because Phases 2–3 exist only as library code; `main.tscn` still renders the legacy `VoxelWorld`, so accepted test counts show nothing on screen.
- **Change (D28):** execution order is now B-02a → B-02b → B-01 → B-03 → P3-02/P3-03 → P3-04 → P3-06 → P3-05 → P3-07. Every cycle ships an observable slice listed in `03-roadmap.md` → "Visible increments"; a data-only task is paired with its visible slice in the same cycle. The rule is in `AGENTS.md`.
- **Roadmap:** compact rewrite with the new "Visible increments" table (what appears and how to check it); weights unchanged and verified — P1 = 18, P2 = 20, P3 = 20, total 38/100.
- **Checks:** relative links under `docs/` resolve; no game code changed. **Next:** P3-01 gates (in flight), then B-02a.

## 2026-12-02 — Cycle P2-09: geometry optimization accepted (38/100); Phase 2 complete

- **P2-09 accepted (1/1):** `src/world/voxel_mesher.gd` gains `build_mesh_greedy(chunk, palette, neighbors = {})` — per-direction layer walk, a 2D mask of visible same-id cells, row/column greedy merge, the same shade/colour and D16 winding — and `profile_mesh(...)` returning greedy/plain faces/vertices/triangles. `build_mesh` and `_face_culled` are unchanged. `tests/smoke_mesher.gd` grows to 20 assertions: solid chunk greedy 6 quads / 24 vertices / 36 indices, greedy < plain, equal AABB, empty chunk, profile counts, a partial merge across an id boundary (stone z 0..7 vs dirt z 8..15) with equal triangle area, and a neighbour-culled border (`x_neg`) with area exactly 1280.0.
- **Review:** first verdict ACCEPT WITH FOLLOW-UP (two test minors: no partial merge; weak AABB and no border test); the delta `reviewer` returned ACCEPT after the follow-up tests (non-vacuous: a merge crossing the id boundary fails `greedy_faces > 6`, a missed cull yields 1536.0 instead of 1280.0). No blocker/major.
- **Checks (orchestrator-run):** `--check-only` on both files exit 0; `smoke_mesher` 20 PASS exit 0; profile `greedy f=6 v=24 t=12 | plain f=1536 v=6144 t=3072`; `smoke_border_mesher` 8 / `smoke_world` 39 PASS; boot exit 0 with `[blocks] loaded 7` and `[world] chunk built`.
- **Agent issues:** the P2-09 attempts burned a full step budget in a shell loop without edits (E-01); a later rewrite added a BOM and claimed none (E-04 repeat). The orchestrator stripped the BOM mechanically and re-ran the gates.
- **Progress:** 38/100 accepted (Phase 2: 20/20, complete). **Next:** Phase 3 P3-01 (ItemType + item registry).

## 2026-12-02 — Repository baseline + DECISIONS restore; compliance audit

- **Git:** initialized a local repository on `main` (git 2.56.0, available from the Codex runtime bundle; the earlier "git not installed" fact was stale). `.gitignore` covers `.godot/`, `*.tmp`, the local Godot binaries and `*.log`. Baseline commit `5afb836`: 108 files, 5872 insertions. Project-local identity `OpenCode Agent <agent@localhost>` (user can change it). No remote, no push, no tags.
- **Why:** an `edit` call truncated `docs/DECISIONS.md` to D25 earlier in the day and there was no history to recover from. Recorded as D26.
- **DECISIONS.md restored:** rebuilt D1–D26 from the OpenCode session database, `PROJECT_STATE.md` and `WORK_LOG.md`; 26 `## D<n> —` headings, 26 Decision bullets, 24 `Why` bullets; 5 bullets reconstructed and marked (D12 consequence, D17 consequence, D18 Why/Consequence). Verified by counting and spot reads (D1, D16, D20, D25, D26).
- **Compliance audit vs the vendored handbook:** handbook present (18 top-level + 6 template md = 24); `AGENTS.md` points at the runbook; the project ledger exists; 3 project-local agents (`orchestrator` primary, `implementer`, `reviewer` with `edit`/`shell` denied) match D18/D19; all relative `.md` links under `docs/` resolve. Fixed stale facts in `AGENTS.md` (git, Godot, node, model family) and `PROJECT_STATE.md` (VCS/handoff/decisions).
- **Known warnings:** `git diff --check` on the initial commit reports "new blank line at EOF" for 16 files (cosmetic; the vendored handbook copies end with a blank line). Not changed to avoid churn in upstream files.
- **Development-error ledger:** created `docs/DEV_ERRORS.md` with E-01 (step budget burned in a shell loop, no edit), E-02 (an `edit` truncated `DECISIONS.md`) and E-03 (overstated implementer counts), each with symptom, cost, cause and a preventive rule; the rule is now in `AGENTS.md` ("Development-error ledger") and recorded as D27.
- **Checks:** `git status --short --branch` clean on `main` before the doc edits; relative-link check all resolve; `git log --oneline` shows `5afb836`; no Godot runtime check this cycle (docs only).
- **Progress:** 37/100 accepted (Phase 2: 19/20) — unchanged. **Next:** commit the restore and state update, then implement P2-09 (geometry optimization by profile).

## 2026-12-02 — Cycle P2-08: background jobs accepted (37/100); B-02/B-03 deferred

- **P2-08 accepted (2/2):** `src/world/world_job.gd` (`class_name WorldJob`, `RefCounted`) builds a job's own `ChunkColumn`, 8 per-section `ArrayMesh`es and `surface_y` on a `WorkerThreadPool` worker by chaining `TerrainGenerator.generate_column` → `UndergroundGenerator.apply_column` → `CaveCarver.carve_column` → one centre tree gated by `VegetationGenerator.should_plant`; `apply_to(manager)` installs the column on the main thread. `tests/smoke_jobs.gd` = 9 assertions, including a background-vs-inline byte parity check proven non-vacuous (column (3,0), seed 777 → `should_plant` false).
- **Review:** no blocker. Major (fixed) — `run()` planted a tree unconditionally at the column centre, diverging from the `should_plant` gate; the orchestrator gated it, added the 9th parity assertion, and the delta `reviewer` returned ACCEPT (independently confirming the parity test is non-vacuous). Follow-up recorded as D25 and unscored backlog B-03 (centre-only planting); `apply_to` bypassing `load_column` is B-02.
- **Checks (orchestrator-run, after the fix):** `--check-only` on both files exit 0; `smoke_jobs` 9 PASS exit 0; regressions `smoke_streamer` 38 / `smoke_caves` 18 / `smoke_underground` 14 / `smoke_vegetation` 21 / `smoke_terrain` 13 / `smoke_world` 39 / `smoke_mesher` 4 / `smoke_border_mesher` 8 PASS, all exit 0; boot exit 0 with `[blocks] loaded 7` and `[world] chunk built`.
- **Agent issues:** the P2-08 `implementer` hit one typed-array parse error (`Array` → `Array[Color]`) and fixed it itself; it ran all 4 briefed checks (8 PASS, boot exit 0). No foreign files changed.
- **Progress:** 37/100 accepted (Phase 2: 19/20). **Next:** P2-09 (geometry optimization — greedy meshing / vertex packing — by profile, weight 1).

## 2026-12-02 — Cycle P2-07: streaming accepted (35/100); B-02 deferred

- **P2-07 accepted (2/2):** `src/world/chunk_streamer.gd` streams `ChunkManager` columns: circular desired set (`dx²+dz² <= radius²`), nearest-first with x-then-z ties, at most `load_budget` loads per `update()`, unload of its own out-of-radius columns, optional `pipeline` callback, `{loaded, unloaded, pending}` stats. `tests/smoke_streamer.gd` = 38 assertions.
- **Review:** no blocker. Major (product) — `ChunkStreamer` has no caller in `main.tscn`/player/`ChunkManager`, so it does not affect play; recorded as **D24** and unscored backlog **B-02**. Major (code) — `unload_column()` returning `false` left a stale `_active` claim; fixed by the orchestrator (erase unconditionally, count only real removals) and re-reviewed (delta ACCEPT). The 5 new ownership checks were verified as non-vacuous, including that the failed-unload check fails on the old code.
- **Checks (orchestrator-run, after the fix):** `--check-only` on both files exit 0; `smoke_streamer` 38 PASS, 0 FAIL, 0 SCRIPT ERROR, exit 0; regressions `smoke_caves` 18 / `smoke_underground` 14 / `smoke_vegetation` 21 / `smoke_terrain` 13 / `smoke_world` 39 / `smoke_mesher` 4 / `smoke_border_mesher` 8 PASS, all exit 0; boot exit 0 with `[blocks] loaded 7` and `[world] chunk built`.
- **Agent issues:** the first `implementer` reported 31 PASS (actual 33) and did not disclose its `_test_moves` assertion change; a second `implementer` hit the 60-step limit without editing anything, so the orchestrator made the fix. No foreign files changed (checked by mtime; no VCS).
- **Progress:** 35/100 accepted (Phase 2: 17/20). **Next:** P2-08 (background generation/meshing in WorkerThreadPool).

## 2026-12-02 — Cycle P2-06: caves accepted (33/100); B-01 deferred

- **P2-06 accepted (2/2):** `src/world/cave_carver.gd` carves one world-space 3D noise field (`FastNoiseLite`, simplex smooth, FBM 2 octaves, frequency 0.05, threshold 0.45) into `y = 1..h-2`, air-only, air-skip, so seams match across columns and a second pass is a no-op. `tests/smoke_caves.gd` now has 18 assertions.
- **Review:** no blocker. Major (product) — caves never reach the surface, so there are no entrances and no reachability; recorded as **D23** and unscored backlog item **B-01** in `03-roadmap.md`. Major (test) — the depth/fraction checks counted air without proving the underground fill was solid first; the orchestrator fixed it by asserting solidity against a reference manager built without carving, and added a `z=15/16` seam check plus a "one cave volume spans a border" check.
- **Checks (orchestrator-run, all passed after the fix):** `--check-only` on `cave_carver.gd` and `smoke_caves.gd` exit 0; `smoke_caves` 18 PASS exit 0; regressions `smoke_underground` 14 / `smoke_vegetation` 21 / `smoke_terrain` 13 / `smoke_world` 39 / `smoke_mesher` 4 / `smoke_border_mesher` 8 PASS, exit 0; boot exit 0 with `[blocks] loaded 7`.
- **Implementer report error:** claimed `smoke_world` 41 PASS and omitted the boot command; measured 39 PASS, no regression.
- **Progress:** 33/100 accepted (Phase 2: 15/20). **Next:** P2-07 (dynamic load/unload by radius, priority by distance). Cave mouths (B-01) remain unscored backlog until the generated world is wired into the scene.

## 2026-12-02 — Cycle P2-01/P2-02: both accepted; P2-03 dispatched

- **P2-02 accepted (3/3):** reviewer returned no blocker or major finding. Its only open item was that the test helpers could not be verified without Godot; the orchestrator ran `smoke_border_mesher` → 8 PASS, exit 0, closing it.
- **P2-01 accepted (3/3):** independent reviewer verdict ACCEPT, no findings, after the orchestrator ran `smoke_world` (39 PASS) and the G3 probe. Implementation: `src/world/chunk_column.gd` (8 sections with section-space `Chunk.position`, floor-division world mapping, `get_surface_y`) and `src/world/chunk_manager.gd` (`Node` autoload, `Vector2i`-keyed columns, `block_changed`, `get_neighbors_for` keyed by `FACE_KEYS`); `tests/smoke_world.gd` (39 assertions). Written by the orchestrator while the agent queue was blocked; the P2-02 `implementer` session had stopped without a report and was cancelled.
- **Checks (orchestrator-run, all passed):** `--headless --quit` exit 0; `--check-only` on the 3 files exit 0; `smoke_world` 39 PASS exit 0; `smoke_mesher` 4 PASS exit 0; `smoke_border_mesher` 8 PASS exit 0; windowed G3 probe: 1 surface, AABB 16×11×16, ConcavePolygonShape3D, downward ray hit y=7.0, exit 0.
- **Progress:** 27/100 accepted (Phase 2: 9/20).
- **Dispatch:** P2-03 (FastNoiseLite relief + reproducible seed) briefed to `implementer` (session `ses_dcb515af1ffeEt4aSkd8nZh9NT`): new `src/world/terrain_generator.gd` + `tests/smoke_terrain.gd`, no other files. One agent at a time.
- **P2-03 implemented, review in flight:** the `implementer` wrote both files but hit its 60-step limit before running any check. The orchestrator inspected them, made two test fixes (preload instead of the unregistered `class_name`; y=0 stone assertion guarded for h==1), and ran every gate.
- **P2-03 checks (orchestrator-run, all passed):** `--check-only` on `terrain_generator.gd` and `smoke_terrain.gd` exit 0; `smoke_terrain` 13 PASS, ALL CHECKS PASS, exit 0; regressions `smoke_world` 39 PASS / `smoke_mesher` 4 PASS / `smoke_border_mesher` 8 PASS, exit 0; `--headless --quit` exit 0 (`[blocks] loaded 6`, `[world] chunk built`).
- **Discovery:** headless runs do not register new `class_name` scripts in `.godot/global_script_class_cache.cfg`; recorded as D21, tests must `preload`.
- **P2-03 accepted (3/3):** independent reviewer verdict ACCEPT, no blocker/major; nits were weak coverage of negative-column layering and sparse bounds sampling only.
- **Dispatch:** P2-04 (trees/vegetation as post-chunk processing) briefed to `implementer`, session `ses_dcb4298c4ffe2R4R0i97HQ61RW`: new `src/world/vegetation_generator.gd` + `tests/smoke_vegetation.gd` (deterministic hash placement, trunk/canopy layers, border spill, populate reproducibility). One agent at a time.
- **P2-04 implemented, review in flight:** the `implementer` created both files and ran all six checks itself (self-reported green). The orchestrator re-read both files and independently re-ran every gate.
- **P2-04 checks (orchestrator-run, all passed):** `--check-only` on `vegetation_generator.gd` and `smoke_vegetation.gd` exit 0; `smoke_vegetation` 21 PASS exit 0; regressions `smoke_terrain` 13 / `smoke_world` 39 / `smoke_mesher` 4 / `smoke_border_mesher` 8 PASS; `--headless --quit` exit 0.
- **P2-04 accepted (2/2):** independent reviewer verdict ACCEPT, no blocker/major. Nits only: unused `first`/`second` dicts in the density test, and the populate-determinism check compares the 9 requested columns but not columns auto-created by canopy spill. Progress now 29/100 (Phase 2: 11/20).
- **Dispatch:** P2-05 (underground layers: stone, ore stubs, barren rock) briefed to `implementer`, session `ses_dcb36f75fffeN7I2kXZveS4RW2` — one agent at a time. Scope: new `src/data/blocks/ore.tres` (numeric_id 6), new `src/world/underground_generator.gd`, new `tests/smoke_underground.gd`, one added line in `src/core/block_registry.gd`.
- **P2-05 implemented, review in flight:** the `implementer` created all three files and added the registry line, but ran only 3 of the 6 briefed checks (it misread the list) and rebuilt `block_registry.gd` to clear an encoding artifact it had introduced. The orchestrator re-read all four files (registry content intact, the one line is correct) and fixed one false-green test: seed sensitivity used a different *terrain* seed too, so the difference did not isolate ore placement; both regions now use terrain seed 777.
- **P2-05 checks (orchestrator-run, all passed):** `--check-only` on `underground_generator.gd` and `smoke_underground.gd` exit 0; `smoke_underground` 14 PASS exit 0 (ore 2774 of 148322 underground cells); regressions `smoke_vegetation` 21 / `smoke_terrain` 13 / `smoke_world` 39 / `smoke_mesher` 4 / `smoke_border_mesher` 8 PASS; `--headless --quit` exit 0 with `[blocks] loaded 7`.
- **P2-05 accepted (2/2):** independent reviewer verdict ACCEPT, no blocker/major. Minors: the XOR hash is weaker than full mixing and no test rules out vertical stripes; `apply_column` rewrites rather than carves, so a re-run would erase player edits below the surface — recorded as **D22** (generation runs on column creation only; later passes consume its output). Nits: stale variable names and a "top four" label that meant the lowest four layers. The orchestrator applied the renames/label fix and re-ran the test (14 PASS). Progress now 31/100 (Phase 2: 13/20).
- **Dispatch:** P2-06 (caves via 3D noise, no breaks at chunk borders) briefed to `implementer`, session `ses_dcb277dcaffeWmTOCvbOlhkL1y` — one agent at a time. Scope: new `src/world/cave_carver.gd` + `tests/smoke_caves.gd` only.
- **P2-06 implemented, review in flight:** the `implementer` created `src/world/cave_carver.gd` and `tests/smoke_caves.gd` exactly as briefed (world-space `FastNoiseLite` 3D simplex, carve `y = 1..h-2`, air-skip, deterministic) and ran the checks, but its report claimed `smoke_world` 41 PASS and omitted the boot command. The orchestrator re-read both files and measured `smoke_world` 39 PASS (no regression) and boot exit 0 with `[blocks] loaded 7`.
- **P2-06 checks (orchestrator-run, all passed):** `--check-only` on `cave_carver.gd` and `smoke_caves.gd` exit 0; `smoke_caves` 14 PASS exit 0; regressions `smoke_underground` 14 / `smoke_vegetation` 21 / `smoke_terrain` 13 / `smoke_world` 39 / `smoke_mesher` 4 / `smoke_border_mesher` 8 PASS; boot exit 0.
- **Next:** P2-06 independent review verdict, then P2-07 (radius-based load/unload).

## 2026-12-02 — Cycle P1-I6+P2-01: Phase 1 accepted 18/100 (verified headless exit 0, smoke_mesher 4 PASS, windowed gameplay). P2-01 ChunkColumn+ChunkManager briefed to implementer agent; files created but runtime checks blocked — real Godot binary not on PATH; project wrapper Godot.exe is broken (Invalid wrapper executable name.). Phase 2 pending clean environment.

## 2026-12-02 — Cycle P2-02: Seamless Meshing Brief Launched
- **Phase:** Phase 2 continuation
- **Task:** P2-02 Seamless Meshing — culling at borders, neighbor updates (weight 3)
- **Briefed to:** `implementer` agent (sessionID: `ses_dcd2a7c95ffeeCq8jocrnQ3xRi`)
- **Files to create:**
  - `src/world/neighbor_check.gd` — NeighborCheck class (RefCounted), `are_neighbors()` and `get_neighbor_direction()` methods
  - `src/world/chunk_border_mesher.gd` — BorderMesher class (RefCounted), `build_border_mesh()` method using `FACE_INDICES = [0, 2, 1, 0, 3, 2]`
  - `src/world/chunk.gd` — minor add: `get_neighbor(axis, direction)` method
- **Constraints:** Do NOT touch: voxel_world.gd, main.gd, chunk.gd (core), voxel_mesher.gd, player*.gd, ui/*.gd, tests/*, docs/*, chunk_column.gd, chunk_manager.gd
- **Checks:** Require Godot 4.7.2 binary on PATH; if unavailable, all 4 checks noted as "blocked: Godot binary not on PATH" and cycle proceeds to P2-03 briefing conceptually
- **Progress:** Phase 1 complete (18/100); Phase 2 P2-01 deferred; P2-02 briefed; pending environment resolution or conceptual continuation
- **Blocker:** real Godot binary at `C:\Users\Миня\Downloads\Godot_v4.7.2-stable_win64.exe\Godot_v4.7.2-stable_win64_console.exe` not on system PATH; project `Godot.exe` wrapper is broken stub
## 2026-12-03 — Agent workflow documentation review

- **Changed:** `AGENTS.md`, `docs/agent-handbook/00-orchestrator-runbook.md`, `docs/agent-handbook/05-game-development-gates.md`, and `docs/agent-handbook/12-godot-agent-workflow.md`. Removed the duplicate changing progress snapshot; aligned commit authorization; scoped visible-game evidence to player-facing changes; added task-sized check selection, Godot thread ownership, voxel-border/streaming checks, and reproducible before/after performance measurement. Pinned Godot CLI/performance/thread-safety references to the project's Godot 4.7 documentation.
- **Preserved:** pre-existing unrelated worktree changes. The two handbook detail pages already had uncommitted runtime-evidence additions before this task; retained them.
- **Checks:** `git diff --check` reported no whitespace errors. No Godot/game tests run (documentation-only change).
- **Progress:** product progress unchanged at 45/100. Start timestamp not recorded; close timestamp 2026-12-03 10:57:43 UTC; cycle duration not recorded.
- **Next:** continue the currently active project task in `PROJECT_STATE.md`.

## 2026-12-03 - Cycle D46: Phases 4-7 tasks enumerated

- **Changed:** `docs/voxel-sandbox/03-roadmap.md` (Phase 4-7 tables + acceptance, summary table statuses), `log/report-data.js` (21 tasks P4-01..P7-06 with `not-started`, `taskIds` for p4-p7, phase summaries, cycle `c-d46`), `docs/DECISIONS.md` (D46), `docs/PROJECT_STATE.md`, `docs/WORK_LOG.md`.
- **Why:** the living report said "phase tasks are not yet described in the roadmap" for Phases 4-7. The user asked for unstarted tasks to be documented, not only reserved weights.
- **Weights:** P4 = 3+2+3+2+2 = 12; P5 = 3+2+3+3+3 = 14; P6 = 2x5 = 10; P7 = 1x6 = 6. Phase sums still 18+20+20+12+14+10+6 = 100; accepted stays 45/100.
- **Checks (orchestrator-run):** harness `ALL CHECKS PASS` (phases=8 tasks=67 cycles=5; 45/100; cycle minutes 100 = projectTotal 100); `cscript //E:JScript log\report-data.js` parse OK (only `window is undefined`). `log/index.html` viewer not opened this cycle - `not run`.
- **Progress:** 45/100 unchanged (doc-only cycle, acceptedWeight 0).
- **Time:** start `2026-12-03T13:06:49Z` -> close `2026-12-03T13:09:16Z` = 2 min 27 s.
- **Next:** B-20b - seed fields and rebuild button in the ESC panel.

## 2026-12-03 - Cycle c-tpl: cycle-report template in log/

- **Changed:** `log/CYCLE_TEMPLATE.md` (new empty cycle template: the object for `cycles`, field rules, closing checklist), `log/OPENCODE_REPORT_INSTRUCTIONS.md` (§4.3 links it), `log/report-data.js` (cycle `c-tpl`, `coveredCycles`), `docs/DECISIONS.md` (D47), `docs/PROJECT_STATE.md`, `docs/WORK_LOG.md`.
- **Why:** the user asked for the report template that goes into the log. The cycle's fields were scattered across the schema, the handbook block and the viewer, so a new empty template removes the guesswork without inventing data.
- **Checks (orchestrator-run):** harness `ALL CHECKS PASS` (phases=8 tasks=67 cycles=6; 45/100; cycle minutes 100 = projectTotal 100); `cscript //E:JScript log\report-data.js` parse OK (only `window is undefined`). `log/index.html` viewer not opened this cycle - `not run`.
- **Progress:** 45/100 unchanged (doc-only cycle, acceptedWeight 0).
- **Time:** start stamp not recorded (pre-compaction); close `2026-12-03T13:23:08Z`; span `not recorded`, not estimated.
- **Next:** B-20b - seed fields and rebuild button in the ESC panel.

## 2026-12-03 - Cycle c-p5-cow: cow mob (spawn, AI, skin, meat drop)

- **Changed:** `src/data/mob_type.gd` (new `MobType` resource: health, speeds, timers, drop range), `src/data/mobs/cow.tres` (new cow config), `src/data/items/meat.tres` (new item), `src/mobs/cow.gd` (new code-built cow: 16 mesh parts, capsule collider, gravity 18, wander timer, flee from the hit point, death guard, 1-2 meat), `src/world/mob_spawner.gd` (new: group `mobs`, herd of 3 near the player on the loaded surface, despawn beyond 48 m, top-up to 6 one per 4 s, read-only world), `src/core/item_registry.gd` (meat is the 3rd item), `src/world/item_drop_manager.gd` (`tint` parameter and `numeric > 0` block-colour guard), `src/main.gd` (spawner created after drops), `src/player/block_interaction.gd` (LMB on a mob calls `take_hit`, the block is not broken/placed), `tests/smoke_items.gd` (3 items, 23 PASS), `tests/probe_mob.gd` (new, 52 assertions), `docs/plans/P5-cow-brief.md`, `log/report-data.js` (cycle `c-p5-cow`, phase 5 5/14, 52/100), `docs/DECISIONS.md` (D56), `docs/voxel-sandbox/03-roadmap.md` (P5-01/P5-02 done), `docs/PROJECT_STATE.md`, `docs/WORK_LOG.md`.
- **Why:** the user asked for a cow mob with spawn, AI, skin and drops. Phase 5 was queued behind Phase 3, so this slice ran ahead of the plan at the user's request (P5-01 W3 + P5-02 W2 = 5 points).
- **Checks (orchestrator-run):** `probe_mob` 52 PASS exit 0, run twice on independent seeds; `smoke_items` 23 PASS exit 0; `probe_drops` 26 PASS exit 0; `smoke_inventory` 14 PASS exit 0 (pre-existing exit-time leak error); boot `--quit-after 120` exit 0 with 0 `SCRIPT ERROR`/`ERROR`/`WARNING` under the grep filter. The orchestrator found and fixed a product defect before acceptance: the meat cube was fully transparent because `numeric = 0` resolved to the air block colour `Color(0,0,0,0)`; `spawn_drop` now uses the caller `tint` unless `numeric > 0` and the block exists, and the probe gained 8 tint/stone-colour assertions (44 -> 52 PASS).
- **Review:** `reviewer` `ses_dc26adf07ffer4ODVs1EFXctcy` = **accepted**, no blocker/major; minors: the flee check accepts any 0.2 m displacement (brief-sanctioned OR), the capsule is narrower than the visible skin, a spawn can touch a neighbouring wall (self-heals); nits: a tautological `duplicate() == duplicate()` check and `CowScript` naming.
- **Progress:** 47/100 -> 52/100 (acceptedWeight 5); Phase 3 stays 9/20; Phase 5 0/14 -> 5/14.
- **Time:** start stamp not recorded (pre-compaction); close `2026-12-03T20:47Z`; span `not recorded`, not estimated (the cycle record has no `time` block, so project time totals stay 189 min).
- **Next:** P3-05 - data-driven crafting: the grid and recipes in the inventory.
