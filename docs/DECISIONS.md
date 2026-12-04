# Decisions

> **Restored 2026-12-02.** A tooling failure truncated this file to D25. D1–D25 were rebuilt from project records (the OpenCode session database, `PROJECT_STATE.md`, `WORK_LOG.md`); bullets marked *(reconstructed)* are not verbatim. D26 is new.

## D1 — Vendor the agent handbook into the project (accepted, 2026-12-01)

- **Decision:** Copy the upstream handbook into `docs/agent-handbook/` and point `AGENTS.md` at `00-orchestrator-runbook.md`.
- **Why:** The handbook is not auto-loaded by OpenCode; a project-local copy is versioned with the project and survives offline.
- **Alternatives rejected:** Linking to the GitHub URL only (unreliable at session start); cloning with `.git` into the project (nested repository).
- **Note:** Installed from `https://github.com/BigFluffyCatOnWatermelon/agentic-software-gamedev-handbook` (main, 2026-12-01). Refresh the copy deliberately, not silently.

## D2 — Implementation runs on the local Strata coder (accepted, 2026-12-01)

- **Decision:** `implementer` uses `strata/qwen3.8-flash-next-coder-iq1_m` (provider `strata`, `http://127.0.0.1:8080/v1`).
- **Why:** User requested the local "qwen flash strata" model; this is the confirmed coder-tuned ID in the active OpenCode config.
- **Consequence:** Model calls are serial on one local server; tasks must stay small and briefs must be explicit.

## D3 — Reviewer is read-only and local (accepted, 2026-12-01; model updated by D18)

- **Decision:** `reviewer` uses `strata/strata` with `edit` and `shell` denied.
- **Why:** Independent review must not repair what it judges; no shell keeps it read-only as the install prompt requires.
- **Limitation (needs verification):** reviewer shares the same local provider family as the implementer, so review independence is weaker than a separate model. Revisit if review quality proves insufficient.

## D4 — No roadmap until requirements exist (superseded by D5, 2026-12-01)

- **Decision:** Create `PROJECT_STATE.md`, `DECISIONS.md`, `WORK_LOG.md` only; defer `ROADMAP.md`.
- **Why:** The install prompt forbids fabricating a product plan; the workspace is empty and the goal is unknown.
- **Superseded:** Product requirements arrived on 2026-12-01; the roadmap now lives in `docs/voxel-sandbox/03-roadmap.md` (D5).

## D5 — Project docs live in `docs/voxel-sandbox/` (accepted, 2026-12-01)

- **Decision:** Keep the game specification, architecture, roadmap, phase plan, data model, gates, conventions, and risks in `docs/voxel-sandbox/`. Keep the single project ledger (`docs/DECISIONS.md`, `PROJECT_STATE.md`, `WORK_LOG.md`) at `docs/` level.
- **Why:** The user asked for documentation in a separate folder; one ledger avoids two competing status files.
- **Status of code:** none yet. Documentation phase only.

## D6 — Voxel storage: 16³ sections, 128 height, byte IDs (accepted, 2026-12-01)

- **Decision:** `Chunk` stores `PackedByteArray` of 4096 bytes; index `x + z*16 + y*256`; world height 128 → 8 sections per column.
- **Why:** Compact, cache-friendly, trivial deterministic saves of deltas; matches Minecraft-like scale without premature complexity.
- **Consequence:** Over 255 block types requires a wider storage format; treat as a future migration, not a Phase 1 concern.

## D7 — Visible-face meshing first, greedy only by measurement (accepted, 2026-12-01)

- **Decision:** Phase 1–2 mesher emits only visible faces (neighbor-aware at chunk borders). Greedy meshing is a candidate optimization gated on profiler evidence.
- **Why:** Simpler correct first; avoids optimizing before a playable world exists (playable-first pillar).
- **Revisit:** if meshing exceeds the Phase 2 budget in `06-quality-gates.md`.

## D8 — Saves store string block IDs (accepted, 2026-12-01)

- **Decision:** World deltas persist as `"x,y,z": "block_id"`, with `format_version`; numeric IDs never appear in saves.
- **Why:** Renumbering blocks must not corrupt existing worlds.

## D9 — Physics raycast for targeting in Phase 1 (accepted, 2026-12-01)

- **Decision:** Use a camera ray against chunk collision (5 m) and the hit normal for placement. Voxel DDA traversal is a fallback only if edge accuracy proves defective.
- **Why:** Fewer lines, reuses existing collision, gives the normal needed for placement.

## D10 — No third-party test framework (accepted, 2026-12-01)

- **Decision:** Use `--headless` boot, `--check-only` script parsing, and a `SceneTree`-based `tests/smoke_test.gd`; manual playtest checklist for gameplay.
- **Why:** The brief forbids plugins without real necessity; headless checks cover the invariants that matter.

## D11 — Godot 4.7.2 is missing from the environment (resolved, 2026-12-01)

- **Decision:** Record the absence and keep all runtime gates `not run`; do not implement and claim verification until Godot 4.7.2 is installed.
- **Evidence:** `Get-Command godot` and standard install paths found nothing on 2026-12-01.
- **Unblock:** install Godot 4.7.2, confirm `godot --version`, then execute `04-phase-1-plan.md`.
- **Resolved (2026-12-02):** Godot 4.7.2 runs from the project root via `Godot_v4.7.2-stable_win64_console.exe` (`4.7.2.stable.official.ed1daf0bf`); all runtime gates below this point were executed with it.

## D12 — Phase 1 blocks are coloured, not textured (accepted, 2026-12-01)

- **Decision:** `BlockType` carries a `Color`; the mesher writes per-vertex colours (with cheap per-face shading) and the mesh material uses `vertex_color_use_as_albedo`. The `assets/atlas.png` + UV path from `04-phase-1-plan.md` is deferred.
- **Why:** Proves breaking/placing without generating or licensing a texture atlas, and removes an entire class of UV/seam bugs from the first playable build.
- **Consequence:** Step 5 of Increment II in `04-phase-1-plan.md` (generated texture atlas + UV path) is deferred to a later increment. *(reconstructed)*

## D13 — Mesher takes a colour palette argument (accepted, 2026-12-01)

- **Decision:** `VoxelMesher.build_mesh(chunk: Chunk, palette: Array[Color]) -> ArrayMesh` receives the palette; it does not read `BlockRegistry`.
- **Why:** Keeps the mesher free of autoload dependencies, so it is testable from a `SceneTree` script without a running game, and keeps data/presentation separated.
- **Consequence:** `VoxelWorld` builds the palette from `BlockRegistry` and passes it in.

## D14 — Godot `.godot/` cache and `.uid` files are project artefacts (accepted, 2026-12-01)

- **Decision:** Keep `.godot/` ignored by `.gitignore`; keep generated `*.uid` sidecars as normal Godot 4.7 files.
- **Note:** `class_name` types are only resolvable after a cache/import pass. On a fresh clone run `--headless --import` before `--headless --quit`, otherwise Godot reports `Could not find type ...`.

## D15 — Placed block comes from a `BlockSelection` autoload (accepted, 2026-12-02)

- **Decision:** A tiny autoload `BlockSelection` holds `numeric_id` and emits `changed`. The HUD writes it, `BlockInteraction` reads it.
- **Why:** Keeps UI and world logic from referencing each other directly; the player script does not need a HUD reference, and the HUD does not need the player.
- **Consequence:** Autoload order in `project.godot` matters: `BlockRegistry` before `BlockSelection`.

## D16 — Face winding: Godot front faces are clockwise (accepted, 2026-12-02)

