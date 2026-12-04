# 03 — Roadmap

Stable task IDs and weights. **Weights are the only source of the readiness percentage**; a task is accepted only when its criteria and checks are met. Progress = Σ accepted weights / 100; the denominator changes only with an explicit reason reference.

## Summary

| Phase | Name | Weight | Status |
|---|---|---:|---|
| 1 | Playable prototype | 18 | accepted — 18/18 |
| 2 | Procedural world | 20 | accepted — 20/20 |
| 3 | Game systems | 20 | in progress - 16/20 |
| 4 | Survival | 12 | not started — tasks defined (D46) |
| 5 | Living world | 14 | in progress — 5/14 (P5-01/P5-02, c-p5-cow) |
| 6 | Building expansion | 10 | not started — tasks defined (D46) |
| 7 | Polish | 6 | not started — tasks defined (D46) |
| | **Total** | **100** | **59/100 (59%)** |

## Visible increments — execution order

Every step ends with something you can see and check in-game. The backlog steps run **before** the remaining Phase 3 tasks so the world fills visibly. A data-only task ships together with its visible slice.

| # | Step | What appears | How you check it |
|---:|---|---|---|
| 1 | **B-02a** ✅ | real generated terrain replaces the flat legacy chunk (one column, walkable) | launch the game: terrain has height, break/place works |
| 2 | **B-02b** ✅ | columns load around you as you walk | walk ~40 m: new terrain appears, no holes; screenshot |
| 3 | B-01 cave entrances | caves open onto the surface | find a hole, walk in, see a cave |
| 4 | B-03 tree parity | trees where they should be | walk: trees at non-centre cells in the streamed world |
| 5 | P3-02 + P3-03 inventory + hotbar HUD | 9-slot bar with item counts and selection | break a block, see the count; 1–9/wheel selects |
| 5a | **B-10** tree density + clearings | fewer trees, open clearings and sparse groves | **accepted 2026-12-03 (D39)** — clearings + groves visible in `tests/shot.png` |
| 5b | **B-11** block textures | every block shows a 16×16 pixel texture | look at grass, dirt, stone, wood, leaves and ore |
| 6 | P3-04 drops → pickup | a broken block becomes an item you collect | break, walk over it, count increases |
| 7 | **P3-06** ✅ tools | mining speed and durability | **accepted 2026-12-04 (D58)** — hold the button on stone with a pickaxe: the break takes ~0.75 s instead of an instant hit, the pickaxe loses one durability per break, and a proportional wear bar under the slot shrinks; without a tool stone stays slow. Automated proof: `probe_mining_flow` 27 PASS (real hold loop on `main.tscn`) + `probe_mining` 62 PASS; windowed `capture_mining` prints `FRACTION=0.5` and saves `tests/shot_mining.png` 1280x720 |
| 8 | P3-05 crafting | craft a tool from materials | open crafting, combine, receive the item |
| 9 | P3-07 save/load | your edits persist | place blocks, quit, relaunch, blocks remain |

P3-01 (items/registry, in flight now) is groundwork for steps 5–9 and has no visible slice of its own.

B-05 (unload far columns) has no visible slice of its own either: the manual check is to fly 30+ chunks out and back and watch the frame time stay flat instead of degrading; edits made in far columns are gone after the rebuild (D41). Automated proof is `probe_unload` + `probe_collision`.

Flight hover (B-07 update) has no visible slice of its own: the manual check is to press V, hold Space, release it and watch the player hold altitude instead of sinking; Shift must still descend. Automated proof is `probe_flight` (8 PASS).

Shadow-distance slider (B-08 update, D42) has no visible slice of its own: the manual check is to press ESC, drag the shadow slider between 1 and 16 chunks and watch the shadowed horizon grow and shrink live while the label shows «N chunks (M m)». Automated proof is `probe_shadows` (10 PASS, drives the real slider value).

