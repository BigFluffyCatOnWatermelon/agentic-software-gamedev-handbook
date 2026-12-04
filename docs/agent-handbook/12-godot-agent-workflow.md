# 12 — Godot Agent Workflow

## Ground rules

Godot work has at least three distinct evidence layers:

1. **Static/project evidence:** file structure, scripts, scenes, resources, project settings.
2. **Engine evidence:** Godot parses/imports/loads the project and reports errors.
3. **Player-visible evidence:** the intended scene runs, input works, UI is readable, and the change looks/feels right.

Passing one layer does not prove the next. A successful script parse does not prove a scene is wired correctly; a successful headless launch does not prove visual layout; a screenshot does not prove gameplay logic across edge cases. Keep project-owned commands and tests as the repeatable baseline, then use an editor/game bridge for live state and visuals when available.

## Preflight for every Godot task

1. Read the repository's `AGENTS.md`, README, project scripts, and current git status.
2. Locate `project.godot`, main scene, autoloads, input map, asset folders, and existing tests/export presets.
3. Determine the installed engine version with the project's executable (`godot --version` or the repository-pinned wrapper). Do not rely on memory of “Godot 4.”
4. Discover only tools relevant to the task: CLI for project checks; editor/runtime bridge for live scene state, input, or visual evidence; web research for version-sensitive or unresolved questions. Inspect the actual tool schema before use. Do not spend a cycle surveying unrelated tools.
5. Inspect current project conventions before editing `.tscn`, `.tres`, UID references, import settings, or project settings. Keep scene-specific assets near their owning scene when that matches the project structure; use consistent `snake_case` file/folder names and avoid imposing extra folder layers without a concrete navigation or ownership benefit.
6. Capture dirty state before work. Never overwrite user edits when a scene or resource already has uncommitted changes.

If a Godot MCP is installed, inspect its README, version, tool schemas, permissions, transport, local network binding, and whether it writes helper files into the project. Pin the version and verify its source. Community MCP servers are optional integrations, not Godot-endorsed components. Do not add a server just because it has a large tool count.

## CLI verification ladder

Use the executable and flags supported by the installed version and project. The official command-line guide documents editor/import, project and scene runs, debugging, and headless exports; confirm exact syntax for the engine version in use.

Typical sequence (adapt path and executable):

```sh
godot --version
godot --headless --path <PROJECT> --editor --quit
godot --headless --path <PROJECT> --import
godot --headless --path <PROJECT> --quit-after 120
```

The second and third lines are alternative/overlapping import checks on some versions and projects; choose the appropriate project command after checking local documentation. Do not blindly run both if import may be expensive or mutate generated metadata. `--quit-after` is useful for a smoke run but can stop before delayed gameplay behavior; choose duration or scene tests to fit the behavior under test.

For a specific scene, run that scene with the project's normal launch path (for example `godot --headless --path <PROJECT> <SCENE>` when supported). Capture exit code and stderr. For export validation, use the project's named preset, installed export templates, and a temporary/build output path that will not overwrite user artifacts. The official manual explains that headless mode is required on systems without GPU access for some operations and that export path semantics are project-relative.

Do not claim “Godot validation passed” when only a syntax check passed. Report the exact rung reached:

- script parse/check;
- project editor/import load;
- headless startup/scene load;
- automated test or gameplay scenario;
- interactive visual/input inspection;
- export/build.

## Editor and MCP bridge workflow

If available, a Godot MCP or editor plugin can add capabilities such as scene-tree inspection/editing, script diagnostics, live runtime state, simulated input, game output, and screenshots. Exact tools differ by server and version. Inspect the live tool catalog; use the precise returned schema. Do not assume examples from another MCP package apply.

Use an editor/runtime bridge for tasks where its unique state matters:

- inspect a live scene tree and node properties;
- reproduce an input-driven interaction;
- capture the running game or editor viewport;
- inspect logs while the scene is active;
- edit a scene through the editor when serialization or undo history matters.

For text-authored scripts or scenes, normal file editing can be clearer and more diffable. Avoid using both MCP scene edits and manual edits on the same scene concurrently. After an MCP edit, inspect the serialized file/diff and reopen/reload the scene if needed. If the bridge is not exposed or fails, continue with CLI/static checks and clearly state that live editor/runtime inspection was unavailable.

Before trusting a Godot MCP:

- Verify repository, release, supported Godot versions, license, and install steps.
- Check whether it runs commands, writes helper scenes/scripts, opens network listeners, or can mutate project resources.
- Prefer loopback-only transport and project-local explicit paths where supported.
- Do not expose it on a LAN or forward its port without a specific need.
- Review permission policy: grant read/inspect operations separately from scene mutation, shell execution, and project settings changes.
- Pin a release/commit; do not install a moving `latest` dependency in an unattended workflow.
- Make one harmless inspection call, then one reversible operation if needed; inspect resulting files.