- **Decision:** `VoxelMesher.FACE_CORNERS` stays a counter-clockwise table (human-readable, derived from face normals); `FACE_INDICES` emits each quad as `[0, 2, 1, 0, 3, 2]` to reverse the winding. A face is therefore front-facing when its normal points at the camera.
- **Why:** The first integrated build rendered nothing and its collision only worked from inside: the mesh was wound counter-clockwise, which Godot treats as back-facing and culls. Vertex/index counts (`24`, `36`) were correct, so the smoke test could not catch it.
- **Consequence:** Any new geometry (greedy quads, cross-shaped plants, custom models) must keep this convention. `06-quality-gates.md` gains a visual/physics probe gate because counting tests do not prove visibility or collision.

## D17 — Only accepted gates count; a visual probe is mandatory from Phase 1 (accepted, 2026-12-02)

- **Decision:** A rendering/physics build is not accepted on `--headless` exit codes alone. Every integration cycle ends with a windowed screenshot or a physics probe (raycast/`is_on_floor`), stored under `tests/`.
- **Why:** The winding bug passed all headless gates and was invisible until a screenshot was taken.
- **Consequence:** `tests/capture_screenshot.gd` and `tests/probe_world.gd` are the probe tools; store the result under `tests/`. A headless-only cycle is not accepted for a rendering or physics change. *(reconstructed)*

## D18 — Local models: Inkling 2 Mini SQ-20 for both worker and reviewer (accepted, 2026-12-02)

- **Decision:** `implementer` and `reviewer` both run `strata/inkling-2-mini-sq-20`; `reviewer` keeps `edit`/`shell` denied. `strata/strata` is no longer served and is removed from the config.
- **Why:** The local server stopped serving `strata/strata`; the user directed both roles to the Inkling 2 Mini SQ-20 model. *(reconstructed)*
- **Consequence:** Routing and limits are unchanged from D2/D3: one writer, serial model calls, `reviewer` read-only. Model IDs must be confirmed against `/v1/models` before a brief. *(reconstructed)*

## D19 — Worker/reviewer model switched to `strata/inkling-2-mini-gsq-rco-iq3_s` (accepted, 2026-12-02)

- **Decision:** `implementer` and `reviewer` now both use `strata/inkling-2-mini-gsq-rco-iq3_s`, confirmed present in the local server `http://127.0.0.1:8080/v1/models` (only model returned at switch time).
- **Why:** User instruction to switch the local model to Inkling 2 Mini GSQ-RCO IQ3_S. `strata/inkling-2-mini-sq-20` is no longer the served ID.
- **Consequence:** Same routing/limits as D18: `reviewer` keeps `edit`/`shell` denied, briefs ≤4 files, `implementer` steps 60. Model change verified by `/v1/models`; no inference probe re-run this cycle.

## D20 — Chunk/world coordinate contract for Phase 2 (accepted, 2026-12-02)

- **Decision:** `Chunk.position` is expressed in section coordinates `Vector3i(column.x, section_index, column.z)`, not block coordinates; the vertical axis of a column is its section index (8 sections → world y 0..127). World block coordinates map to a column and a local cell with floor division (`ChunkColumn.floor_div`, `local_coord`, `world_to_column`), never bare `%`. `ChunkManager` keys columns by `Vector2i` and `get_neighbors_for(Vector3i)` returns a dictionary keyed exactly like `VoxelMesher.FACE_KEYS`.
- **Why:** Bare `%` wraps negative world coordinates to the wrong cell, and the mesher already consumes a `FACE_KEYS` dictionary, so the manager must speak the same contract instead of introducing a second neighbour format. Section-space positions keep `Chunk` free of block-scale offsets.
- **Consequence:** Consumers that place chunk nodes must multiply `chunk.position` by 16 themselves; `ChunkColumn.get_surface_y()` returns the highest solid world y, or `-1` for an empty column. `voxel_world.gd` still renders the legacy single chunk until generated columns are wired into meshed nodes (P2-03+).

## D21 — New `class_name` scripts are preloaded in headless tests (accepted, 2026-12-02)

- **Decision:** Headless tests and tooling load newly added classes with `preload("res://./x.gd")` instead of the global `class_name`. `class_name` stays in the production scripts for editor and in-game use.
- **Why:** after adding `src/world/terrain_generator.gd`, `.godot/global_script_class_cache.cfg` still listed only the 7 pre-existing classes and `--headless --quit` did not refresh it, so `--check-only`/`--script` failed with `Identifier "TerrainGenerator" not declared in the current scope` and cascading type-inference errors. Only an editor scan refreshes that cache.
- **Consequence:** `tests/smoke_terrain.gd` uses `const TerrainScript := preload(...)` plus untyped `var` (no `:=` inference from a script constant). Any Phase 2+ test that references a brand-new class must do the same, otherwise it fails for a tooling reason rather than a code defect.
- **Update (2026-12-02, verified):** `--headless --path . --import` **does** refresh `.godot/global_script_class_cache.cfg` — after adding `ItemType`, the import run registered it and `item_registry.gd` (typed `Array[ItemType]`) parsed. So run `--import` before gates that depend on a new `class_name`; the preload rule still holds for `--script` tests and for environments where the cache is cold.

## D22 — Generation passes are deterministic full rewrites, not carves (accepted, 2026-12-02)

- **Decision:** `UndergroundGenerator.apply_column()` does not read the existing column; it derives every underground cell (`y = 0..h-2`) from `(seed, x, y, z)` and writes stone or ore unconditionally. Ore uses the private hash `hash3()` (multiply/xor, `& 0x7fffffff`) at a 2% rate and only at `y >= 4`; soil at `h-1` and grass at `h` are never touched.
- **Why:** a pure function of position makes a second run byte-identical by construction (idempotent) and keeps the pass independent of chunk load order, which matters for P2-07/P2-08 where columns are generated on demand and in worker threads.
- **Consequence:** generation is a column-creation step only. Re-running it on a column a player has edited below the surface overwrites those edits, so worldgen must not be re-applied to loaded/edited columns. A later carving step (caves, P2-06) must consume generated output rather than re-running the fill. Ore registration added `src/data/blocks/ore.tres` (`numeric_id = 6`), so the registry now loads 7 blocks and the hotbar gains a 7th slot.

## D23 — Caves are sealed below the soil; entrances are deferred (accepted, 2026-12-02)

- **Decision:** `CaveCarver.carve_column()` carves only `y = MIN_CAVE_Y (1) .. h - 2`, sampling one 3D noise field in **world** coordinates (`get_noise_3d(float(world_x), float(y), float(world_z))`, frequency 0.05, threshold 0.45, FBM 2 octaves). Caves therefore never open onto the surface: dirt at `h-1` and grass at `h` are untouched, and `y=0` is never carved.
- **Why:** the P2-06 criterion is "caves (3D noise) without breaks at chunk borders", and preserving the surface keeps generation deterministic and keeps unmarked holes out of the terrain until a pass explicitly owns them. The independent review flagged as **major (product)** that sealed caves are invisible and unreachable in play, so the limitation is recorded instead of being presented as a complete cave feature.
- **Consequence:** the underground layer is not yet playable content. `B-01` in `03-roadmap.md` (unscored backlog) covers cave mouths/reachability and must be scheduled before the phase is called playable. Tests assert surface preservation and that a single cave volume crosses both column seams (`x=15/16`, `z=15/16`), plus pre-carve solidity, so a later entrance pass can relax the `h-2` bound with a visible behavioural change.

## D24 — The streamer owns only the columns it loads; unloading discards edits (accepted, 2026-12-02)

- **Decision:** `ChunkStreamer` (`src/world/chunk_streamer.gd`, `RefCounted`) tracks its own `_active` set. It claims a column only when it actually calls `ChunkManager.load_column()`; a column that was already present is left alone (never claimed, never unloaded), and a stale claim is dropped even when `unload_column()` returns `false` (the column disappeared elsewhere). Desired columns are the circle `dx² + dz² <= radius²`, ordered nearest-first with ties broken by x then z, and at most `load_budget` columns are created per `update()`.
- **Why:** ownership must be explicit so the streamer cannot delete columns created by the player (`set_block_world` auto-creates a column) or by a future save loader. Deterministic ordering keeps load order reproducible for tests and for P2-08 worker jobs.
- **Consequence:** unloading drops the column's blocks, so a player edit in an unloaded column is lost; re-entering the radius re-runs the `pipeline` callback, which is expected to be a generator. This is acceptable until save/load exists and must not be mistaken for persistence. The streamer is currently **library-only**: nothing instantiates it in `main.tscn`, the player or `ChunkManager`, so it does not affect play yet. Wiring it (and the generated world) into the scene is unscored backlog item `B-02`; the 100-point denominator is unchanged.

