# Install Prompt

Give an agent the URL of this GitHub repository and paste:

```text
Install this agent handbook into the current project and configure the project to use it. Follow the repository's INSTALL-PROMPT.md from top to bottom. Use the actual tools and OpenCode configuration schema available in this session. Preserve existing instructions, files, and Git changes. Do not guess model IDs, overwrite user work, add global settings, install third-party plugins, or commit/push. At the end, verify the handbook files and links are present, confirm the active instructions/skills if the tools allow it, and report exactly what changed and what could not be configured.
```

## Agent procedure

1. Treat the URL supplied by the user as the handbook source. Inspect its public `README.md` and this file first, then inspect the repository file tree.
2. Inspect the target project's root, instructions, `git status`, staged/unstaged changes, available tools and skills, OpenCode version/config, and current model/provider IDs. Preserve pre-existing changes.
3. If network and shell tools are available, clone this handbook to a temporary directory outside the target project. Copy the handbook files into `<project>/docs/agent-handbook/`, excluding `.git`. Do not create a nested Git repository or submodule. If network access is unavailable, use the available web/file tools or report the exact blocker; never claim installation from reading the URL alone.
4. Read `docs/agent-handbook/00-orchestrator-runbook.md` and the relevant details. Adapt `templates/AGENTS-bootstrap.md` into the target root `AGENTS.md`. Preserve existing guidance and avoid duplicates or conflicting rules. Keep always-loaded instructions short.
5. Reuse existing project state, roadmap, decision, and work-log files. If equivalents do not exist, initialize a concise `docs/PROJECT_STATE.md`, a roadmap only when the project needs one, `docs/DECISIONS.md`, and `docs/WORK_LOG.md` using the handbook templates and project evidence. Mark unknown requirements as unknown; do not fabricate a product plan.
6. Configure project-local OpenCode roles/skills only when the exact supported schema and configured model IDs are confirmed. Keep the primary agent as orchestrator, route implementation to the confirmed local coder when available, and make review read-only where supported. Do not modify global config or install plugins/MCPs. If a local model cannot be identified, finish all other setup and report what is missing.
7. Require the orchestrator to inspect current project state at session start, explicitly load required skill IDs, work through bounded tasks, save state/work-log updates after each cycle, and report accepted work, percentage complete/remaining with numerator and denominator, checks/results, blockers, and the next step.
8. Validate relative links, expected files, and OpenCode config with non-destructive checks. Do not run unrelated application tests, change product code, commit, push, publish, or delete user data.
9. Report installed path, modified files/settings, verified roles/skills/models, validation results, and any remaining manual step.

## Placement notes

- The handbook is documentation, not an OpenCode plugin. The target agent must have tools that can fetch files and write to the project workspace.
- Copying the handbook into the target project makes it easy to reference and version with that project. Keep the upstream repository outside the target tree while cloning so `.git` metadata is not nested inside the application repository.
- If the target project already has equivalent architecture docs, a task tracker, or progress records, link to them instead of creating parallel sources of truth.
