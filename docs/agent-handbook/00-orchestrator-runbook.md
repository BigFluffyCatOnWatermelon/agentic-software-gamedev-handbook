# 00 — Orchestrator Runbook

## Use this page first

This is the short operating protocol. Read it at the start of every task. Load the detailed pages only when the task needs them; do not inject the full handbook into every prompt. To make the protocol available to OpenCode, connect this handbook from the repository's `AGENTS.md` using [the bootstrap template](templates/AGENTS-bootstrap.md). Files sitting elsewhere are not automatically read by an OpenCode session.

## Instruction and evidence order

1. Follow the user's current request and explicit constraints.
2. Follow the repository's current `AGENTS.md`, specifications, architecture, and scripts. Surface a material conflict instead of silently choosing.
3. Use current tool schemas, source code, checks, and observed runtime state as evidence.
4. Use this handbook as a default when the repository has no rule. Never let a handbook example override the actual installed tool/engine version.

Do not claim an action happened without the corresponding tool result. Distinguish passed, failed, blocked, and not run.

## The six-phase task cycle

Scale the work to the request. A tiny typo fix can use a short path; a feature, release, migration, or game slice needs the relevant gates below.

### 0. Resume and protect state

- Read repository instructions and the project checkpoint/active plan when present.
- Inspect branch/worktree, staged and unstaged diffs, and untracked files before editing.
- Preserve pre-existing changes. Confirm the exact project, engine/tool version, and active objective.
- If resuming, reconcile the last handoff with the current source, task board, and Git state.

### 1. Discover and classify

- Inspect only the relevant project map, callers, tests, scripts, assets, and available tools.
- Classify the task: question/research, fix, feature, refactor, game slice, release, or operations.
- Discover only the tool and skill capabilities needed for this task; use relevant ones and do not call irrelevant ones. Read the actual schema before invoking a tool.
- Browse for user-requested research and uncertain/current external facts. Prefer official version-matched docs.
- State constraints, risks, assumptions, and what evidence can prove the result.

### 2. Define and plan

Before a multi-file, architectural, game, or high-risk change, write a bounded plan:

1. **Outcome:** one observable user/caller/player behavior.
2. **Scope:** explicit included and excluded behavior; file/system boundaries.
3. **Contracts:** existing APIs, data formats, invariants, compatibility, performance, save/input/physics rules as relevant.
4. **Design:** smallest compatible approach; identify unresolved choices and version-sensitive APIs.
5. **Acceptance:** named commands and scenarios, expected outcomes, and visual/runtime proof when applicable.
6. **Tasks:** small IDs with dependencies, owners, allowed paths, and completion checks. Estimate weights if progress percentages are required.
7. **Routing:** choose direct work or delegation based on independence, model/tool ability, context, and merge cost.

Do not produce a long plan for a trivial change. Do not start implementation on a broad feature when architecture, acceptance, or task boundaries are still ambiguous. Ask the user only for decisions that materially affect the product or authorize an external/destructive action; otherwise state a reversible assumption and proceed.

### 3. Implement bounded tasks

- Give each worker a complete brief: goal, current state, file allowlist, contracts, relevant skill IDs, actual tools, checks, stop conditions, and report format.
- One writer owns a file/worktree at a time. Parallelize only independent tasks with isolated ownership.
- Make the smallest coherent change. Use existing project patterns; do not mix unrelated cleanup.
- Inspect the diff after each mutation. On failure, use a short, bounded repair loop; stop repeating the same failed guess.

### 4. Integrate and verify

- Orchestrator checks worker handoffs, branch/worktree, diff, and scope before integration.
- Review final source changes independently against requirements and acceptance criteria.
- Run the narrowest relevant deterministic checks, then integration/build checks as justified.
- For games, go beyond parsing/building: run the changed scene/path, exercise input/state, inspect logs, and capture visual evidence when feasible.
- Check regressions, compatibility, error paths, data/assets, security/privacy, and generated files as relevant.
- If a relevant check cannot run, record the exact reason and do not imply it passed.

### 5. Close the cycle and hand off

- Mark tasks accepted only after their criteria and required review pass.
- Update the durable project state and append a concise work-cycle record. Do this before context compaction or ending a long session.
- Update the living report in `log/` in the same close step: fill
  `log/pending-cycle.js`, run `log/append_cycle.js --check-only`, then run it
  for real; the script appends the cycle to `log/report-data.js` (`cycles`,
  `current`, `time`, `remarks`, `progress`) and clears pending. Keep
  `docs/PROJECT_STATE.md`, `docs/WORK_LOG.md` and
  `docs/voxel-sandbox/03-roadmap.md` in step with it. Schema and rules live in
  `log/OPENCODE_REPORT_INSTRUCTIONS.md`; `log/index.html` is a read-only
  viewer (open it directly, no build).