For example, the community [OREBRON Godot MCP](https://github.com/OREBRON/godot-mcp) describes separate CLI-launched project checks and runtime tools from editor-plugin scene tools. The [Coding-Solo server](https://github.com/Coding-Solo/godot-mcp) exposes a different catalog, including run-project and scene operations. These are examples of varying integration design, not an endorsement or a guarantee of current compatibility.

## Visual QA protocol

When a change affects a visible game state, verify it in the actual game if feasible:

1. Define the scenario: starting scene, resolution/window scale, input sequence, and expected visible state.
2. Launch through the normal project path (MCP or CLI/desktop) and capture fresh logs.
3. Perform the real input sequence using the runtime/editor tool if available; otherwise state what could not be exercised.
4. Capture a screenshot after the state settles. Compare against the intended reference or acceptance criteria: clipping, contrast, scale, alignment, animation, focus, and feedback.
5. Inspect both screenshot and errors/warnings. A screenshot cannot prove hidden mechanics; add state assertions or targeted gameplay checks.
6. After repairing a visual issue, recapture. Do not reuse a pre-fix screenshot as evidence.

Keep the evidence small: one representative screenshot and the command/scenario that produced it. Do not flood a weak model's context with many nearly identical frames; use a before/after pair or describe exactly what differs.

## Godot task brief addendum

Append this block to the regular [task brief](templates/task-brief.md) when relevant:

```text
Godot version/executable:
Project path and main scene:
Relevant scenes/scripts/resources:
Required verification rung(s): parse | import/load | headless run | gameplay test | visual/input QA | export
Runtime data source: parsed stdout | probe scene + JSON report | windowed screenshot (confirmation only)
Runtime scenario knobs and artifact path:
Available Godot/editor/MCP tools (inspect their actual schemas first):
Scenario and expected result:
Files or generated outputs that must not be overwritten:
```

## Runtime evidence

Prefer data from the running game over a picture of it: parse stdout telemetry,
or drive the real main scene from a probe scene that writes
`tests/runtime_report.json` with in-runtime assertions. A windowed screenshot is
visual confirmation only, and `--headless` renders nothing (dummy driver). See
[05 — Game Development Gates](05-game-development-gates.md) → "Runtime data, not
only pixels".

## Sources and version discipline

- [Official Godot command-line tutorial](https://docs.godotengine.org/en/4.7/tutorials/editor/command_line_tutorial.html)
- [OpenCode tools](https://opencode.ai/docs/tools/)
- [OpenCode MCP servers](https://opencode.ai/docs/mcp-servers/)
- [OpenCode web search](https://opencode.ai/docs/websearch/)
- [OREBRON Godot MCP (community project)](https://github.com/OREBRON/godot-mcp)
- [Coding-Solo Godot MCP (community project)](https://github.com/Coding-Solo/godot-mcp)

URLs and capabilities change. Record the date, engine version, MCP release/commit, and exact check command when applying this workflow to a project.

## Task-sized verification

Choose the least expensive check that proves the changed contract, then add stronger evidence only when the change needs it. Record every required rung as passed, failed, blocked, or not run.

| Change | Minimum relevant evidence |
|---|---|
| Isolated script or data logic | Focused project-owned test or script check, plus a parse/import check when needed |
| Scene, resource, UID, or project setting | Editor/import or scene-load check, plus a focused runtime check if behavior changes |
| Gameplay, input, physics, or streaming behavior | Deterministic probe/test with explicit state assertions; use a windowed input check when input or presentation is part of acceptance |
| Visual layout, animation, materials, or rendering | Fresh windowed capture and inspection at the target resolution; pair it with behavior assertions when mechanics also changed |
| Export, migration, or release path | The named export/migration check and a clean-environment startup check |

Run the focused checks for the changed system and its direct dependents during an ordinary task. Run the broader regression suite at milestone gates, when shared contracts change, or when focused checks expose wider risk. Reuse project-owned test runners/scripts where available; do not repeat overlapping import checks without a reason. A skipped broader suite is `not run`, not a pass.

## Thread ownership for Godot work

Before moving work off the main thread, identify the exact data produced by the worker and the exact operation that installs it. Treat the active SceneTree as main-thread-owned. Workers should process private data or APIs documented as thread-safe; hand completed results to the main thread for SceneTree mutation and resource installation unless the version-matched documentation explicitly permits another path. Avoid sharing mutable resources across workers. Check cancellation, completion, and shutdown/join behavior, and verify that stale jobs cannot install results after their owner has unloaded or changed. Consult [Thread-safe APIs](https://docs.godotengine.org/en/4.7/tutorials/performance/thread_safe_apis.html) and [Using multiple threads](https://docs.godotengine.org/en/4.7/tutorials/performance/using_multiple_threads.html) for the installed engine version.

## Voxel-specific change checks

For chunk/voxel edits, state the coordinate space and ownership boundary in the task brief. When a change touches meshing or block edits, verify at least one chunk-border case, including whether adjacent chunks need remeshing. For streaming or async generation, verify deterministic output for a fixed seed, bounded work/queue behavior, and that cancelled or stale jobs do not mount. Keep chunk dimensions, concurrency, and frame budgets as measured project decisions rather than copied constants from another engine or plugin.
