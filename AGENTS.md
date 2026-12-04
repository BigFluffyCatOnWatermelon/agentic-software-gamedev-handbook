# AGENTS.md — kaka

## Stable project facts

- Project: **Voxel Sandbox** — Minecraft-like first-person voxel game on Godot 4.7.2 / GDScript.
- Current milestone, accepted-task count, progress, active work, and Git handoff are maintained only in `docs/PROJECT_STATE.md`; do not duplicate changing status here.
- Product docs: `docs/voxel-sandbox/README.md`; architecture `02-architecture.md`; active plan `03-roadmap.md` + `04-phase-1-plan.md`.
- Version control: local Git repository. Inspect the current branch and worktree before editing; do not rely on a recorded branch, HEAD, or remote status here. `git` 2.56.0 is available (bundled with the Codex runtime) and is used for `status`/`diff` before edits.
- **Git state is mandatory every cycle; commits are not:**
  - At cycle start run `git status --short --branch` and inspect the relevant
    staged and unstaged diffs. Preserve all pre-existing changes (never reset,
    clean, checkout or stash them away).
  - Do not commit unless the user or task explicitly authorizes a commit. When
    authorized, stage only the accepted task's files and inspect the staged diff.
    Push, force-push, rewrite history, tag, publish, and PR creation always need
    explicit user authorization.
  - `git` is not on `PATH`; call `C:\Program Files\Git\cmd\git.exe` (in
    PowerShell: `$git = 'C:\Program Files\Git\cmd\git.exe'; & $git ...`).
  - Never commit `opencode.json` or any file that may contain secrets/API keys.
- Engine: `Godot_v4.7.2-stable_win64_console.exe` in the project root (`4.7.2.stable.official.ed1daf0bf`); run from the project root, e.g. `--headless --path . --script res://tests/smoke_world.gd`. `node` is not installed.
- Local inference is served by the Strata provider (`http://127.0.0.1:8080/v1`); worker and reviewer use `strata/qwen3.8-flash-next-coder-iq1_m` (D38, supersedes D19). Confirm model IDs against `/v1/models` before briefing.
- Durable project memory lives in `docs/PROJECT_STATE.md`, `docs/DECISIONS.md`, and `docs/WORK_LOG.md`.
- Unknown requirements stay marked `unknown`/`needs verification`; never invent a product plan.

## Coding-agent operating protocol

Before any task, read `docs/agent-handbook/00-orchestrator-runbook.md`.
Follow the user's request and this repository's instructions first. The handbook
is default guidance where project rules are silent. Load only relevant detail
pages from the runbook; do not paste the whole handbook into each task.

At task start, inspect `docs/PROJECT_STATE.md`, the latest `docs/WORK_LOG.md`
entry, `docs/DECISIONS.md`, available tools and skills, Git changes, acceptance
criteria, and existing checks. For multi-step work, plan outcome, scope,
contracts, design, tasks/dependencies, ownership, and verification before
implementation. Use actual tool schemas, evidence, and version-matched docs.

The orchestrator owns integration, durable project state, and user-facing
progress. At every work-cycle end, inspect the diff, update the project state
and work log, and report what is done, percentage complete/remaining with the
accepted-task denominator, checks and results, blockers, and the next step.
Recover from project files after restart or compaction; do not rely on chat
history. Preserve pre-existing changes. Commits stay local; do not push,
rewrite history, publish, or release unless explicitly authorized.

**A work cycle is not closed without an agent call (user rule, 2026-12-04).**
The close step (report, work log, project state, roadmap) is not the end of the
turn: the same turn must issue the next agent brief — `implementer` for the next
bounded task or `reviewer` for the finished one — and only then reply. Ending a
turn after docs-only edits and a summary is a process error (E-14). The sole
exception is the user's own explicit stop (a message that pauses, halts or
redirects the work); then the turn may end without an agent call.

## Roles and routing

- `orchestrator` (primary): planning, delegation briefs, integration, review of
  worker diffs, project-state updates, user reports.
- `implementer` (subagent, local Strata coder): one bounded task per brief; owns
  only the files named in the brief; must run the brief's checks.
- `reviewer` (subagent, read-only): inspects the diff against the requirement and
  returns findings with file/line references; never edits or runs shell.
- `explore` / `general` remain available for read-only discovery and research.

Route implementation to `implementer`. Do not self-review a change as the only
review. One writer per file at a time. Keep model calls serial on the single
local inference server. The orchestrator must not edit `src/`, `tests/`,
`scenes/`, resources, or `project.godot` directly — re-brief `implementer`
instead (see runbook: “Orchestrator boundaries”).

## Local-model discipline (implementer and reviewer)

- Read a file before editing it; make minimal exact edits; never retry an
  identical failed call.