Border canopy (B-09, D43): walk up to a tree whose trunk stands within one block of a chunk border. Its leaves must continue across the border into the neighbouring terrain as one crown; before this change a stray leaf patch appeared on the opposite edge of the same chunk. Automated proof: `smoke_vegetation` `_test_border_spill()` plus the boot log line `[chunkworld] planted (x, z)` and `smoke_jobs` "a worker job plants no wood or leaves".

Held block in the hand (B-19, D44): break a block and the selected slot shows it as a shaded isometric cube in the bottom-right corner, its top brighter than the two sides; an empty slot or the `stick` shows nothing. Automated proof: `smoke_held` (10 PASS), and the windowed `capture_held` prints `HELD=true COLOR=[0.631 / 0.451 / 0.319]` and saves `tests/shot_held.png` (1280x720, cube bbox x 1045..1156 / y 445..566).

World reseed (B-20a, D45) has no visible slice of its own: `ChunkWorld.rebuild_seed(new_seed, around)` has no caller in the scene yet, so nothing on screen changes. Automated proof: `probe_seed` (12 PASS — a finished job leaves no old-seed column, the fresh 3x3 mounts synchronously with the new terrain, the surface returns after a second reseed with seed 123456 and the old seed restores its surface). It is visible since B-20c wired the ESC rebuild button (done 2026-12-03).

Seed fields + rebuild button (B-20b, D50): press ESC, type a new world seed or a new trees/caves seed, press "Rebuild world" — the streamed terrain regenerates around the player, the world seed keeps the ground shape, the trees/caves seed changes only trees, caves and underground blocks, and the fields show the applied values. Automated proof: `probe_features_seed` (13 PASS — the world seed is unchanged by a features reseed, the features seed is applied, only the 3x3 mounts, the vegetation-free surface is identical for both features seeds, at least one subsurface block changes, the default features seed returns and the two-argument calls keep the old behaviour); a bad integer shows "seeds must be whole numbers" and leaves the world alone. Visual proof: `tests/capture_settings.gd` (windowed) saves `tests/shot_settings.png` and prints `ERR=0`. Known: `surface_y_at`/`get_surface_y()` include the tree canopy (pre-existing), so a features reseed can move that value — B-20c re-spawn must not rely on it alone.

ESC rebuild wiring (B-20c, D50 umbrella): press ESC, change a seed, press "Rebuild world" — the player lands on the regenerated surface instead of falling through, and the camera keeps working. Automated proof: `probe_rebuild_wiring` (14 PASS — the HUD emits `rebuild_requested`, `main.gd` forwards both seeds to `rebuild_seed` and re-spawns on the new surface) plus boot `--quit-after 600` exit 0.

Edits surviving a trip (B-22, D52) has no separate visible slice; the manual check is to break/place a block, fly 30+ chunks away and back — the edit is still there, and a world reseed deliberately clears the journal. Automated proof: `probe_edit_persistence` (13 PASS).

The living log page (B-25/B-26, D53/D54) is a docs/UI slice: open `log/index.html` — the status block under the goal shows previous/current/next in that order, a click on the previous line opens the history dialog, and after an agent call only the new "Сейчас" line is stored. Automated proof: the report-schema harness (`ALL CHECKS PASS`, `status=yes mojibake=0`) plus the sandbox `--status-only --check-only` run (exit 0, nothing written).

## Phase 3 — Game systems (20)

From the brief ("инвентарь, крафт, инструменты, печь, сохранение мира") and `05-data-model.md` (`ItemType`, `Recipe`, save schema). Sum 20; the furnace block/UI is deferred (B-04), the `cook_time` station logic is in P3-05.

