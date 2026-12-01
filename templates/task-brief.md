# Task Brief: <ID> — <Short title>

## Routing

- Milestone:
- Shape: fix | module | wiring | content | vertical slice | docs | research
- Implementer agent:
- Explicit model/provider:
- Expected context/input files:
- Owner/reviewer:
- Required skill IDs (load before acting; verify tool result):
- Optional relevant skills (load only if needed):
- Required tool capabilities (discover actual names/schema first):
- Assigned branch/worktree and base commit:
- Git owner/integration owner:
- Commit/push authorized? (default: no):

## Goal

One sentence describing observable behavior.

## Why

User requirement, specification reference, or reproducible defect.

## Current state

Relevant existing files, interfaces, callers, and known constraints. Include only source excerpts needed to understand the task.

## Allowed files

| Project-relative path | Create or modify | Purpose |
|---|---|---|
| | | |

No unlisted file may be changed. If another file is necessary, stop and report why.

Preserve all pre-existing staged, unstaged, and untracked changes. Follow [15 — Git Workflow](../15-git-workflow.md). Stage or commit only if explicitly authorized in this brief.

## Contracts and invariants

- Public API/data/event names:
- State and error behavior:
- Performance or compatibility constraints:
- Game-specific simulation, rendering, input, save, or determinism rules:

## Steps

1.
2.
3.

## Out of scope

-
-

## Acceptance checks

| Command or scenario | Expected result |
|---|---|
| | |

Include a runtime/browser/engine scenario when the feature changes visible behavior. State any required seed, scene, resolution, or fixture.

## Stop conditions

Stop and report instead of guessing when:

- a new interface or architecture decision is required;
- a file outside the allowlist must change;
- the specification conflicts with existing behavior;
- a check fails repeatedly for the same cause;
- a dependency, external service, or permission must be added.

## Return format

1. Files changed and behavior implemented.
2. Exact commands run, exit codes, and relevant output.
3. Failures, fixes, and remaining gaps.
4. Open questions.
5. Explicitly state what was not verified.
6. Git handoff: branch/worktree, base commit, changed paths, pre-existing changes preserved, staged/uncommitted state, commit ID if authorized.

