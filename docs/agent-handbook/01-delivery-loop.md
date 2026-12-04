# 01 — Delivery Loop

## 1. Intake

Before editing:

- Read repository instructions and the project README.
- Inspect the current tree, relevant source, tests, and build/test scripts.
- Check the current diff or repository status so existing user edits are preserved.
- Follow [15 — Git Workflow](15-git-workflow.md) for staging boundaries, worktrees, recovery, and commits.
- Identify the actual runtime, engine, language, toolchain, and available agent tools.
- Ask for clarification only when a missing decision changes the solution materially. Otherwise state a safe assumption and continue.

Do not begin with a full-repository rewrite, guessed architecture, or large generated code dump.

## 2. Define the result

Translate the request into behavior that can be observed:

- What can a user or caller do after the change?
- What should happen in the normal case?
- What important failure or boundary case must still work?
- Which existing behavior must be preserved?
- Which files, layers, or systems are in scope?
- What check can prove the result?

For games, describe player actions and visible outcomes. “Add combat” is too broad. “The player can move, aim independently, fire, damage one enemy, defeat it, die, and restart without creating a second game loop” is testable.

## 3. Establish a baseline

Find existing verification commands instead of inventing new ones. Run the cheapest relevant baseline check when it helps distinguish a pre-existing failure from a new one. Record baseline failures without hiding or weakening them.

If a command can modify generated files, caches, project state, or user data, inspect its behavior first. Do not silently reset user changes.

## 4. Choose the work shape

Use the smallest task that produces a useful, verifiable change:

- **Fix:** one reproducible defect and its regression check.
- **Module:** one cohesive component and its tests.
- **Wiring:** one integration point connecting existing components.
- **Content:** a bounded set of data using an existing schema.
- **Vertical slice:** a small user-visible path spanning a few tightly related files.
- **Research or review:** read-only investigation with a concrete report.

Do not split every file into a separate task. Do not combine unrelated behaviors to save a handoff. A local model generally benefits from a short task with one outcome, but excessive fragmentation creates repeated context loading and review overhead.

As a starting heuristic, keep a delegated code task to one behavior, a short allowlist of files, and roughly one small reviewable diff. Increase scope only when the files form one inseparable behavior and the acceptance gate can still be stated clearly.

## 5. Delegate deliberately

Delegate when another agent has a clear job whose result can be checked independently. Good jobs include:

- implement one fully specified change;
- inspect an unfamiliar API and report authoritative references;
- review a diff without editing it;
- run a reproducible engine or browser scenario and return observations.

Keep planning, product decisions, cross-system design, integration, and final acceptance with the orchestrator unless the project explicitly assigns them elsewhere.

Use one writer at a time when workers share a model server, files, branch, or project state. Parallel work is appropriate only when file ownership is disjoint, the runtime supports concurrency, and separate worktrees or an equivalent merge boundary prevent clobbering.

## 6. Implement in a short feedback loop

The worker should:

1. Read the brief and the named source/spec excerpts.
2. Inspect the current implementation and its callers.
3. State a concise plan if the task spans more than one file.
4. Edit only allowed files and preserve unrelated style.
5. Run the exact task-level checks.
6. Stop and report if a required contract is missing or a check fails repeatedly.
7. Return changed files, commands and exit codes, known gaps, and questions.

Do not ask the worker to regenerate a whole subsystem after one localized test failure. Give it the failing assertion and relevant code; allow a bounded repair attempt.

## 7. Review independently

The orchestrator reviews the actual diff, not the worker's summary. Check scope, correctness, tests, interface changes, security, and project rules. Re-run the acceptance checks needed for the verdict.

For game changes, a clean build or headless parse is not proof of good gameplay or visuals. Run the project and exercise the changed path when the environment allows it. Capture a screenshot or short recording when visual state, motion, layout, or level composition matters.

## 8. Close the loop

Record:

- task and milestone;
- files changed;
- observed behavior;
- commands actually run and real results;
- review verdict;
- known limitations and unresolved questions;
- one next action.

Update the durable progress snapshot after the task verdict. Never leave “completed” and “next step” sections describing different states.

For multi-cycle work, report accepted progress and remaining scope as percentages with the task/weight denominator. Update the durable project checkpoint and append a compact cycle summary each time; follow [14 — Orchestrator Memory and Handoffs](14-orchestrator-memory-and-handoffs.md) and its [cycle report template](templates/cycle-report.md).

## 9. Stop conditions

Pause implementation and report a blocker when:

- the user-facing requirement conflicts with repository contracts;
- a needed design choice is not covered by approved defaults;
- a new dependency, service, or permission is necessary;
- a check fails repeatedly for the same unresolved reason;
- a tool call's side effects are unknown;
- the diff crosses the task's file boundary;
- there is no reliable way to distinguish success from a plausible-looking output.

