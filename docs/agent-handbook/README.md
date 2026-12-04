# Agentic Software and Game Development Handbook

## Use this handbook in a project

You can give a coding agent this repository URL and ask it to install the handbook into the current project. Use the copyable instructions in [`INSTALL-PROMPT.md`](INSTALL-PROMPT.md). The agent should use its shell or file tools to fetch the repository, copy the documentation into the project (without nesting this repository's `.git` directory), connect `00-orchestrator-runbook.md` from the root `AGENTS.md`, and initialize the project state files. A public URL makes the text readable, but the model still needs workspace and network tools to copy and configure it.

For OpenCode, use the repository's root `AGENTS.md` as the persistent entry point. The full handbook is not automatically loaded just because the model can open a GitHub URL.

## Purpose

This handbook is a reusable operating reference for coding agents working on real software and game projects. It is written for agents first: follow the checklists, use the templates, and report evidence rather than confidence.

It is a reference library, not a prompt to paste wholesale into every session. Load only the pages that match the current task. A repository's own **AGENTS.md**, architecture documents, build scripts, and tests are authoritative for that repository. This handbook supplies defaults only where the repository has no rule.

For sustained or multi-session tasks, use [14 — Orchestrator Memory and Handoffs](14-orchestrator-memory-and-handoffs.md): keep the active state in project files, recover from disk at session start, and report a concise progress/remaining summary after every work cycle. Chat history and compaction summaries are not the durable project ledger.

## Operating rule

Treat the model as a fallible contributor. Treat tools, source files, test output, screenshots, and observed runtime behavior as evidence. Never infer that code works because it looks plausible or because an agent says it works.

## Reading map

Start with [00 — Orchestrator Runbook](00-orchestrator-runbook.md). It defines the mandatory task flow and which detailed chapters to load. Connect it to a project's `AGENTS.md` with the [bootstrap template](templates/AGENTS-bootstrap.md); this handbook is not automatically loaded by OpenCode merely because it exists on disk.

| Page | Load when |
|---|---|
| [00 — Orchestrator runbook](00-orchestrator-runbook.md) | Every task; the concise lifecycle, phase gates, and routing to detailed guidance |
| [01 — Delivery loop](01-delivery-loop.md) | Starting a task or choosing how to split it |
| [02 — Roles and routing](02-roles-and-routing.md) | Configuring or invoking agents |
| [03 — Prompt patterns](03-prompt-patterns.md) | Writing project prompts, task briefs, or repair requests |
| [04 — Software quality gates](04-software-quality-gates.md) | Changing an application, library, service, or tool |
| [05 — Game development gates](05-game-development-gates.md) | Changing a game, engine project, level, asset pipeline, or runtime |
| [06 — Local model operations](06-local-model-operations.md) | Running Ollama, LM Studio, llama.cpp, or another local inference server |
| [07 — Harness adapters](07-harness-adapters.md) | Translating the workflow to OpenCode, Aider, Cline, or a similar tool |
| [08 — Field cases](08-field-cases.md) | Learning from public game and coding-agent examples |
| [09 — References](09-references.md) | Checking source, date, and evidence strength |
| [10 — Tool use and web research](10-tool-use-and-web-research.md) | Discovering OpenCode tools, selecting relevant capabilities, and researching unknown/current facts |
| [11 — Weak-model reliability](11-weak-model-reliability.md) | Making local and smaller models more reliable through task sizing, checkpoints, and bounded recovery |
| [12 — Godot agent workflow](12-godot-agent-workflow.md) | Combining Godot CLI, editor/MCP tools, gameplay checks, and visual QA |
| [13 — Skills and extensions](13-skills-and-extensions.md) | Selecting useful skills/plugins, checking activation, and learning from public OpenCode configurations |
| [14 — Orchestrator memory and handoffs](14-orchestrator-memory-and-handoffs.md) | Durable project continuity, restart/compaction recovery, weighted progress, and cycle summaries |
| [15 — Git workflow](15-git-workflow.md) | Preserving user changes, isolating workers, staging/review, safe commits, and conflict recovery |
| [Task brief template](templates/task-brief.md) | Delegating one bounded implementation |
| [Review report template](templates/review-report.md) | Recording an implementation verdict |
| [Cycle report template](templates/cycle-report.md) | Reporting done/remaining progress and saving a durable handoff |
| [Project state template](templates/project-state.md) | Creating the orchestrator's current project checkpoint |
| [Project plan template](templates/project-plan.md) | Planning a greenfield or multi-milestone project |
| [AGENTS bootstrap template](templates/AGENTS-bootstrap.md) | Connecting this handbook to a project's OpenCode instructions |

## Quick default

Follow the phases in [00 — Orchestrator Runbook](00-orchestrator-runbook.md): resume/protect state → discover/classify → define/plan → implement bounded tasks → integrate/verify → checkpoint/report. Scale formality to risk and task size.

## Tool-use rule

At the start of work, discover the actual tools enabled in the current OpenCode session. Use every relevant capability that materially improves implementation or verification; do not make irrelevant calls just to maximize tool count. Use web research for user-requested research and version-sensitive or uncertain external facts. Never report an operation as completed without its tool result. See [10 — Tool use and web research](10-tool-use-and-web-research.md).

## Case-study evidence

Public examples are not controlled benchmarks. Each case states whether there is an inspectable repository, a runnable or playable artifact, a creator report, or only an architecture description. Reported speed, token use, quality, and cost are attributed to the author and are not presented as independently reproduced measurements.

Research checked on 2026-12-01. Model names, agent APIs, local-runtime behavior, and editor command-line flags change; verify current tool documentation and the installed version before copying configuration.

