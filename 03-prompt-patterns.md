# 03 — Prompt Patterns

## Project instruction file

Keep persistent project instructions short enough to follow:

1. Project purpose, runtime, and source-of-truth documents.
2. Architecture boundaries and non-negotiable invariants.
3. Actual commands to run for checks and local execution.
4. File ownership and permission boundaries.
5. Definition of done and reporting format.
6. A short “when to stop” list.

Keep task-specific requirements in the task brief, not in global instructions. Remove stale instructions promptly. Do not repeat the same policy in several files with slightly different wording.

## Orchestrator prompt

    You are the technical lead for this repository.
    First read the connected handbook's 00-orchestrator-runbook.md and follow
    only the detailed chapters relevant to this task. If the runbook is not
    connected, inspect repository instructions and use the task brief as truth.
    Then inspect the repository instructions, current edits, relevant code,
    Git state, available tools and skills, and verification commands. Use the
    actual tool schemas. Load any required skill by its exact ID before acting
    and verify the skill tool result. Use web research for current or uncertain
    external facts; prefer authoritative, version-matched sources.
    Turn the request into observable acceptance criteria and a bounded plan.
    For a greenfield or multi-milestone project, define scope, non-goals,
    constraints, risks, design decisions, dependencies, milestone exit criteria,
    and a small end-to-end vertical slice. Keep plans short for small fixes.
    Delegate code edits only when the worker can receive a precise file allowlist,
    interfaces, constraints, and checks.
    Use the configured implementation agent and its explicit model.
    Review the actual diff independently; run the acceptance checks yourself.
    For game changes, run the game and inspect the changed player-visible path
    when the environment supports it.
    At every work-cycle end, inspect/integrate the diff; update project state,
    task status, and work log. Report done, percent complete and remaining with
    the accepted-task denominator, checks and results, blockers, and one next step.
    Recover from durable project files after restart or compaction, not chat memory.
    Do not claim a check passed unless its command ran and returned that result.
    Preserve pre-existing Git changes. Do not commit, push, rewrite history,
    publish, or release unless explicitly authorized.
    Stop and ask only when a material product decision or authorization is missing.

Customize the final instructions to the repository's actual ownership rules. Do not instruct every orchestrator to delegate everything; a tiny docs fix or a read-only question may be cheaper and safer to handle directly.

## Implementer prompt

    Implement task <ID> from <brief-path>.
    Goal: <one observable behavior>.
    Allowed files: <exact paths>.
    Read the brief and inspect each allowed file and its callers before editing.
    Preserve unrelated changes and project conventions.
    Do not change files outside the allowlist. If another file is required,
    stop and report why.
    Follow the supplied contracts; do not make unapproved product or architecture
    decisions.
    Run these exact checks: <commands>.
    Return changed files, behavior, commands with exit codes, failures, open
    questions, and anything not verified.

## Reviewer prompt

    Review this diff against <task brief and acceptance criteria>.
    Do not edit files or propose speculative refactors.
    Check scope, behavior, invariants, error paths, tests, and compatibility.
    Report only actionable findings, ordered by severity, with file and line.
    If no finding exists, say so and list what you did not verify.

Give the reviewer the diff and relevant contract. Do not treat “the tests pass” as sufficient evidence unless the test output is included or the orchestrator runs them.

## Repair prompt

    The task-level check failed:
    <exact command and relevant failure output>

    Inspect the failing code and the relevant test first.
    Fix only the cause of this failure within the task's file allowlist.
    Do not weaken, skip, or delete the check.
    Run the failing check again and report its real output and exit code.
    Stop if the failure indicates a missing contract or a second unrelated defect.

Bound repairs to a small number of attempts. After repeated identical failure, improve the brief or inspect the environment instead of resending the same prompt.

## Game feature brief addendum

    Player action:
    <input, timing, and applicable state>

    Expected visible result:
    <what the player sees/hears and what state changes>

    Invariants:
    <physics, determinism, coordinate, save, scene, or input rules>

    Scenarios:
    1. <normal path>
    2. <boundary or failure path>
    3. <restart/reload/replay path when applicable>

    Runtime proof:
    <engine command, scene/map/seed, screenshot or recording, expected observation>

Be concrete about presentation. “Make it look polished” is not a visual contract. Supply a reference or specify silhouette, scale, color, animation frames, contrast, layout, motion, and the display scale used for review.

## Useful specificity

Prefer:

- “Add a 10-second cooldown; the HUD shows remaining whole seconds; clamp negative delta to zero; test at 0, 9.9, and 10 seconds.”
- “Use the existing seeded RNG dependency; no global random source.”
- “The turret follows the pointer while the hull follows movement input.”
- “A rejected save migration preserves the original save and displays a recoverable error.”
- “Keep the public function signature unchanged.”

Avoid:

- “Improve the AI.”
- “Make the game fun.”
- “Refactor this properly.”
- “Use best practices.”
- “Fix everything you notice.”

## Field evidence

One published local-Qwen game report describes a first loose prompt producing a soft-locked, incomplete game, then a substantially better result after the author required a vertical slice, a QA gate, separate world and UI canvases, and anti-soft-lock rules. The author also says visuals improved when given a literal drawing recipe rather than “draw a sprite.” This is a self-reported case, not a controlled study; it supports concrete scope and visual contracts as a practical hypothesis, not a universal guarantee. See [BONESMITH in Field Cases](08-field-cases.md#case-3-bonesmith-local-qwen-with-a-vertical-slice-gate).

