# Brief P3-06e — finish the P3-06d probe (repair, same task)

**Owner:** `implementer` (same session). **Weight:** unchanged (P3-06 continuation).
**Root cause found by the orchestrator's run of `probe_mining_flow.gd` (windowed, exit 1):**

```text
DBG planted cell=(-9, 76, -12) block=3 height=76
DBG hit2={... "position": (-8.5, 77.0, -11.5), "normal": (0, 1, 0) ...}
DBG2 b=(-9, 75, -11) block=3 ray={  }          <-- EMPTY
DBG2 state cell=(-9, 76, -12)
DBG2 after04 cell=(-9, 76, -12) prog=0.0          <-- reset, not a tick failure
```

So `_state.tick` was never called for the hold: `_process` bailed before the
accumulation. Two real causes must both be handled:

1. **The camera was embedded in terrain** for the second planted cell: it sat at
   `cell.y + 3.0` inside a hill, so `intersect_ray` started inside a collider and
   returned `{}` (Godot does not report from-inside hits). `_plant` only verified
   the planted cell, not the camera cell.
2. **The mouse mode was never set to `CAPTURED`** in the probe, so even a good ray
   would flip `_process` into `_stop_mining()`. Confirm and set it explicitly.

## Allowed files (only these)

1. `tests/probe_mining_flow.gd`
2. `tests/capture_mining.gd`

Do **not** touch `src/**` again: the latched slot, proportional bar and
`tool_tier` range are already in place and verified by re-read. No docs, no
commit, no push.

## Fixes

### `tests/probe_mining_flow.gd`

1. **Delete** every `TEMP DIAGNOSTICS` / `DBG` / `DBG2` print block. No debug
   prints may remain in the file.
2. **Selection by verified ray, not by read-back alone.** For each candidate
   `(dx, dz)` in `[[3, 0], [3, 1], [3, -1], [4, 0], [2, 1], [2, -1]]`:
   - `_plant(...)` as now; then compute the camera position the probe would use
     (`Vector3(cell.x + 0.5, cell.y + 3.0, cell.z + 0.5)`) and require
     `world.get_block(floori(cam.x), floori(cam.y), floori(cam.z)) == 0` — skip the
     candidate otherwise (the camera must not start inside a solid block).
   - `await physics_frame` twice (colliders of a fresh plant are not ray-queryable
     before a physics step — already proven for cell A), then `_aim_at(camera, cell)`
     and require `bi._ray()` to return that exact cell via `_hit_cell(hit) == cell`.
     A candidate whose ray returns a different cell or nothing is **skipped** (print
     `SKIP cand=(dx,dz) cell=... ray=...`), not failed.
   - Collect the first **3 verified** cells as A, B, C; only then run the scenarios.
     If fewer than 3 verify, print `BLOCKED: only N verified cells` plus each skip
     reason and `_finish()` with the honest count — do not fabricate PASS lines.
3. **Mouse capture:** after the scene is mounted, set
   `Input.mouse_mode = Input.MOUSE_MODE_CAPTURED` and
   `_check(Input.mouse_mode == Input.MOUSE_MODE_CAPTURED, "the probe captured the mouse for the hold loop")`.
   Do not remove the gate in `_process`.
4. Keep scenarios 1–4 exactly as they are otherwise (direct completion at 59 + one
   drop; 0.4 s hold = 59, second 0.4 s = air + 58, extra 0.8 s = no change;
   release keeps the block and 58; mid-hold `Inventory.select(1)` still wears slot 0
   to 59 and leaves slot 1 untouched). Keep `bi.reach = 2.5`, the no-`await`
   between begin/hold/completion calls, and the `_finish()` contract.

### `tests/capture_mining.gd`

Replace every bare `Inventory.` use with a local autoload handle at the top of
`_run()`: `var inventory = root.get_node("Inventory")` (the `Identifier not found:
Inventory` compile error in `--script` mode), then `inventory.clear(0)`,
`inventory.set_slot(0, &"pickaxe", 1)`, `inventory.damage_tool(0, 30)`,
`inventory.select(0)`. Keep the 120 `physics_frame` warm-up, the `CanvasLayer`
HUD lookup, `hud._refresh()`, two `process_frame` awaits, `frame_post_draw`, the
PNG save to `res://tests/shot_mining.png`, the `MINING_SHOT=... FRACTION=...`
print and the exit rule.

## Checks (report each as passed/failed/blocked/not run with exit code and the key line)

From the project root with `.\\Godot_v4.7.2-stable_win64_console.exe`:

1. `--script res://tests/probe_mining_flow.gd` (**windowed**, no `--headless`)
2. `--script res://tests/capture_mining.gd` (**windowed**, no `--headless`) — must save
   `tests/shot_mining.png` and print `FRACTION=0.5`
3. `--headless --script res://tests/probe_mining.gd` (62 PASS, unchanged)
4. `--headless --script res://tests/probe_break.gd` (5 PASS)
5. `--headless --script res://tests/smoke_held.gd` (10 PASS)
6. `--headless --script res://tests/smoke_items.gd` (23 PASS)
7. `--headless --script res://tests/probe_crafting.gd` (40 PASS)
8. `--headless --script res://tests/probe_drops.gd` (26 PASS)
9. `--headless --script res://tests/probe_mob.gd` (52 PASS)
10. `--headless --quit-after 120` (exit 0; no `SCRIPT ERROR` / `ERROR`)

Rules: one failed command may be retried once after a fix; the same command twice
unchanged means stop and report the exact blocker. Report changed paths, per-check
outcomes with key numbers, the `probe_mining_flow` PASS count, the PNG size and
`FRACTION`, deviations, and any remaining risk (no status block, no commit).