- If the same error happens twice, stop and report the exact blocker.
- Prefer small tasks with explicit file allowlists and explicit check commands.
- Report `passed` / `failed` / `blocked` / `not run` for every check; never
  imply a check passed when it did not run.

## Development-error ledger

When a development-process error occurs — an agent loop, a lost or truncated file,
a false-green report, tool misuse — append one entry to `docs/DEV_ERRORS.md` after
the cycle: symptom, cost, cause, and the rule that prevents a repeat. Apply that
rule in the next brief. Keep product bugs in the roadmap and risks files, not here.

## Runtime evidence and the visible-increment rule

Evidence from the real game beats a picture of it. Use this ladder and record the
rung that actually ran:

1. **stdout telemetry** — the real run (`--quit-after N`, probes) prints phase
   timings, job start/done, streamed counts; parse it instead of trusting prose.
2. **runtime data harness** — a probe scene that instances the real `main.tscn`
   plus a driver node: scripted input, state dumps, in-runtime assertions, written
   to `tests/runtime_report.json`; deterministic environment knobs
   (`KAKA_PROBE_*`) instead of new code per scenario.
3. **windowed screenshot** — confirmation for the eye only. `--headless` uses a
   dummy renderer, so a headless frame is not visual evidence; a screenshot never
   proves behavior by itself, and once mechanics change it must be recaptured.

A runtime report or a screenshot alone is not proof of hidden mechanics; pair it
with the assertions or the data dump that produced it. Store the artifact under
`tests/` and reference it from `03-roadmap.md` → "Visible increments".

For gameplay, visual, or input changes, leave an observable in-game result and
record it in `03-roadmap.md` → "Visible increments". Data-only, tooling, test, and
documentation tasks use evidence appropriate to their outcome; do not bundle an
unrelated game feature just to create a visible slice.

## Skills (confirmed IDs in this session)

Load a skill only when the task matches it: `planning-and-task-breakdown`,
`incremental-implementation`, `test-driven-development`, `code-review-and-quality`,
`debugging-and-error-recovery`, `spec-driven-development`,
`source-driven-development`, `documentation-and-adrs`, `git-workflow-and-versioning`,
`security-and-hardening`, `performance-optimization`, `frontend-ui-engineering`,
`accessibility-engineering`, `observability-and-instrumentation`,
`shipping-and-launch`. For Godot work, read `docs/agent-handbook/12-godot-agent-workflow.md`.

## Reporting

End each cycle with the handbook report shape: changed, progress
(complete/remaining with numerator and denominator, or `not estimated`), checks
and real outcomes, review verdict, next action, blockers. Respond to the user in
Russian unless they ask otherwise.

**The status block is not posted in chat.** The same facts (overall bar, phase
bars, per-task breakdown, previous work, active item, next step, remarks, time)
live in the cycle record and are read in `log/index.html`. At cycle close the
chat gets only the short summary from the runbook (changed, checks, progress
numbers, next action); do not paste the block into the reply.

Each cycle record fills those facts: the overall bar and one bar per phase from
accepted weighted points, the current phase broken down per task (ID, weight,
state, mini bar), the previous agent work's verified outcome in one line, the
active work item with its check/review state, and what is queued next. The
record ends with a short
`Замечания:` list of evidence-backed findings, one per line, each prefixed by an
emoji: `🐞` product defect, `⚠️` remark or risk, `🔧` deviation from the brief,
`💡` idea for later; `✅ нет` when clean. One block, no repetition of the same
numbers in prose.

Track real time, not guesses: stamp `Get-Date` (UTC) once when a cycle starts
and once when it closes, write the span into the cycle's `WORK_LOG.md` entry,
and sum recorded spans per phase and overall in `PROJECT_STATE.md`. A span that
was never stamped is `not recorded`; never estimate minutes.

**The living report in `log/` is updated in the same close step.** After every
cycle, before calling it closed, append the cycle to `log/report-data.js`
(`cycles`, `current`, `status`, `time`, `remarks`, `progress`) through
`log/append_cycle.js`: fill `log/pending-cycle.js`, run it with
`--check-only`, then run it for real; the script validates the entry, appends
it and clears the pending file. The plain-word `status` block under the goal
(`current`, `previous`, `next`) is refreshed in the same run through
`window.PENDING_STATUS`; it says what happens now, what the last cycle
delivered, and the next plan, and after every agent call it can be refreshed
alone with `--status-only`, which also appends the "current" text to the status
history shown by the click-through dialog in `log/index.html`. Then update
`docs/PROJECT_STATE.md`, `docs/WORK_LOG.md` and
`docs/voxel-sandbox/03-roadmap.md` together, so the report, the docs and the
roadmap never drift apart. A cycle without its log entry is not closed. The page
`log/index.html` is the read-only viewer (open it directly, no server or build);
the data schema and write rules are in `log/OPENCODE_REPORT_INSTRUCTIONS.md`.