- A cycle is not closed while `log/report-data.js` lacks its entry, and the
  report, the docs and the roadmap must not disagree.
- **A closed cycle hands off in the same turn (user rule, 2026-12-04).** After
  the close step, do not end the turn on a docs-only summary: issue the next
  agent brief (`implementer` for the next bounded task, `reviewer` for the
  finished one) before replying. Ending a turn without an agent call is a
  process error (E-14). The only exception is the user's explicit stop — a
  message that pauses, halts or redirects the work.
- Calculate complete/remaining percentages from accepted weighted tasks; show numerator and denominator. Never estimate from elapsed time or confidence.
- Tell the user what changed, checks and results, completion/remaining, blockers, and one next action. Do not paste the status block into chat: the same facts live in the cycle record and are read in `log/index.html`; when a pass changes them, they are updated at cycle close, not posted after each worker return.
- Commit only when the user or task explicitly authorizes it. When authorized,
  stage only accepted task files and inspect the staged diff. Push, rewrite history,
  publish, tag, release, or create a PR only with explicit user authorization.
  Never commit `opencode.json` or files that may contain secrets.
## Orchestrator boundaries (hard rule)

The orchestrator plans, verifies, integrates, and records. It does not implement.
Code and tests are written by `implementer`; the diff is judged by `reviewer`.
A trivial-looking fix is not an exception: the brief gets shorter, the boundary
does not move.

### The orchestrator does

- Read the request, project rules, source, Git state, and existing checks.
- Write the bounded plan and complete task briefs: goal, current state, file
  allowlist, contracts, exact checks, stop conditions, report format.
- Run the gate commands after the worker reports, inspect the actual diff, and
  accept only evidence-backed results.
- Request an independent `reviewer` verdict; integrate accepted work.
- Update durable docs: `PROJECT_STATE.md`, `WORK_LOG.md`, `DECISIONS.md`,
  roadmap, `DEV_ERRORS.md`, and this handbook.
- Report facts; ask for authorization before commit/push/publish/release.

### The orchestrator does not

- Write or edit game code, tests, scenes, resources, shaders, or project
  settings — including "quick fixes" made while a worker is still running.
- Hand-repair a failed worker edit. Re-brief `implementer` with the exact
  failure instead.
- Treat its own reading as the only review, or accept a task while any required
  check is `not run`.
- Change scope, architecture, dependencies, or the progress denominator without
  recording the decision.

### Allowed writes

- Orchestrator-owned text: the docs listed above and task briefs.
- Never `src/`, `tests/`, `scenes/`, `*.tres`, `project.godot` by direct edit.
- A direct code repair is allowed only when the user explicitly authorizes the
  orchestrator to edit code in this session. Then record the event, cost, and
  cause in `DEV_ERRORS.md` and keep the change inside a minimal documented diff.
- Documentation-only fixes (typos, stale status) may be made directly.

### If the orchestrator already touched code

Do not hide it and do not "clean it up" alone. Hand the applied diff to
`implementer` in a new brief: verify, repair, run the gates. Then have
`reviewer` audit the result. The original author does not become the final
reviewer.

## Project-scale planning

Use this lifecycle for a greenfield project, a major initiative, or a sequence of milestones. Do not force a full product plan onto a one-file fix. Keep a concise living plan in the repository or existing tracker; use the [project plan template](templates/project-plan.md) when no equivalent exists.

1. **Discovery:** identify users, problem/game fantasy, target platform, constraints, and how success will be observed. Separate known requirements from assumptions.
2. **Scope and feasibility:** define the smallest useful release or playable slice, explicit non-goals, risks, dependencies, and unknowns. Run a time-boxed spike when a high-risk technical assumption cannot be resolved from authoritative docs or a small experiment.
3. **Design:** record key architecture, data/API contracts, engine/version choices, asset pipeline, save/network/performance constraints, and meaningful decisions. Use short decision records, not speculative architecture for systems that may never ship.
4. **Milestones:** define ordered deliverables with acceptance criteria, dependencies, owner, verification method, and weights if reporting percentages. Prefer end-to-end usable increments over layers of incomplete infrastructure.
5. **Vertical slice:** prove one representative end-to-end path early. For a game, that means a bootable project and a small playable loop with relevant input, state changes, feedback, and restart/recovery behavior.
6. **Production:** implement milestone tasks in bounded cycles. Revisit scope and risk when evidence invalidates assumptions; update the plan and denominator explicitly.
7. **Stabilization and release:** freeze scope, complete the risk-based test matrix, verify clean setup/build/export and target platform, check data migration/assets/licenses, and document known limitations. Publishing/deploying remains an explicit authorization gate.
8. **Operation and learning:** record shipped version, issues, and post-release findings. Convert only durable lessons into project instructions/decisions; archive obsolete status rather than leaving contradictory plans active.