| ID | Task | W | Status |
|---|---|---:|---|
| P3-01 | `ItemType` resource + item registry | 2 | groundwork verified — accepted with P3-02/P3-03 (D28) |
| P3-02 | Inventory: slots, hotbar range, stacks | 3 | accepted 2026-12-03 (D36) |
| P3-03 | Hotbar bound to the inventory | 2 | accepted 2026-12-03 (D36) |
| P3-04 | Mining drops → pickup | 2 | **Done 2026-12-03 (D55):** `ItemDropPool` (pure, 256 drops, radius 1.25 m, height 1.5 m, fall 8 m/s, rest 0.35 m) + `ItemDropManager` (0.3 cube coloured by `BlockRegistry`, sync, free + `Inventory.add_item`); `_try_break` spawns instead of adding directly; `probe_drops` 26 PASS. Follow-up: the break → spawn wiring is proven only transitively (boot + group). |
| P3-05 | Data-driven crafting (`Recipe`, stations, `cook_time`) | 4 | **Done 2026-12-04 (D57):** `Recipe` resource (`station`, 9-cell `pattern`, `output_item_id`, `output_count`, `cook_time`) + `stick_from_stone.tres` (2 stone -> 1 stick); `RecipeRegistry` preloads; `CraftingScript` is a pure engine (exact pattern + station gate, exact slot consumption, stack-size add); 3x3 grid panel on E, result button; `probe_crafting` 40 PASS. Deferred: shaped offsets/trim and `cook_time` use (B-04). |
| P3-06 | Tools: kind, tier, mining speed, durability | 3 | **Done 2026-12-04 (D58):** `BlockType.hardness`/`tool_kind` (grass 0.6 shovel, dirt 0.5 shovel, stone 1.5 pickaxe, wood 1.2 axe, leaves 0.2 axe, ore 3.0 pickaxe); `ItemType.tool_kind`/`tool_tier` (`@export_range(0, 4)`)/`max_durability`; `MiningRules` = `max(hardness, 0.05) / (1 + tier)` and wear only for the matching tool kind; `MiningState` accumulates seconds and resets on an aim change; hold-to-mine in `block_interaction.gd` with the hotbar slot latched at `_begin_break`; per-slot `Inventory._durability` (pickaxe 60) and a proportional wear bar in the HUD; `pickaxe.tres` item + 3 stone + 2 stick recipe. `probe_mining` 62 PASS, `probe_mining_flow` 27 PASS, windowed `capture_mining` `FRACTION=0.5` + `tests/shot_mining.png`. Follow-ups: B-27 (probe false-green exits), B-28 (bar width not asserted), B-29. |
| P3-07 | Save/load world + player + inventory | 4 | not started |

## Phase 4 — Survival (12)

From the brief ("Выживание: здоровье, голод, урон, смерть/возрождение, цикл дня и ночи") and the save schema (`time_of_day`, player position). Sum 12; hostile-mob damage arrives with Phase 5, so Phase 4 ships one environmental damage source (falls). Task weights are fixed by D46; the 100-point denominator is unchanged.

| ID | Task | W | Status |
|---|---|---:|---|
| P4-01 | Health model and `damage()` API | 3 | not started |
| P4-02 | Fall damage | 2 | not started |
| P4-03 | Hunger, saturation and eating | 3 | not started |
| P4-04 | Death screen and respawn | 2 | not started |
| P4-05 | Day/night cycle | 2 | not started |

Acceptance per task (accepted only when its checks pass):

- **P4-01:** health is clamped by `Player.damage(amount)` and the HUD draws matching hearts; a headless smoke test drives damage/heal/clamp and the boot log stays clean.
- **P4-02:** a fall from 8 blocks costs health on landing and a 2-block drop costs none; a probe over a generated column plus a manual fall.
- **P4-03:** hunger drains with movement and eating restores it only for an item whose `ItemType` carries a positive food value (new field with a safe default, per the data-evolution rules); the HUD hunger bar rises; a manual eat + probe.
- **P4-04:** at zero health a death screen appears; respawn puts the player back on the surface with the world intact; a probe of the respawn position plus a manual death/respawn.
- **P4-05:** `time_of_day` advances at a fixed rate, drives the sun rotation and ambient light, and is written to the save (it is already in `05-data-model.md`); manual check of a shortened day/night cycle.

## Phase 5 — Living world (14)

