# 05 — Game Development Gates

## Game-specific definition of done

A game feature is not complete because a class, scene, button, or animation exists. It is complete when the player-visible behavior works in the running project, respects simulation and content contracts, and passes its acceptance checks.

For each feature, specify:

- player input and timing;
- resulting game-state transition;
- visible and audible feedback;
- relevant collision, physics, or animation rules;
- failure and recovery behavior;
- save/load or multiplayer effects, if any;
- expected test scene, seed, frame rate, resolution, and platform.

## Build vertical slices

For a new game or major system:

1. Make the smallest runnable project.
2. Prove the engine boots and the main loop advances.
3. Implement one complete playable path.
4. Add one hostile or opposing interaction if the design needs it.
5. Add win/loss, restart, and pause/resume behavior.
6. Only then expand content, progression, visual polish, and optional systems.

Keep content breadth behind a working core loop. Do not create many placeholder menus, non-functional upgrades, fake AI, or empty levels that look complete in a directory listing.

## Determinism and simulation

When the game needs reproducible runs:

- inject a seeded random generator into gameplay systems;
- record the seed with bugs and acceptance screenshots;
- keep simulation time independent from render frame rate;
- use fixed-step updates when required by the architecture;
- replay the same inputs and seed to reproduce failures;
- separate simulation state from rendering, UI, and persistent progression.

These are defaults, not mandates for every engine. Follow the actual project's architecture.

## Runtime verification

Use the project's existing test and launch tools first. Use headless runs for import, parse, unit, or CI checks when supported. Then use a windowed/runtime pass for changed controls, layout, physics, animation, audio, or visual effects.

Examples to adapt to the installed engine version:

    Godot resource import / editor validation:
    godot --headless --path <PROJECT> --import

    Godot project script or test runner:
    godot --headless --path <PROJECT> --script res://tests/run_tests.gd

    Unity batch invocation of a project-owned validation entry point:
    Unity -batchmode -quit -projectPath <PROJECT> -executeMethod Project.Validation.Run

    Web project:
    npm test
    npm run build

The Unity example requires a real static editor method in the project; the method name is a placeholder, not a built-in Unity command. Check the engine's current command-line reference. Godot flags and behavior are version-dependent; check the current [Godot command-line documentation](https://docs.godotengine.org/en/stable/tutorials/editor/command_line_tutorial.html).

## Visual QA

When visuals or motion change:

- launch the actual game or scene;
- inspect the intended camera, aspect ratio, resolution, and UI scale;
- capture a screenshot or short frame sequence;
- check clipping, layering, readability, contrast, missing resources, and state feedback;
- test one expected interaction rather than judging a static frame alone;
- compare against a reference image or explicit art direction when one exists.

Build success proves build success. It does not prove that the sprite reads at gameplay scale, an animation feels responsive, a camera follows correctly, or a button is usable.

## Game data, assets, and release

- Validate IDs and cross-references in content data.
- Document asset source, license, attribution, and processing steps.
- Avoid commercial-game rips or unclear provenance.
- Preserve and migrate saves; never silently discard unreadable user data.
- Check clean-project startup and platform export.
- Keep runtime play possible without external accounts, APIs, or CDNs unless the design explicitly requires them.
- Verify release artifacts on a clean machine or documented clean environment.