## D25 — WorldJob builds private objects off-thread; centre-only planting; apply_to bypasses load_column (accepted, 2026-12-02)

- **Decision:** `WorldJob` (`src/world/world_job.gd`, `RefCounted`) is one unit of background world generation. `run(palette: Array[Color])` executes on a `WorkerThreadPool` worker and touches only objects it creates itself: a fresh `ChunkColumn`, its 8 per-section `ArrayMesh`es and `surface_y`. It chains the existing deterministic passes (`TerrainGenerator.generate_column` → `UndergroundGenerator.apply_column` → `CaveCarver.carve_column` → one centre tree). The centre tree is planted only when `VegetationGenerator.should_plant(world_x, world_z)` is true at `(column.x*16+8, column.z*16+8)`. `apply_to(manager)` runs on the main thread and writes `manager.columns[column_position] = column` directly.
- **Why:** Godot 4.7 scene-tree interaction is not thread-safe, but constructing `RefCounted`/`Resource` objects off the main thread is, provided each worker touches only its own objects and shared inputs are read-only (official docs: classes/class_workerthreadpool.html, tutorials/performance/thread_safe_apis.html). Keeping generation a pure function of `(column_position, seed)` (D22) makes a background column byte-identical to an inline one. The `should_plant` gate is required so background columns match main-thread vegetation semantics instead of always carrying a tree.
- **Consequence:** two deliberate gaps are deferred, not defects of P2-08's scope ("background generation/meshing in WorkerThreadPool"). (1) The job plants only the **centre** cell, whereas the main-thread `VegetationGenerator.populate()` plants every `should_plant` cell in the column, so background and main-thread columns will differ at non-centre cells; unifying them is backlog item `B-03`. (2) `apply_to` bypasses `ChunkManager.load_column`, so the `column_loaded` signal is **not** emitted for background-built columns; the streamer/scene wiring that will consume that signal is backlog item `B-02`. The job is currently library-only (no caller in `main.tscn`), like `ChunkStreamer`; the 100-point denominator is unchanged.

## D26 — Git baseline created; the project is now a local repository (accepted, 2026-12-02)

- **Decision:** Initialize a local Git repository on branch `main`, with `.gitignore` covering `.godot/`, `*.tmp`, the local Godot binaries (`Godot_v4.7.2-stable_win64.exe`, `Godot_v4.7.2-stable_win64_console.exe`) and `*.log`, and record a baseline commit of the tracked source, tests, config and docs. Repository identity is local-only (`OpenCode Agent <agent@localhost>`) until the user sets their own; there is no remote.
- **Why:** The truncation of this file had no history to recover from (D1–D24 had to be rebuilt from project records). The handbook (`15-git-workflow.md`) makes Git the shared record of source changes and requires inspecting `git status`/`git diff` before edits; `14-orchestrator-memory-and-handoffs.md` says project memory should be under version control.
- **Consequence:** No push, tags, or release. The baseline commit (`5afb836`) predates this restoration, so the restored `DECISIONS.md` and the work-log update are a follow-up commit. Handoff reports now include branch/base commit and dirty state, and the orchestrator inspects the diff instead of relying on mtimes.

## D27 — Development-process errors get their own ledger (accepted, 2026-12-02)

- **Decision:** Record development-process errors (agent loops, lost or truncated files, false-green reports, tool misuse) in `docs/DEV_ERRORS.md` as `E-<n>` entries with symptom, cost, cause and a preventive rule; product bugs stay in the roadmap and risks files. The orchestrator appends one entry after a cycle in which an error occurred and applies the rule in the next brief.
- **Why:** the step-budget loop (E-01), the truncated `DECISIONS.md` (E-02) and overstated implementer counts (E-03) recurred because they lived only in chat history and handoff notes; one ledger makes the prevention rule enforceable.
- **Consequence:** briefs must include the applicable rules, and `PROJECT_STATE.md` points at the ledger.

## D28 — Visible increments before invisible layers (accepted, 2026-12-02)

- **Decision:** The backlog steps B-02/B-01/B-03 run before the remaining Phase 3 tasks, and every cycle ships an observable slice listed in `03-roadmap.md` → "Visible increments" (B-02a → B-02b → B-01 → B-03 → P3-02/P3-03 → P3-04 → P3-06 → P3-05 → P3-07). A data-only task is paired with its visible slice.
- **Why:** the user cannot verify "real progress" while Phases 2–3 exist only as library code — `main.tscn` still renders the legacy `VoxelWorld` (D24), so accepted test counts do not translate into anything visible.
- **Consequence:** a windowed probe (D17) becomes the normal end of any cycle with a rendering change; progress percentages no longer move without evidence the user can see.

## D29 — The scene owns a `ChunkWorld`, and boot is the gate for autoload-dependent scripts (accepted, 2026-12-02)

- **Decision:** `src/world/chunk_world.gd` (`class_name ChunkWorld`, `extends VoxelWorld`, added to group `voxel_world`) is the scene's world node. At `_ready()` it builds the 9 columns of `RADIUS 1` synchronously via `WorldJob`, installs them with `apply_to(ChunkManager)`, creates one `Node3D` per column with per-section `MeshInstance3D` + `CollisionShape3D` (vertex-colour material), and overrides `get_block`/`set_block` to go through `ChunkManager`. It extends `VoxelWorld` only so `block_interaction.gd`'s `as VoxelWorld` cast and group lookup keep working; `_ready()` does not call `super._ready()`. `src/main.gd` preloads it and spawns the player at `surface_y_at(4,4)+2` (the centre `(8,8)` sits inside the centre tree).
- **Why:** the user needs a visible world (D28), and the legacy `VoxelWorld` rendered one flat test chunk. A synchronous 9-column build is enough for this slice; streaming is B-02b.
- **Consequence:** `--check-only` is **not** a valid gate for scripts that name autoloads (`ChunkManager`, `BlockSelection`, `BlockRegistry`): it fails with `Identifier not found` because autoloads are not registered in that mode. Use `--headless --quit` (boot) as the gate for those scripts, and `--check-only` only for autoload-free scripts.

## D30 — A block edit re-meshes the existing column; worldgen never runs on an edited column (accepted, 2026-12-02)

- **Decision:** `ChunkWorld.set_block` writes through `ChunkManager.set_block_world` and re-meshes the affected data. `_build_column` (which runs `WorldJob`) is only for columns that do not exist yet (the initial 9 and later streamed columns); a block edit never re-runs worldgen.
- **Why:** `WorldJob.run` regenerates the whole column from the seed (D22), so using it after an edit silently reverted the player's break/place — the bug the user reported.
- **Consequence:** edits persist in `ChunkManager`; `tests/probe_break.gd` (5 assertions) proves a broken block stays broken and a placed block stays placed after frames.
- **Update (2026-12-02, lag):** the first fix re-meshed 5 whole columns (40 sections plus trimesh shapes) per edit and visibly lagged. `set_block` now re-meshes only the edited section, its vertical neighbour at a `y` boundary, and the matching section of a neighbour column only at an `x`/`z` boundary; `_mount_column` pre-creates 8 `MeshInstance3D` + 8 `CollisionShape3D` per column and `_remesh_section` swaps `mesh`/`shape` in place.

## D31 — Columns stream in lazily around the player; no unloading yet (accepted, 2026-12-02)

