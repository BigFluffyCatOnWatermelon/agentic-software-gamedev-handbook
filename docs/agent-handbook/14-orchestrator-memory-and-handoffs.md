# 14 — Orchestrator Memory and Handoffs

## The memory contract

The orchestrator owns continuity. It must leave the project in a state that a fresh session can recover without relying on chat history, hidden compaction summaries, or the implementer's recollection. Memory is useful only when it is durable, concise, current, and linked to verifiable project evidence.

OpenCode conversation compaction is lossy; its background-held summaries live in memory and disappear when the process restarts. Treat conversation summaries as a convenience, never as the durable project record. Keep the current checkpoint in version-controlled project files, or in a deliberate local project-memory store if the project must not be modified. See [OpenCode Compaction](https://opencode.ai/docs/compaction/).

## Separate memory by purpose

Use the smallest structure that fits the project. A practical default is:

| Record | Purpose | Update rule |
|---|---|---|
| `AGENTS.md` | Stable project rules, architecture pointers, and mandatory startup/handoff behavior | Change only when a durable rule or navigation pointer changes; keep it short |
| `docs/PROJECT_STATE.md` | Current objective, milestone, progress, verified baseline, active work, blockers, and next action | Rewrite at the end of every work cycle and before risky/long work |
| `docs/ROADMAP.md` or issue/task tracker | Stable scope, task IDs, acceptance criteria, weights, and completion state | Update when scope or accepted task status changes; retain IDs |
| `docs/DECISIONS.md` | Important decisions with rationale, alternatives considered, and status | Append dated records; mark superseded decisions instead of silently rewriting history |
| `docs/WORK_LOG.md` | Short chronological cycle reports and verification evidence | Append one compact entry per completed cycle |

If the repository already has an equivalent system (issues, ADRs, sprint board, changelog, or project wiki), extend it instead of creating duplicate sources of truth. Never keep two active status files that can disagree. Link to code, tests, issue IDs, and commits rather than copying large source passages into memory.

### Keep durable memory distinct from scratch notes

- Stable facts belong in repository documentation or `AGENTS.md` (for example: supported Godot version, build command, architectural invariant).
- Current state belongs in `PROJECT_STATE.md` (for example: milestone 2, test suite currently failing at one named check).
- Decisions belong in `DECISIONS.md` when they affect future choices (for example: why a system uses deterministic movement).
- Temporary hypotheses and raw debugging output belong in the session or a disposable scratch note, not permanent memory.
- Mark uncertainty explicitly as `confirmed`, `assumption`, or `needs verification`; cite the file, command, issue, or date that supports a durable claim.
- Do not save secrets, access tokens, personal data, or unnecessary full conversation transcripts.

## Orchestrator startup and recovery procedure

At the start of every new session, after compaction, or after taking over work from another agent:

1. Read the root `AGENTS.md` and any nested instructions relevant to the task.
2. Read `PROJECT_STATE.md` and the current roadmap/task board. Confirm the active goal and task IDs.
3. Inspect `git status`, current branch/worktree, and `git diff`; uncommitted edits are user/project state and must not be overwritten.
4. Inspect the last work-log entry and decisions referenced by the active task.
5. Verify the last claimed baseline with the repository or engine command when its result matters to the new task. A remembered “passed” result is stale after relevant changes.
6. Reconcile documentation against the actual repository. If the checkpoint contradicts source, tests, or current diff, treat repository evidence as truth and repair the checkpoint.
7. State a short internal recovery summary: goal, verified status, work in progress, next step, and blockers. Then continue.

Do not begin implementation until the active objective and worktree state are understood. If the notes are missing or stale, perform a brief reconnaissance and rebuild the checkpoint from current evidence rather than inventing continuity.

## Cycle-end checkpoint procedure

At the end of every meaningful work cycle (a completed bounded task, delegation round, milestone, or verification/repair loop), the orchestrator must:

1. Collect each worker's changed paths, command results, blockers, and uncertainty. Ignore unsupported completion claims.
2. Inspect the integrated diff and current repository status.
3. Update task statuses only after acceptance criteria are met. A task in progress, blocked, or awaiting review is not complete.
4. Recalculate progress from the stable task list and record completed versus remaining work.
5. Run required checks or write exact `not run` reasons. Record command, exit result, and relevant failure summary.
6. Update `PROJECT_STATE.md` and append one short entry to `WORK_LOG.md`.
7. Give the user the concise cycle report (template below) before the next cycle or final response.

For compaction risk, save the checkpoint **before** context reaches the limit. Do not rely on an automatic compaction event as a durable write trigger. If the session is ending unexpectedly, write a handoff immediately with the current diff and next concrete action.

## Copyable orchestrator instruction

Add a short version of this contract to the project `AGENTS.md` or orchestrator agent prompt. Adapt file names to the repository's existing system:

```text
Continuity is your responsibility. At session start or after compaction, read
AGENTS.md, docs/PROJECT_STATE.md, the active task/roadmap, and the latest
docs/WORK_LOG.md entry. Inspect git status and diff before acting. Reconcile
notes against current files and checks; repository evidence wins over stale notes.

After every bounded work cycle, integrate worker results, inspect the diff,
update task statuses only when acceptance checks pass, calculate progress from
accepted task weights, update docs/PROJECT_STATE.md, and append one concise
docs/WORK_LOG.md entry. Then give the user a short cycle report: done, percent
complete and percent remaining with numerator/denominator, checks, remaining
work, next step, and blockers. Never invent precise percentages or claim checks
that did not run. Save a checkpoint before context compaction or ending a session.
Only the orchestrator edits the shared state and work-log files.
```

The instruction tells the model what to do; it does not write files by itself. Verify the state file and work log after each cycle.

## Progress percentages that mean something

Do not estimate progress from elapsed time, token use, files touched, or how confident the model feels. Define the scope as accepted, testable work items (milestones or tasks) and assign small weights before implementation. Use story points or equal weights; avoid false precision.

```text
progress % = 100 × sum(weights of accepted tasks) / sum(weights of all in-scope tasks)
remaining % = 100 - progress %
```

Count a task as accepted only when its explicit acceptance checks pass and any required review is complete. If the denominator changes, report that scope changed and show the new total; never silently reset the baseline. If requirements remain unestimated, report a range or `not estimated` rather than a fabricated percentage. Round to the nearest 5% unless there is a small, clear task count where the exact fraction is more honest (for example, 2 of 5 tasks = 40%).

Keep task progress separate from confidence and verification coverage. Example: “Feature scope 60% (6/10 weighted points accepted); 40% remains. Visual QA is not run, so release readiness is unverified.” The feature can be mostly implemented while important verification is still outstanding.

## Compact user-facing cycle summary

Use [the cycle report template](templates/cycle-report.md) after each cycle. Keep the ordinary report to about 6–10 lines:

```text
Cycle 4 — combat prototype
Done: player attack and enemy damage; 3/8 weighted tasks accepted.
Progress: 35% complete / 65% remaining (scope: 20 points).
Checks: `godot --headless ...` passed; runtime playtest not run.
Open: hit feedback, save/load, and balance checks remain.
Next: wire attack animation, then run input and damage scenarios.
Blockers: none.
```

Use exact task counts or weight totals to calculate the percentage. Keep the report concise; details and decisions belong in the state/log files. Do not tell the user “nothing remains” while tasks are unverified or acceptance checks are open.

## Memory file quality rules

- Keep `PROJECT_STATE.md` as a snapshot, not an ever-growing diary. Target one screen; move history to `WORK_LOG.md`.
- Keep the work log append-only and factual. One entry per cycle, not one entry per tool call.
- Keep decisions dated and identify whether each is proposed, accepted, or superseded.
- Use task IDs so “done” and “remaining” can be reconciled mechanically.
- Include a `Last verified at` timestamp/commit and exact check names; mark stale when code changes invalidate them.
- Have one orchestrator write the shared status files. Workers return notes; concurrent agents must not race-edit the ledger.
- Do not let a plugin silently auto-write unreviewed facts into project instructions. Review and reconcile memory changes like code changes.
- Keep project memory under version control when it is useful to future contributors; add local-only memory paths to `.gitignore` only when confidentiality or workflow calls for it.

## Memory plugins

OpenCode plugins can provide persistence, prompts, commands, or search, but they are optional mechanisms. They do not replace a project-owned roadmap and work log. One publicly inspectable plugin stores plain Markdown and injects it at session start; another repository documents project memory plus compaction checkpoints. Treat these as implementation examples, review their write paths and prompt budget, and test that recovery works after a full restart before depending on them ([henokase/opencode-memory](https://github.com/henokase/opencode-memory), [jadmadi/opencode-memory checkpoint design](https://github.com/jadmadi/opencode-memory/blob/main/docs/compose/spec/memory.md)).

For most projects, begin with the four project files above and normal OpenCode instructions. Add a memory plugin only if cross-project recall, searchable history, or automatic compaction checkpoints solve a demonstrated problem. Check whether it stores data locally or remotely, what it injects into every prompt, whether it can overwrite a corrupt record, and how to export/remove memories.

See also [11 — Weak-Model Reliability](11-weak-model-reliability.md) for compact context practices and [13 — Skills and Extensions](13-skills-and-extensions.md) for plugin review.