From the brief ("Животные и враждебные мобы с AI и добычей") and the extensibility table (a mob = scene + config + behaviour, without changing the world). Sum 14.

| ID | Task | W | Status |
|---|---|---:|---|
| P5-01 | Mob base, `MobType` config, spawn/despawn | 3 | done (c-p5-cow) |
| P5-02 | Passive animals: wander, flee, drop meat | 2 | done (c-p5-cow) |
| P5-03 | Hostile mobs: night/cave spawn, chase, attack | 3 | not started |
| P5-04 | Terrain-aware mob AI | 3 | not started |
| P5-05 | Mob drops and combat integration | 3 | not started |

Acceptance per task:

- **P5-01:** a mob is a scene plus a `MobType` resource (no behaviour branch in world code); it spawns on solid ground in a loaded column near the player and despawns beyond the stream radius; a smoke test asserts spawn/despawn and the world bytes are unchanged.
- **P5-02:** an animal wanders, flees when hit, and drops meat through the P3-04 pickup; a probe of flee direction and drop count plus a manual check.
- **P5-03:** a hostile mob spawns in a dark/cave cell at night and chases the player within its radius; a probe of the spawn gate and chase distance plus a manual night check.
- **P5-04:** mobs walk on the voxel surface, avoid walking off a cliff (or take fall damage), and pass a gap only if their config allows it; a probe over generated columns.
- **P5-05:** a tool hit damages the aimed mob and a dead mob yields its drops into the inventory; a probe of hit/drop; depends on P3-04/P3-06.

## Phase 6 — Building expansion (10)

From the brief ("двери, сундуки, заборы, лестницы, полублоки, механизмы, фермерство"). Sum 10; each task adds data plus the matching collision/mesh path instead of a special case per block.

| ID | Task | W | Status |
|---|---|---:|---|
| P6-01 | Slabs and stairs | 2 | not started |
| P6-02 | Doors and fences | 2 | not started |
| P6-03 | Chests and containers | 2 | not started |
| P6-04 | Mechanisms: lever, pressure plate, signal | 2 | not started |
| P6-05 | Farming: tilled soil, crop stages, harvest | 2 | not started |

Acceptance per task:

- **P6-01:** a slab occupies half a cell and a stair a stepped collision; the mesher emits the smaller shape; a probe of collision and mesh bounds plus a manual walk.
- **P6-02:** a door is two blocks tall and opens/closes with its collision; a fence connects to its neighbours; a probe of the connection set plus a manual check.
- **P6-03:** a chest has a fixed slot table, opens a UI, and its contents go into the save delta (schema extended with containers); a probe of store/take.
- **P6-04:** a lever toggles a signal that a pressure plate can also emit, and at least one consumer (door or lamp) reacts; a probe of the signal state.
- **P6-05:** tilled soil holds a crop whose growth follows `time_of_day` and harvesting yields the seed/food item; a probe of the growth stages.

## Phase 7 — Polish (6)

From the brief ("звук, освещение, настройки, главное меню, стабильная производительность") and the G5 budgets. Sum 6; each task closes one polish axis and its gate.

| ID | Task | W | Status |
|---|---|---:|---|
| P7-01 | Block break/place sounds | 1 | not started |
| P7-02 | Footsteps and ambient sound | 1 | not started |
| P7-03 | Lighting pass | 1 | not started |
| P7-04 | Settings screen and persisted options (B-17) | 1 | not started |
| P7-05 | Main menu | 1 | not started |
| P7-06 | Stable performance gate | 1 | not started |

Acceptance per task:

- **P7-01:** break and place each play a distinct sound on the client action, not on load; a probe of the sound triggers plus a manual check.
- **P7-02:** footsteps follow the surface type and an ambient bed loops without clicks; the settings screen can mute both.
- **P7-03:** day/night light and the shadow horizon stay coherent at the stream radius; a screenshot at day and night for the eye, with profiler numbers as the proof of cost.
- **P7-04:** the ESC settings (render/shadow radius, sensitivity, sound) persist across restarts via `ProjectSettings` or a config file; a probe of a write/reload round trip plus a manual restart.
- **P7-05:** a main menu (Play/Settings/Quit) replaces the direct scene start; a manual check of each button.
- **P7-06:** the G5 budgets hold - FPS >= 60 in the stream radius, generation <= 4 ms, meshing <= 6 ms, main-thread mount <= 2 ms per section, memory flat after unload - measured with the Godot profiler and `Performance.get_monitor`.