- **Decision:** `ChunkWorld.update_streaming(world_position)` maps the player to a column via `ChunkColumn.world_to_column` and, inside `STREAM_RADIUS 2`, builds the first missing column per call — one per frame, so the radius fills over ~13 frames. Columns are generated by `_build_column` (`WorldJob.run` + `apply_to`) and never unloaded.
- **Why:** incremental loading avoids a long freeze; unloading without persistence would discard edits (D24), so it waits for save/load (P3-07).
- **Consequence:** walking permanently adds columns, so memory grows with exploration; backlog item `B-05` covers unloading once edits can persist. `tests/probe_stream.gd` proves new columns after a 72 m move and terrain at the far position.
- **Update (2026-12-02, lag):** the synchronous build hitched every frame. Generation and meshing now run in `WorkerThreadPool` — one `WorldJob` at a time: `update_streaming` rebuilds the radius-2 queue each frame, starts the first missing column, polls `is_task_completed`, then `apply_to` + mount from the job's meshes on the main thread. `probe_stream` waits up to 300 frames for the far column and passes 6/6.
- **Measurement (2026-12-02):** before optimisation a column cost ~148 ms (terrain 23, underground 27, caves 6.5, mesh 90). Writing terrain/underground directly into `section.blocks` and building the mesh from packed arrays with inline neighbour checks cut it to **~41 ms** (terrain 2.7, underground 6.8, caves 5.8, mesh 26). Measured throughput at radius 10/20 is ~14 columns/s with 2 jobs (the main thread's mount per column is now the limiter), so radius 10 (317 columns) fills in ~23 s and radius 20 (1257) in ~90 s. Near columns load first (queue is distance-sorted). The stream radius is a setting: `voxel/stream_radius` in `ProjectSettings`, overridable by the `KAKA_STREAM_RADIUS` environment variable; `voxel/collision_radius` defaults to 4.

## D32 — Flight is a V-toggled creative mode (accepted, 2026-12-02)

- **Decision:** `Player` has `flying`, `set_flight()` and `toggle_flight()`; the `toggle_flight` action is **V**, registered in `InputActions`. While flying gravity is off, WASD moves horizontally at `fly_speed` 10, `jump` (Space) ascends and `sprint` (Shift) descends; toggling off restores gravity.
- **Why:** the user asked for flight on V to inspect the streaming world quickly.
- **Consequence:** flight is unscored backlog `B-07`. `tests/probe_flight.gd` (8 assertions) proves the action and V binding, the coast-up inertia, the hover (zero vertical speed), altitude hold, gravity resume and the toggle; input-driven flight itself stays a manual check.

## D33 — Movement uses acceleration and friction; holding jump keeps jumping; flight coasts (accepted, 2026-12-02)

- **Decision:** horizontal velocity moves toward the target via `move_toward` (`ground_accel` 40, `air_accel` 10) and decays with `ground_friction` 40 / `air_friction` 6; fall speed is clamped to `max_fall_speed` 30. **Holding `jump` re-jumps every time the player touches the ground** (continuous up-down), and releasing `jump` while rising halves the remaining ascent (variable height). In flight (V) horizontal and vertical velocity also use `move_toward` (`fly_accel` 30): Space accelerates up, Shift down, and with no vertical input `velocity.y` is damped to 0.0 at `fly_accel`, so releasing Space coasts upward and then hovers instead of sinking (revised 2026-12-03, `fly_gravity` removed).
- **Why:** the user asked for hold-to-repeat jumping and for inertia after flight (release Space, keep rising, then fall smoothly).
- **Consequence:** `tests/probe_physics.gd` (12 assertions) proves floor contact, repeated up-down while holding, rest after release, and ramping/decaying speed; `tests/probe_flight.gd` (8) proves the V binding, coast-up inertia, the hover (zero vertical speed and a held altitude), gravity resume and the toggle.

## D34 — Caves are long connected systems with surface entrances (accepted, 2026-12-03)

- **Decision:** `CaveCarver` samples the same world-space 3D noise at frequency 0.035 (longer features) and carves `y = 1..h-2`. If any cave cell lies in `h-3..h-2` at a surface cell, the pass also clears that cell's column from `h-3` up to `h`, opening a visible dirt/grass shaft into the cave. Carving writes directly into `column.sections[...].blocks` and accepts either a `ChunkColumn` or a `ChunkManager`.
- **Why:** the user asked for whole long cave systems with entrances; the previous sealed caves had no mouths (D23, B-01).
- **Consequence:** the surface is no longer pristine where an entrance exists — `smoke_caves` (20 assertions) requires at least one entrance, a connected shaft, entrances under 20% of surface cells, intact dirt/grass elsewhere, and excludes the entrance band (`h-4`) from border comparisons; second passes stay no-ops. B-01 is closed; tree parity (B-03) is next.

## D35 — ESC opens a settings menu with a 2..30 render-radius slider (accepted, 2026-12-03)

- **Decision:** Esc is no longer the camera's mouse toggle; `HUD` owns it. Esc shows/hides a `Settings` panel whose `HSlider` (2..30, step 1) calls `ChunkWorld.set_stream_radius` live and releases/recaptures the mouse. `player_camera.gd` no longer handles `toggle_mouse`.
- **Consequence:** the user sets the stream radius in-game; backlog `B-06` (LOD) still needed for instant radius 10-20.

## D36 — The hotbar HUD is bound to the Inventory (accepted, 2026-12-03)

- **Decision:** `src/core/inventory.gd` (pure `Node` autoload, no `class_name`) holds 36 slots; the hotbar renders slots 0..8 with item color and count; `1`-`9`/wheel select a slot; the selection drives `BlockSelection.select_block(numeric_id)` of the selected item's `place_block_id` (0 when the slot is empty or the item has no placeable block). Breaking a block yields the item whose `place_block_id` matches the broken block's id (one per break, capped by `stack_size`); placing uses `BlockSelection.numeric_id` and refuses a `<= 0` selection.
- **Why:** P3-02/P3-03 deliver the first Phase 3 visible increment (9-slot bar with item counts, break-to-count, 1-9/wheel selection) off the inventory groundwork (P3-01).
- **Consequence:** the hotbar is now an inventory window, not a block selector; `BlockSelection` becomes a view of the selected slot's placeable block. `tests/smoke_inventory.gd` (14 assertions) covers stacking/capping/removal/range; `tests/probe_break.gd` (5 assertions) covers break/place persistence; the item-drop mapping is covered by code review + `smoke_inventory`, not by an automated ray-driven probe.

## D37 - Trees plant only on real soil at the terrain height (accepted, 2026-12-03)

- **Decision:** `VegetationGenerator.planting_surface()` accepts `terrain.surface_height(x, z)` only when that cell still holds grass or dirt and the cell above it is air; otherwise `plant_tree()` writes nothing. Both vegetation paths (`populate()` and the per-cell loop in `WorldJob`) call the same gate.
- **Why:** cave entrances clear `h-3..h` (D34), so the pre-cave height stopped being ground and trunks hung over the shaft; the user reported trees floating above caves (2026-12-03).
- **Consequence:** cave-entrance columns grow no trees. `tests/probe_trees.gd` is the invariant (7x7 columns: 3353 wood blocks, 25 carved columns, **0 wood blocks with air below**, 671 tree bases on soil); `smoke_vegetation` = 24 assertions. Density and tree-free areas follow in backlog B-10; per-column canopy writes still wrap at lx/lz edges in `WorldJob` (backlog B-09, pre-existing).

## D38 - Implementer and reviewer run on Qwen3.8-Flash-Next Coder IQ1_M (accepted, 2026-12-03)

- **Decision:** `strata/qwen3.8-flash-next-coder-iq1_m` replaces `strata/inkling-2-mini-gsq-rco-iq3_s` for the `implementer` and `reviewer` subagents (`.opencode/agents/*.md`) and for the Strata default in the OpenCode config; D19 is superseded.
- **Why:** the local Strata server now serves only `qwen3.8-flash-next-coder-iq1_m` (`/v1/models`), so the old model ID was unreachable.
- **Consequence:** briefs, gates and step limits are unchanged (implementer `steps: 60`, reviewer read-only). The model entry sets `settings.reasoningEffort: high` and adds a `high` variant (budget 8192); both agent files declare `reasoningEffort: high`, and the local server accepts `reasoning_effort: "high"` (HTTP 200 with `reasoning_content`). Re-check `/v1/models` before each dispatch; if the served ID changes again, update both agent files in one edit cycle.

## D39 - Tree density is 2% with grove/clearing zones (accepted, 2026-12-03)

- **Decision:** `VegetationGenerator` plants with `TREE_CHANCE_PERCENT = 2` and a low-frequency `FastNoiseLite` (frequency `0.004`, seed `world_seed + 7919`, FBM 2 octaves). `density_percent(x, z)` returns `0` where the noise is below `-0.35` (clearing), `1` between `-0.35` and `0` (sparse edge), `2` otherwise (grove); `should_plant()` returns false for `0` and otherwise tests `hash_at % 100 < percent`. The zone noise is part of the generator's deterministic output, not a post-process.
- **Why:** the user asked for fewer trees and for open areas / thinner groves (B-10). Before the change the world held 3353 wood blocks over 7x7 columns; after, 772, with 2834 tree-free, 5358 sparse and 8192 grove cells in a 128x128 cell sample.
- **Consequence:** no cave-entrance tree regressions (`probe_trees`: 0 wood blocks over air). `tests/smoke_vegetation.gd` samples the density on a stride coprime with the hash multipliers (`range(-512, 512, 7)`) and bounds the count at `samples / 20`, so the old 6% density fails the test. `WorldJob` still writes canopy through a bare `ChunkColumn` (border wrap, B-09). Block textures follow as V-3/B-11.

## D40 - Block textures are a procedural grayscale atlas (accepted, 2026-12-03)

- **Decision:** `src/world/block_texture_atlas.gd` builds one `ImageTexture` of `7 x 16` tiles of `16 x 16` px, one grayscale tile per numeric block id 0..6, from a seeded RNG with per-block patterns (wood vertical grain, leaves speckle, ore specks). `VoxelMesher.build_mesh()` takes `tile_columns` and emits `ARRAY_TEX_UV` with a half-texel inset; `ChunkWorld` sets `albedo_texture` and `TEXTURE_FILTER_NEAREST` and passes `BlockTextureAtlas.COLUMNS` to the inline job, the worker-pool job and every remesh.
- **Why:** the user asked for block textures (B-11). A procedural atlas needs no binary assets, no `.tres` and no new `BlockType` field; the texture multiplies the existing vertex colour and face shade.
- **Consequence:** nearest filtering is required for the half-texel inset (`_tile_uv` references it). `tests/smoke_textures.gd` (14 assertions after review hardening) re-derives the expected UV per face corner for ids 1..6 and fails if the mapping drifts; `smoke_mesher` 20, `smoke_border_mesher` 8 unchanged. Known gaps: `build_mesh_greedy` emits no UVs (profiler/tests only today, B-13) and the legacy `VoxelWorld.rebuild()` path is untextured (not rendered, B-14).

## D41 - Far columns now unload, and edits there are lost until save/load (accepted, 2026-12-03)

- **Decision:** `ChunkWorld.update_streaming()` calls `_unload_far_columns()`. The keep radius is `max(stream_radius, collision_radius) + 1`; a loaded column is unloaded only when `distance² > keep²`, at most `MAX_UNLOADS_PER_UPDATE` 12 per update; `_unload_column()` clears the collision state, detaches and frees the node and calls `ChunkManager.unload_column()`. B-05 no longer waits for P3-07.
- **Why:** `_column_nodes` and `ChunkManager` grew without bound as the player walked, because nothing ever called `ChunkManager.unload_column()` (D31).
- **Consequence:** a block edit inside an unloaded column is discarded when the column is rebuilt — there is no persistence until save/load (P3-07); this is a deliberate temporary compromise, not a bug. The keep radius is never smaller than the collision radius, so a shrink cannot drop ground under the player, and `_sync_collision()` re-solids columns when the player walks back. A large radius drop drains slowly (30 → 2 takes ~250 updates at 12/frame). `tests/probe_unload.gd` (11 assertions) proves the bounded set, the node/`ChunkManager` removal and the collision circle surviving a shrink; `tests/probe_stream.gd` (6 assertions) now asserts that the far column is mounted and that the count is bounded, instead of absolute growth.

## D42 - Shadow distance is a 1..16 chunk slider driven by `voxel/shadow_chunks` (accepted, 2026-12-03)

- **Decision:** `src/main.gd` `_build_sun()` adds the `DirectionalLight3D` to group `&"sun"` and sets `sun.directional_shadow_max_distance = clampi(chunks, 1, 16) * 16.0`, with `chunks` from `voxel/shadow_chunks` (default 6 = 96 m). The ESC settings panel in `src/ui/hud.gd` gets a 1..16 chunk slider (step 1) whose `value_changed` sets the live sun distance and the label «N chunks (M m)»; opening the panel syncs the slider to the current sun value first.
- **Why:** Godot's default shadow horizon is far shorter than the streamed world, so distant terrain lost its shadows. The user asked for an adjustable shadow range (settings polish, unscored).
- **Consequence:** the value is read once at boot and is not persisted; `project.godot` has no `voxel/` key, so a restart returns to 6 chunks. Both `main.gd` and the slider clamp to 1..16, so opening the panel cannot silently move the light outside the HUD range (the duplicate bound is a known nit). `tests/probe_shadows.gd` (10 assertions) drives the real `Range.value` (192 / 16 / 96 m) and asserts the label text, so the `value_changed` wiring is tested, not just `_apply_shadow`. Lag from a distant shadow horizon at 16 chunks is unmeasured.

## D43 - Tree canopy is planted on the main thread after the neighbours mount (accepted, 2026-12-03)

- **Decision:** `WorldJob.run()` no longer plants trees. `ChunkWorld` plants a column on the main thread after that column and all 8 horizontal neighbours are mounted (`_plant_ready_columns` from `_mount_column_from_job`), writing through `ChunkManager.set_block_world`, then remeshes only the sections that changed (the writes are collected by `VegetationGenerator.plant_tree(..., changed)` and `populate_column`). `_unload_column()` erases the column's planted flag so a reloaded column plants again.
- **Why:** a worker job planted through its own bare `ChunkColumn`, whose `posmod` wrapped a border canopy to the opposite edge of the same column, so border trees showed a stray leaf patch instead of continuing into the neighbour (B-09, found in the D39/D40 reviews).
- **Consequence:** streamed columns inside the radius get real canopy across column borders. The outermost ring at the stream radius has no trees yet because its outer neighbours are never mounted — a known limitation, not a bug. Planting runs in the main thread and remeshes only the touched sections, so the cost is bounded to a few mesh builds per newly mounted column. `tests/smoke_jobs.gd` no longer expects the worker column to contain vegetation and instead guards that it has none; `tests/smoke_vegetation.gd` `_test_border_spill()` still proves the cross-column spill.

## D44 - The selected block is held in the hand as an isometric cube in the HUD (accepted, 2026-12-03)

- **Decision:** `src/ui/hud.gd` builds a `Node2D` root at `(0.86 * width, 0.66 * height)` with three `Polygon2D` faces of the selected block's colour — top `lightened(0.18)`, left `darkened(0.18)`, right `darkened(0.42)` — sized by `HELD_HALF_WIDTH` 56, `HELD_TOP_HEIGHT` 30 and `HELD_SIDE_HEIGHT` 62. `_build_held_item()` runs before `_build_hotbar()`, `_refresh_held_item()` runs at the end of `_refresh()` (slot select and `Inventory.changed` both reach it) and `_layout_held_item()` runs on `resized`. The cube is hidden when the selected slot is empty or the item has no `place_block_id` (`stick`).
- **Why:** the hotbar showed a coloured chip and a name, but the player could not see the block in hand like in Minecraft; the user asked for a block item in the hand (B-19, unscored polish). A procedural cube needs no scene, no texture and no `ItemType` change.
- **Consequence:** the cube is HUD-only: it does not animate and does not affect placement. Flat `Polygon2D` colours mean the face shade comes from `lightened`/`darkened`, so a black block has no visible top/side difference. `tests/smoke_held.gd` (10 assertions) covers visibility per item, three quads, descending brightness and slot following; `tests/capture_held.gd` saves `tests/shot_held.png` for the eye. The cube's point formulas and the resize relayout are not asserted (review minor).

## D45 - The world reseed method is named `rebuild_seed`, not `rebuild` (accepted, 2026-12-03)

- **Decision:** `ChunkWorld` reseeds the world through `rebuild_seed(new_seed: int, around: Vector2i) -> void`. The method waits for its own background jobs, clears `_active`/`_queue`, unmounts every column (nodes, `ChunkManager`, collision-on, `_vegetation_done`), then rebuilds the 3x3 block around `around` through the new terrain seed and re-syncs the collision circle.
- **Why:** the parent `VoxelWorld` already declares `rebuild() -> void` (`src/world/voxel_world.gd`), and GDScript 4 does not support overloading: a child `rebuild(new_seed, around)` fails to parse with `Parse Error: The function signature doesn't match the parent. Parent signature is "rebuild() -> void"` (`chunk_world.gd`). The name keeps the parent's legacy signature untouched, which the desktop scene still uses.
- **Consequence:** every caller must use `rebuild_seed` (B-20b builds it into the ESC panel and B-20c calls it from `main.gd`); a brief that says `rebuild(...)` will not compile. `tests/probe_seed.gd` (12 assertions) proves finished jobs do not leak old-seed data, the 3x3 is mounted synchronously, the surface returns after a second reseed and the old seed is restorable. Known limits: the probe cannot assert the streaming side effects because `main.gd` streams inside `_process` (no `await` between calls).

## D46 - Phases 4-7 tasks are enumerated in the roadmap (accepted, 2026-12-03)

- **Decision:** `docs/voxel-sandbox/03-roadmap.md` now lists stable tasks for Phases 4-7 with weights that sum to each phase weight: **P4-01..P4-05 = 3+2+3+2+2 = 12**, **P5-01..P5-05 = 3+2+3+3+3 = 14**, **P6-01..P6-05 = 2x5 = 10**, **P7-01..P7-06 = 1x6 = 6**. The tasks are derived from the product brief's full-game criteria (survival, animals/hostile mobs, building blocks, polish) and `05-data-model.md`; every task has written acceptance criteria and its intended proof. `log/report-data.js` mirrors the same IDs with state `not-started`.
- **Why:** the living report said "phase tasks are not yet described in the roadmap", which was true of the docs and left Phases 4-7 as reserved weights only. The user asked why the report showed no not-yet-started tasks and said the plan belongs in the documentation.
- **Consequence:** the report now shows the unstarted tasks; the 100-point denominator is unchanged (18+20+20+12+14+10+6), so progress stays 45/100 and no task is accepted. Weights inside a phase may be re-cut only with a new decision. `B-20b`/`B-20c` and P3-04 remain the next actions.

## D47 - The cycle-report template lives in `log/CYCLE_TEMPLATE.md` (accepted, 2026-12-03)

- **Decision:** `log/CYCLE_TEMPLATE.md` is the single empty template for one `cycles[]` entry: the exact object, the field rules (`acceptedWeight` is the cycle delta, `progressAfter` is the full snapshot, `time` only from two UTC stamps, `remarks` only real findings) and the closing checklist. `log/OPENCODE_REPORT_INSTRUCTIONS.md` §4.3 links it; `docs/agent-handbook/templates/cycle-report.md` stays the fixed user-facing block.
- **Why:** the cycle fields were scattered between schema §4.3, the handbook template and the viewer, so a new entry could be written with the wrong shapes. The user asked for the report template that goes into the log.
- **Consequence:** every new cycle starts from this file; it holds no project data and is never appended as a cycle by itself. If the schema changes, the template and the instructions are updated together (also recorded as a remark in cycle `c-tpl`).

## D48 - The cycle entry is appended by `log/append_cycle.js` (accepted, 2026-12-03)

- **Decision:** a cycle entry is written through a script, not by hand. Fill `window.PENDING_CYCLE` in `log/pending-cycle.js` (optional `window.PENDING_PREVIEW` for `current.previous`), run `cscript //nologo //E:JScript log\append_cycle.js --check-only`, then run it for real. The script validates the entry against the schema, appends the raw object to the end of `cycles`, updates `project.updatedAt` and `time.coveredCycles`, and resets pending to a dated stub. Exit codes: `0` success, `1` validation error (`NOT WRITTEN`), `2` tool error; console messages in English (cp866 mojibake in this console).
- **Why:** hand-edited entries drifted in shape and a silent typo could corrupt the living report. The user asked to actually append the log; a validated append makes that step repeatable.
- **Consequence:** `AGENTS.md` (Reporting), runbook §5, `log/CYCLE_TEMPLATE.md` and `log/OPENCODE_REPORT_INSTRUCTIONS.md` §4.3/Step D/F describe the script flow. The script does not own `time.projectTotal` - the orchestrator still raises it by the recorded minutes (harness tolerance ±2) and updates the docs spans. The schema itself is unchanged.
## D49 - The status block stays out of the chat (accepted, 2026-12-03)

- **Decision:** the status block (overall bar, phase bars, task breakdown, previous/next, remarks, time) is not posted in the chat. Its facts live in the cycle record in `log/report-data.js` and are read in `log/index.html`; the chat reply is the short runbook summary (changed, checks, progress numbers, next action). `AGENTS.md` (Reporting), runbook §5, `docs/agent-handbook/templates/cycle-report.md`, `log/CYCLE_TEMPLATE.md` and `docs/voxel-sandbox/README.md` (new "Журнал циклов" section) say the same.
- **Why:** the user asked to keep the log out of the chat ("логи в чат больше кидать не надо") and to make sure the logging is described in the documentation. Repeating the block after every agent pass flooded the chat with the same numbers.
- **Consequence:** no cycle updates the block in chat; the record fields are the single source and `log/index.html` is the reader. The block shape in the template remains only as a description of those fields.

## D50 - The ESC panel gets two seed fields and a rebuild button (accepted, 2026-12-03)

- **Decision:** `src/ui/hud.gd` `_build_settings()` ends with two `LineEdit` rows ("World seed", "Trees/caves seed") and a "Rebuild world" button plus a message `Label`; `_rebuild_world()` validates both integers, takes the rebuild centre from `get_viewport().get_camera_3d()` (fallback `Vector3.ZERO`), calls `rebuild_seed(world_seed, centre, features_seed)`, refreshes the fields and writes a message. `src/world/chunk_world.gd` gains `features_seed` (initialised to `world_seed` in `_ready()` before the first columns) and `rebuild_seed(new_seed, around, new_features := -1)`; `src/world/world_job.gd` gains an optional third constructor parameter (`feature_seed`) routed to `UndergroundScript` and `CaveScript` only. `-1` means "same as the world seed", so the world seed keeps driving `TerrainScript` and every existing two-argument call keeps its old behaviour.
- **Why:** the user asked for world-generation settings in the ESC menu — a seed input and a rebuild action — while the terrain and the vegetation/caves must stay independently controllable. The two-seed split already existed inside `WorldJob`; only the public knob was missing.
- **Consequence:** the ESC panel can reseed the streamed world in place; `main.gd` stays untouched (B-20c will wire it). Pre-existing behaviour to remember: `ChunkColumn.get_surface_y()` (and `surface_y_at`) returns the highest non-empty block, i.e. includes the tree canopy, so a features reseed can move that value — a player re-spawn must not treat it as bare ground. The old two-argument calls in `tests/probe_seed.gd` are the compatibility guard. Unscored work: progress stays 45/100.
## D51 - `append_cycle.js` refuses a double-encoded report (B-24, accepted, 2026-12-03)

- **Decision:** before reading or writing, `log/append_cycle.js` counts U+FFFD replacement characters and CP1251-read-as-UTF-8 artifacts in `log/report-data.js` and in the pending file; if either is dirty it exits `2` and leaves the file untouched. The empty pending stub stays pure ASCII. A one-time repair restored `log/report-data.js` (non-ASCII `16148 -> 8074`, hard artifact pairs `5732 -> 0`, U+FFFD `0`); the ASCII structure and `window.REPORT` were confirmed intact.
- **Why:** the living report once reached the disk double-encoded (its UTF-8 bytes had been read as CP1251 and written back as UTF-8), so every Russian string became unreadable. A guard turns a silent corruption into a loud refusal.
- **Consequence:** a damaged report blocks the append until it is repaired; the guard was proved on a corrupted copy (exit 2, disk untouched). The report keeps ASCII-only keys and structure.

## D52 - Player edits live in an in-memory edit journal (B-22, accepted, 2026-12-03)

- **Decision:** `src/world/chunk_world.gd` keeps `_edits` (column cell -> block id) and records every player write in `_record_edit` before `_write_block`; when a column is (re)mounted, `_apply_edits` replays the journal into it, and `_mount_column_from_job` re-applies the 3x3 block's journal entries so a reseed keeps broken/placed blocks. `rebuild_seed` clears the journal because it deliberately regenerates the world. `tests/probe_edit_persistence.gd` = 13 assertions.
- **Why:** a reseed or a streamed remount discarded edits made since generation, so a broken block came back and a placed block vanished. The user expects edits to persist inside the session.
- **Consequence:** edits survive a reseed and a remount in the session; they are still lost on far-column unload (D41) and after restart (P3-07 save/load). Known limit (B-22 minor): a broken block in a column 2 cells away can be lost when that column remounts, because only the 3x3 block is re-applied.

## D53 - The status block sits under the goal on separate lines (B-25, accepted, 2026-12-03)

- **Decision:** `log/index.html` renders under `#goal-text` a `#status-block` with three lines top-to-bottom: `status-previous` (muted grey, smaller font), `status-current` (normal), `status-next` (smaller font), separated from the goal by a 1px `#status-divider` rule; the block and the rule are hidden when all three strings are empty. The values come from `report.status`; `log/append_cycle.js` writes them from `window.PENDING_STATUS` (10-300 chars each, no `<`, no newlines) in the same run as the cycle and verifies the substitution. `log/OPENCODE_REPORT_INSTRUCTIONS.md` (§4 `status`, Step D), `log/CYCLE_TEMPLATE.md` and `AGENTS.md` (Reporting) describe the same block.
- **Why:** the user asked for the current, previous and next status in plain words under the overall-progress goal, in the order previous (grey, smaller), current, next (smaller), with a rule between the goal and the statuses.
- **Consequence:** every cycle close can refresh the three lines together with the cycle record; a missing or invalid `PENDING_STATUS` leaves the block unchanged (the script refuses the cycle, `exit 2`).

## D54 - The status block refreshes after every agent call and keeps its history (B-26, accepted, 2026-12-03)

- **Decision:** the status block under the goal is refreshed through a separate mode, `cscript //nologo //E:JScript log\append_cycle.js --status-only`. It reads `window.PENDING_STATUS` (`{ current, previous, next }`, 10-300 chars each, no `<`, no newlines), replaces only the three `status` strings, updates `project.updatedAt`, appends `{ at, current }` to `report.statusHistory` (the history keeps only the "current" text of each update) and clears only `window.PENDING_STATUS` (a filled `PENDING_CYCLE`/`PENDING_PREVIEW` is left untouched). The normal cycle path of the same run also appends `statusHistory`, so both modes keep the history in step. `log/index.html` turns the previous status line into a button that opens a read-only "История статусов" dialog (newest first, each entry shows the time and its "Сейчас" line); `log/report-data.js` seeds `statusHistory` so the array always exists. D49/D53 still hold: the status block is not posted in the chat.
- **Why:** the user asked that the status update after every agent call, not only at cycle close, and that a click on the previous status opens the whole history. A separate mode writes the three lines without inventing a cycle record, and the history array keeps every past status.
- **Consequence:** each agent call can refresh the three lines with one script run; `log/append_cycle.js` validates `statusHistory` (array, at most 500 entries, each with a valid `at` and a `current` line) and refuses to write without it. The cycle close still owns `docs/PROJECT_STATE.md`, `docs/WORK_LOG.md` and `03-roadmap.md`. The viewer dialog is read-only; the history has no edit path. Found and fixed on the way (E-12, now D54 companion): the preview substitution also matched `status.previous`, so it now rewrites only the `current` object.
## D55 - Mining drops are a pure pool mirrored by a node manager (P3-04, accepted, 2026-12-03)

- **Decision:** `src/core/item_drops.gd` is a pure `RefCounted` pool of drop entries (`item_id`, `count`, `numeric`, `position`, `rest_y`, optional view-only `node`): `spawn` clamps to `MAX_DROPS 256`, `step` falls each entry at `FALL_SPEED 8.0` down to `rest_y` (`REST_HEIGHT 0.35` above the broken cell floor), `collect` picks entries inside `PICKUP_RADIUS 1.25` / `PICKUP_HEIGHT 1.5` of the player and reports what was gained, `clear` empties the pool; the entry never owns a node on disk. `src/world/item_drop_manager.gd` (`Node3D`, group `item_drops`) mirrors every entry as a 0.3 `BoxMesh` coloured from `BlockRegistry.get_by_numeric(numeric).color` (`Color.WHITE` fallback), syncs views in `_process`, frees the view on pickup and calls `Inventory.add_item`. `src/player/block_interaction.gd` `_try_break` asks the `item_drops` group for `spawn_drop(item.id, 1, numeric, Vector3(cell) + Vector3(0.5, 0, 0.5), float(cell.y))`; the direct `Inventory.add_item` stays only as the group-missing fallback. `src/main.gd` creates the manager after the player and calls `setup(player)`.
- **Why:** a broken block used to add straight to the inventory, so the world gave no dropped-item feedback; the drop must fall into the cell, rest and be picked up on walk-over. Keeping the pool pure makes the movement and pickup rules deterministic and testable without a scene tree, while the manager owns all node creation.
- **Consequence:** drops live only in memory (they still vanish on restart until P3-07 save/load); the pool is bounded, the floor is clamped, and a drop beyond the pickup radius is never collected. `tests/probe_drops.gd` covers the pool rules and the manager integration; the break -> `spawn_drop` wiring is proven by boot + group count and by `probe_break`, not by a direct probe call (reviewer minor).

## D58 - Mining is block data plus pure rules: `hardness`, speed by tool, hold-to-mine, per-slot durability (P3-06, accepted, 2026-12-04)

- **Decision:** Mining speed is data-driven. `src/data/block_type.gd` gains `hardness` (`@export_range(0.0, 50.0, 0.05)`, default `1.0`, clamped with `maxf(hardness, 0.0)`) and `tool_kind` (`StringName`, default `&""` = no requirement). The six block `.tres` files set `grass 0.6`, `dirt 0.5`, `stone 1.5`, `wood 1.2`, `leaves 0.2`, `ore 3.0`, with `tool_kind` `pickaxe` on stone/ore, `axe` on wood/leaves, `shovel` on grass/dirt. `src/core/mining_rules.gd` (no `class_name`, static only) is the single speed math: `speed_for(item, block) -> float` returns `1.0` for a null item, a tool with `tool_kind == &""`, or a kind that does not match the block's `tool_kind`, else `1.0 + float(item.tool_tier)`; `break_seconds(item, block) -> float` = `maxf(block.hardness, 0.05) / speed_for(...)`, so a `0.0` hardness never gives an infinite speed; `wear_on_break(item) -> int` returns `1` only when the item is a tool (`tool_kind != &""` and `max_durability > 0`). `src/core/mining_state.gd` (no `class_name`) keeps `cell` and `progress` and `tick(delta, seconds) -> bool` resets on a changed/missing cell and returns `true` once progress reaches `1.0`. `src/player/block_interaction.gd` breaks on hold: a solid cell becomes `MiningState.cell` on `break_block` press, `_process(delta)` ticks it, completion runs the existing world edit + drop path, and release/a changed target resets the progress; a mob stays an instant `take_hit` on press. `Inventory` gains `_durability: Array[int]` (0 = empty slot, otherwise remaining points), seeded from `ItemType.max_durability` in `set_slot`/`add_item`, `durability_at(slot) -> int`, and `damage_tool(slot, amount) -> int` that clears the slot at `0`; a completed break with `wear_on_break` calls `Inventory.damage_tool(selected, 1)`. Content: `src/data/items/pickaxe.tres` (`tool_kind &"pickaxe"`, `tool_tier 1`, `max_durability 60`), `src/data/recipes/pickaxe.tres` (3 stone + 2 stick -> 1 pickaxe), and `src/ui/hud.gd` draws a durability bar on the hotbar slot when `max_durability > 0`.
- **Why:** the user asked for mining speed and durability as a data step, so the block is content and the speed formula is a pure function testable in `--script` runs. Keeping durability per slot inside `Inventory` reuses the existing slot model instead of inventing a separate tool payload or save format, and replacing the instant break only at the input layer keeps the world API and the drop path unchanged.
- **Consequence:** Phase 3 P3-06 is accepted (16/20). `probe_mining` proves the hardness clamp, the speed tiers, `break_seconds` monotonicity, `wear_on_break`, `MiningState` reset/completion and the per-slot durability add/damage/clear. Known minors: one tool kind ships (pickaxe), so the axe/shovel kinds are data only and do not speed anything up yet; a held tool never breaks instantly at hardness `0` because no block has `0`; pickaxe tiers beyond 1, `cook_time`, and mob combat with a tool stay in B-04/P5-05.

## D57 - Crafting is data-driven: a `Recipe` resource plus a pure matching engine (P3-05, accepted, 2026-12-04)

- **Decision:** `src/data/recipe.gd` (`extends Resource`, no `class_name`) is the only recipe content: `station` (`StringName`, default `&"hand"`), `pattern` (`Array[StringName]`, exactly 9 cells for a 3x3 grid), `output_item_id`, `output_count` (`1..64`), `cook_time` (`float`, data only for now). `src/data/recipes/stick_from_stone.tres` is one recipe (2 stone -> 1 stick); `src/core/recipe_registry.gd` holds the static `RECIPES` preload list and `get_all()`. `src/core/crafting.gd` is a pure static engine: `GRID_SIZE 9`, `matches(recipe, station, grid)` requires equal station and a cell-by-cell equal 9-cell pattern, `find(station, grid)` scans the registry, `requirements(recipe)` tallies non-empty pattern ids, `can_craft(inventory, recipe)` checks `Inventory.total_count`, `craft(inventory, recipe)` removes the tally through `Inventory.remove_item(slot, left)` and adds `output_item_id`/`output_count` with the output stack size, `find_and_craft` composes them. `src/ui/crafting_panel.gd` draws the 3x3 grid of `Button` cells (left click cycles `[""] + ItemRegistry.ids()`, right click clears), the result button is enabled only on a match, `open_panel`/`close_panel` save and restore `_prev_mouse_mode`; `toggle_crafting` (KEY_E) is added in `src/core/input_actions.gd` and `hud.gd` owns the panel. Nothing is hardcoded in the matcher: a new recipe is a new `.tres` plus a registry entry.
- **Why:** the user asked for data-driven crafting (a `Recipe` resource, stations, `cook_time`), so the recipe must be content, not code. A pure static engine keeps matching and consumption testable in `--script` runs without a scene tree, and the exact-pattern equality is the simplest contract that still proves the grid has no hidden logic.
- **Consequence:** Phase 3 P3-05 is accepted (13/20); the pattern is exact 9 cells only (no shaped offsets/trim), the station gate is exercised only by `&"hand"`, `cook_time` is unused until B-04 (furnace), and grid cells are abstract item cycles rather than real stacks. `tests/probe_crafting.gd` (40 assertions) proves matching, station gating, the cycle `["", stone, stick, meat]`, exact slot consumption and HUD/input wiring. Known minors: ESC while the panel is open leaves a stale mouse mode, and the probe would raise a SCRIPT ERROR instead of a clean FAIL if `_prev_mouse_mode` disappeared.

## D56 - A mob is a `MobType` resource plus a code-built body, mirrored by a read-only spawner (P5-01/P5-02, accepted, 2026-12-03)

- **Decision:** `src/data/mob_type.gd` (`class_name MobType`, `extends Resource`) is the only mob config: `id`, `display_name`, `max_health`, `move_speed`, `flee_speed`, `wander_interval`, `flee_time`, `drop_item`, `drop_min`, `drop_max`; `src/data/mobs/cow.tres` sets cow = 10 hp, 1.6 / 3.2 m/s, 3.0 s wander, 2.5 s flee, `meat` 1-2. `src/mobs/cow.gd` (`extends CharacterBody3D`, no `class_name`, no `.tscn`) builds its skin in code from 16 `MeshInstance3D` `BoxMesh` parts (white body, dark spots/hooves/eyes, horns), a `CapsuleShape3D` (radius 0.45, height 1.3) on layer 1, gravity 18.0, a wander timer that re-picks direction on timeout or `is_on_wall()`, a flee vector `(global_position - from)` with zeroed Y while `_flee_timer` runs, a `_dead` guard, and `_die()` that spawns `drop_item` through the `item_drops` group (`Inventory.add_item` fallback) then frees the body. `src/world/mob_spawner.gd` (`extends Node3D`, group `mobs`, no `class_name`) spawns 3 cows on the loaded `height_at + 2` ring 8-20 m around the player, skips unloaded columns, despawns beyond 48 m (more than the 64 m collision radius, so a kept cow never stands on unloaded ground), and tops the herd back to 6 one cow per 4 s; it only reads `height_at` and never writes blocks. `src/player/block_interaction.gd` treats a `mobs`-group collider (or any `take_hit`) as a mob: LMB calls `take_hit(1, camera_position)` and does not break the block, RMB does not place. `src/world/item_drop_manager.gd` gained `tint := Color.WHITE` and uses it when `numeric <= 0` or the block is missing, because `numeric = 0` resolves to the air block colour (`Color(0,0,0,0)`).
- **Why:** the user wants a living world with animals; Phase 5 tasks were enumerated but not started. Keeping the body in code (no scene, no resource branch in world code) avoids a new scene/format decision and keeps the mob a pure data + behaviour pair (D22/D25 spirit). The spawner must not write blocks, because world writes are owned by the generators and the edit journal (D52).
- **Consequence:** Phase 5 P5-01/P5-02 are accepted (5/14); `probe_mob` (52 assertions) proves config, registry, one spawner, skin size, wander, flee, death -> meat -> pickup and the world-invariance of the herd. Known limits: cows do not path around cliffs (P5-04), no hostile mobs (P5-03), no tool-based combat (P5-05), the flee assertion accepts any displacement, and a cow can spawn next to a wall (self-heals via `move_and_slide`).