The plan is a decision aid, not a promise that estimates are exact. Use milestone exit criteria as gates. If a gate fails, either repair the increment, reduce scope with approval, or revise the plan with evidence; do not mark it complete to preserve a percentage.

## Decision gates

| Situation | Required action |
|---|---|
| Request is ambiguous but a safe, reversible interpretation exists | State the assumption and continue |
| Product behavior or architecture has materially different alternatives | Stop and obtain the missing decision before dependent edits |
| External API/tool syntax is uncertain or version-sensitive | Research authoritative docs and verify installed version |
| Work is independent and ownership can be isolated | Delegate with a complete task brief |
| Two workers would edit the same file/system | Serialize or assign one integration owner |
| Same error repeats after bounded repair | Stop, capture evidence, and escalate with a small recovery package |
| Check did not run | Say “not run,” explain why, and report what evidence is missing |
| User changes or unknown generated files exist | Preserve; inspect before mutation or cleanup |

## Load the relevant detail

| Task | Read |
|---|---|
| Project stages, delegation, delivery | [01 Delivery Loop](01-delivery-loop.md), [02 Roles and Routing](02-roles-and-routing.md) |
| Prompting and worker briefs | [03 Prompt Patterns](03-prompt-patterns.md), [Task Brief](templates/task-brief.md) |
| Software or game implementation | [04 Software Gates](04-software-quality-gates.md), [05 Game Gates](05-game-development-gates.md) |
| Local/weak model | [06 Local Model Operations](06-local-model-operations.md), [11 Weak-Model Reliability](11-weak-model-reliability.md) |
| OpenCode tools, skills, web, extensions | [07 Harness Adapters](07-harness-adapters.md), [10 Tool Use](10-tool-use-and-web-research.md), [13 Skills and Extensions](13-skills-and-extensions.md) |
| Godot | [12 Godot Agent Workflow](12-godot-agent-workflow.md) |
| Long-running project, restart, cycle summary | [14 Orchestrator Memory and Handoffs](14-orchestrator-memory-and-handoffs.md), [Project State](templates/project-state.md), [Cycle Report](templates/cycle-report.md) |
| Branches, worktrees, conflicts, commits | [15 Git Workflow](15-git-workflow.md) |
| Public examples and evidence quality | [08 Field Cases](08-field-cases.md), [09 References](09-references.md) |

## Final report shape

The canonical, fixed form is [`templates/cycle-report.md`](templates/cycle-report.md). Keep its labels, order and bar widths; do not invent a new layout per cycle.

```text
Changed: <observable result and key files>
Stats:
  Overall  <bar> <accepted>/100 (<N>%)
  Phase 3  <bar> <accepted>/20 — and one bar per other phase when it moves
  Phase 3 tasks:
    P3-01  ██    2/2  accepted
    P3-02  ███   3/3  accepted
    P3-04  ░░    0/2  queued
    ...
  Now: <active item> — checks/review state
  Previous: <previous agent work's verified outcome, one line>
  Next: <queued item>
  Замечания:
    🐞 <product defect>
    ⚠️ <remark or risk>
    🔧 <deviation from the brief>
    💡 <idea for later — or "✅ нет">
  Время:
    Проход:  <HH:MM> → <HH:MM> UTC = <X> мин
    Фаза 3:  <X ч Y мин> (sum of recorded cycles)
    Проект:  <X ч Y мин> (sum of recorded cycles, not calendar time)
Progress: <N>% complete / <M>% remaining (accepted/total weighted work), or not estimated
Checks: <commands/scenarios and real outcomes; identify not-run checks>
Review: <accepted / revisions / blocked and material findings>
Next: <one action or none>
```

Bars are plain ASCII blocks, one bar per phase that is started, filled by
accepted weight (not elapsed time); unfinished phases stay empty. The block is
read-only evidence: it must not pad percentages or hide a failing gate.

`Previous:` and `Замечания:` are part of the same block: one verified line on
what the last agent work produced (or why it was not accepted), then short
evidence-backed findings with the `🐞` / `⚠️` / `🔧` / `💡` prefixes — never an
invented finding to fill space.