## Phases 1–2 — accepted

- **Phase 1 (18):** P1-01 2 · P1-02 2 · P1-03 3 · P1-04 3 · P1-05 1 · P1-06 2 · P1-07 2 · P1-08 3.
- **Phase 2 (20):** P2-01 3 · P2-02 3 · P2-03 3 · P2-04 2 · P2-05 2 · P2-06 2 · P2-07 2 · P2-08 2 · P2-09 1.

## Backlog (unscored, outside the 100-point denominator)

| ID | Task | Note |
|---|---|---|
| B-01 | Cave entrances and long connected cave systems | **Done 2026-12-03:** frequency 0.035 long systems and dirt/grass shafts where a cave reaches the surface (D34); `smoke_caves` 20 PASS. |
| B-02 | Wire the generated world into the scene | **Done (2026-12-02):** B-02a `ChunkWorld` in the scene, B-02b1 peak spawn with sky, B-02b3 break/place persist with section-level remesh, B-02b2 player-driven streaming (D29, D30, D31). |
| B-05 | Unload far columns | **Done 2026-12-03 (D41):** `ChunkWorld.update_streaming()` frees columns beyond `max(stream_radius, collision_radius) + 1` (at most 12 per update), clearing collision and `ChunkManager` entries first; `probe_unload` 11 PASS, `probe_stream` 6 PASS. Edits inside unloaded columns are lost until save/load (P3-07) — accepted temporary compromise. |
| B-07 | Flight toggle (V) | Done 2026-12-02: `Player.flying` + `set_flight()`/`toggle_flight()`, action V; gravity off, Space up, Shift down (D32, `probe_flight` 6 PASS). **Hover done 2026-12-03:** with no vertical input `velocity.y` damps to 0 at `fly_accel`, `fly_gravity` removed (D33 amended, `probe_flight` 8 PASS). |
| B-08 | Movement feel: inertia, coyote time, jump buffer | Done 2026-12-02: acceleration/friction via `move_toward`, clamped fall speed, fresh-press jump with 0.1 s coyote / 0.12 s buffer (D33, `probe_physics` 12 PASS). |
| B-06 | Faster meshing / LOD for radius 10–20 | **Partial (2026-12-02):** packed-array meshing, direct block writes and nearest-first queue cut a column from 148 to 41 ms (~14 columns/s). Still needed for immediate radius 10–20: LOD/far-terrain simplification, because the main-thread mount is now the limiter. |
| B-03 | Non-centre tree planting | **Done 2026-12-03:** the job planted every `should_plant` cell of its column (D25 update). Superseded by D43: planting moved to the main thread, where `populate_column` still covers every `should_plant` cell; `smoke_jobs` 10 PASS. |
| B-04 | Furnace block + UI | P3-05 ships the station logic only. |
| B-09 | Per-column canopy wrap in `WorldJob` | **Done 2026-12-03 (D43):** `WorldJob.run()` no longer plants; `ChunkWorld` plants on the main thread once the 3×3 is mounted, through `ChunkManager.set_block_world`, and remeshes only the touched sections; `smoke_jobs` 10 PASS, boot 19 `[chunkworld] planted`, `smoke_vegetation` 29 PASS. |
| B-10 | Tree density and tree-free areas | **Done 2026-12-03 (D39):** `TREE_CHANCE_PERCENT` 2 + grove/clearing noise (`density_percent` 0/1/2); `probe_trees` 772 wood, 0 hanging; `smoke_vegetation` 29 PASS. |
| B-11 | Block textures | **Done 2026-12-03 (D40):** one 7 x 16 procedural atlas, UVs per face corner with a half-texel inset, nearest filtering; `smoke_textures` 14 PASS. Gaps: B-13/B-14. |
| B-12 | `hash_at` lattice bias | For `x, z` multiples of 16 the hash is always 7 (mod 16), so column origins can never spawn a tree (1/256 cells). Pre-existing P2-04; found while fixing the V-2 density test. |
| B-13 | Greedy mesher has no UVs | `VoxelMesher.build_mesh_greedy` emits no `ARRAY_TEX_UV`, so a greedy mesh is untextured; only the profiler and tests use it today (V-3 review). |
| B-14 | Legacy `VoxelWorld.rebuild()` is untextured | The single-chunk legacy path has no atlas material; it is not rendered by the scene (V-3 review). |
| B-15 | Tighten `probe_flight` | The probe has no collider (no floor-hover case) and never asserts a Shift-hold descent; the hover tolerance converges in ~5 of 120 frames, so any damping above ~1.25 units/s passes (B-07 review nit). |
| B-16 | Flying respawn guard | The flying arm returns before the `global_position.y < -10` respawn check, so descending below y=-10 while flying never respawns. Pre-existing; found in the B-07 review. |
| B-17 | Shadow setting is not persisted | `voxel/shadow_chunks` is read once at boot and never written back, so a slider change is lost on restart (default 6). The 1..16 bound is duplicated in `src/main.gd` and the HUD slider; a shared constant would keep them in sync. Found in the B-08 review. |
| B-18 | Canopy of a neighbour is not replanted after its reload | `_unload_column` clears `_vegetation_done` only for the unloaded column. If A is planted (its crown spills into B) and B later unloads and remounts, A is still flagged done, so the part of A's crown inside B stays missing (a visible leaf strip). Smallest fix: also erase the flag for the 8 neighbours of the unloaded column. Needs the runtime harness to verify (`ChunkWorld` cannot run from `--script`). Found in the B-09 review. |
| B-19 | Held block in the hand | **Done 2026-12-03 (D44):** the HUD draws the selected block as an isometric cube in the bottom-right (3 `Polygon2D` faces, top `lightened(0.18)`, sides `darkened(0.18)`/`darkened(0.42)`), hidden for an empty slot and `stick`; `smoke_held` 10 PASS, `tests/shot_held.png` 1280x720. |
| B-20a | World reseed `rebuild_seed` | **Done 2026-12-03 (D45):** `ChunkWorld.rebuild_seed(new_seed, around)` waits its own jobs, unmounts every column, bumps the collision sentinel, rebuilds the 3x3 with the new terrain seed and re-syncs collision; named `rebuild_seed` because the parent `rebuild() -> void` blocks an overload; `probe_seed` 12 PASS. No caller yet. |
| B-20b | Seed fields + rebuild button in the ESC panel | **Done 2026-12-03 (D50):** "World seed" and "Trees/caves seed" `LineEdit`s plus a "Rebuild world" button at the end of `_build_settings()`; the handler validates integers, rebuilds around the viewport camera, refreshes both fields and shows a message. `ChunkWorld` carries `features_seed` and `rebuild_seed(new_seed, around, new_features := -1)`; `WorldJob` gets an optional third parameter and hands the features seed only to `UndergroundScript`/`CaveScript`, while `TerrainScript` stays on the world seed. `probe_features_seed` 13 PASS, `tests/shot_settings.png` 1280x720; the old two-argument calls keep compiling. Known: `surface_y_at`/`get_surface_y()` include the tree canopy (pre-existing), so a features reseed can move them — note for B-20c. |
| B-20c | `main.gd` calls `rebuild_seed` | **Done 2026-12-03 (D50 umbrella):** the ESC "Rebuild world" button emits `rebuild_requested` from `src/ui/hud.gd`; `src/main.gd` connects it to `ChunkWorld.rebuild_seed(new_seed, camera, features_seed)` and re-spawns the player on the new surface through `_respawn_on_surface` (a dedicated surface query, not `surface_y_at` with the canopy). `tests/probe_rebuild_wiring.gd` 14 PASS, boot `--quit-after 600` exit 0 with no `SCRIPT ERROR`. Follow-up: the trees/caves seed is still a number field, not a slider. |
| B-22 | Player edits survive unload/remount | **Done 2026-12-03 (D52):** `ChunkWorld` keeps an in-memory `_edits` journal (column cell -> block id); `_record_edit` runs before every player write, `_apply_edits` replays it after a column mounts, and `_mount_column_from_job` re-applies the 3x3 entries, so a rebuild keeps broken/placed blocks; `rebuild_seed` clears it deliberately. `probe_edit_persistence` 13 PASS. On-disk save stays P3-07. |
| B-23 | Seed-test flake | **Done 2026-12-03:** `tests/probe_features_seed.gd` no longer samples a random column for the changed-block check; a deterministic set is walked instead. 13 PASS in three consecutive runs. |
| B-24 | Report file restored + double-encoding guard | **Done 2026-12-03 (D51, E-11/E-12/E-13):** `log/report-data.js` was double-encoded once (UTF-8 read as CP1251) and is restored; `log/append_cycle.js` now counts U+FFFD and CP1251 artifacts in the report and the pending file before any read/write and exits `2` leaving the files untouched. Schema harness `ALL CHECKS PASS` (`status=yes mojibake=0`). |
| B-25 | Status block under the goal + history dialog | **Done 2026-12-03 (D53):** `log/index.html` renders `#status-block` (previous/current/next, previous muted) under `#goal-text` behind a 1px divider, hidden when empty; a click on the previous line opens a read-only `statusHistory` dialog. Browser check: 0 console errors. |
| B-26 | Status refresh after every agent call; history only "Сейчас" | **Done 2026-12-03 (D54, E-13):** `log/append_cycle.js --status-only` rewrites the three `status` strings from `PENDING_STATUS` and appends `{at, current}` to `statusHistory`; `clearPendingStatus` now finds the matching `}` and `;` instead of replacing only the opening line (it used to leave a broken `pending-cycle.js`). Sandbox `--status-only --check-only` exit 0, real run exit 0, history +1, `PENDING_STATUS` null, `PENDING_PREVIEW` intact. |
| B-27 | `probe_mining_flow` false-green exits | **Done 2026-12-04 (c-p3-06f):** both early exits record a failure first (`FAIL: the mounted scene carries every node the flow probe needs` / `FAIL: three verified stone cells are available`), and `KAKA_PROBE_FLOW_BLOCK=1` forces the `BLOCKED` branch: that run prints `FLOAT_BLOCK=1`, one `FAIL:` and exits 1, while the normal run keeps 27 PASS and `FLOAT_BLOCK=0`. |
| B-28 | Wear-bar width is not asserted | **Done 2026-12-04 (c-p3-06f):** `probe_mining` holds `hud._slot_bars[8]` and asserts the drawn width against `frac * (slot - 8)` — hidden at 0, `BAR slot=48 width=20` at 0.5, `width=30` at 0.75, and monotonic growth; 67 PASS. |
| B-29 | `append_cycle.js` does not maintain `time.projectTotal` | `log/OPENCODE_REPORT_INSTRUCTIONS.md` says the script updates `time.projectTotal`, but `grep projectTotal log/append_cycle.js` finds nothing, so the total drifts from the sum of cycle minutes (189 vs 389 after `c-p3-06`) and has to be fixed by hand. Found at the P3-06 close. |
| B-30 | Mined blocks yield nothing; a worn tool vanishes silently | `_complete_break` spawns a drop only for blocks that map to an item (`stone`, `wood`, ...; grass/dirt/leaves map to nothing useful) and `Inventory.damage_tool` clears the slot at 0 durability with no message. Product decisions, not defects; both wait for the survival phase (P4) or an explicit request. |
