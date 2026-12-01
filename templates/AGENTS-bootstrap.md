# Handbook Bootstrap for a Project `AGENTS.md`

Copy and adapt this short block into the target repository's root `AGENTS.md`. Replace `<HANDBOOK_PATH>` with a repository-relative path, an absolute file path configured through OpenCode `instructions`, or a concise project-local copy of the runbook. Do not assume OpenCode reads a handbook located elsewhere automatically.

```md
## Coding-agent operating protocol

Before any task, read `<HANDBOOK_PATH>/00-orchestrator-runbook.md`.
Follow the user's request and this repository's instructions first. The handbook
is default guidance where project rules are silent. Load only relevant detail
pages from the runbook; do not paste the whole handbook into each task.

At task start, inspect project state, available tools and skills, Git changes,
acceptance criteria, and existing checks. For multi-step work, plan outcome,
scope, contracts, design, tasks/dependencies, ownership, and verification before
implementation. Use actual tool schemas, evidence, and version-matched docs.

The orchestrator owns integration, durable project state, and user-facing
progress. At every work-cycle end, inspect the diff, update the project state
and work log, and report what is done, percentage complete/remaining with the
accepted-task denominator, checks and results, blockers, and the next step.
Recover from project files after restart or compaction; do not rely on chat
history. Preserve pre-existing changes. Do not commit, push, rewrite history,
publish, or release unless explicitly authorized.
```

If the handbook is stored outside the repository, configure it through OpenCode's `instructions` setting or place the short runbook in the project. Confirm the instructions are active in the actual session. See [OpenCode Instructions](https://opencode.ai/docs/instructions/).
