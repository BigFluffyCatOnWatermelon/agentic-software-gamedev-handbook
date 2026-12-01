# 02 — Roles and Routing

## Core roles

### Orchestrator

Owns user communication, repository discovery, task boundaries, architecture decisions, delegation briefs, integration, final review, and the durable progress record.

The orchestrator should not reimplement a delegated code change just because reviewing it is inconvenient. Reject and re-brief a flawed change when that preserves independent review. It may make documentation or planning edits if the repository assigns those to the lead.

### Implementer

Owns only the files and behavior named in the brief. Reads before editing, follows existing contracts, and runs the task-level checks. It reports uncertainty instead of inventing a design decision.

Assign implementation to the model that has demonstrated reliable edits and tool use on this repository. A model's benchmark score alone does not establish that it can follow this harness's patch format, invoke tools correctly, or respect file boundaries.

### Reviewer

Checks the result against the request, brief, actual diff, and test evidence. A review-only agent should have no edit permission. It returns findings with severity and file/line references; the orchestrator decides and validates fixes.

Do not let a reviewer silently repair the change it is judging. Self-review can be useful as an extra pass, but it does not replace independent verification.

### Specialist (optional)

Use a specialist only for work that needs distinct tools or expertise, such as engine API research, build and packaging, accessibility, performance profiling, or visual review. Give the specialist an explicit input and output contract. Avoid adding permanent agents for jobs that happen once or are already covered by project tooling.

## Routing matrix

| Task | Primary owner | Local model fit | Required evidence |
|---|---|---:|---|
| Clarify scope, plan milestone, choose interfaces | Orchestrator / stronger model | Low to medium | Written acceptance and dependency decisions |
| Mechanical change in a known file | Implementer | High | Diff + focused check |
| Small module with contract and tests | Implementer | Medium to high | Unit tests + interface review |
| Cross-system architecture or ambiguous behavior | Orchestrator | Low | Decision record before coding |
| API lookup | Research specialist or orchestrator | High if source is supplied | Official source and version |
| Diff review | Independent reviewer | Medium | Findings tied to diff; no edits |
| Runtime/gameplay or visual verification | Tool-capable QA role / human | Model-dependent | Test output plus observed runtime state |
| Release, signing, upload, publish | Human-controlled or explicitly authorized role | Not a default worker task | Explicit authorization and release evidence |

“Local model fit” is a starting hypothesis. Validate it on the actual task and harness.

## Context and write ownership

- One active writer per shared file.
- Pass the worker the task brief, only the necessary design excerpts, relevant file paths, and any failing output.
- Do not paste the whole repository or full design archive into every task.
- Keep review context independent: provide the requirement and diff, not only the implementer's self-assessment.
- Use a separate worktree for parallel code tasks only when each task has distinct ownership and the project has an explicit integration plan.
- Let the orchestrator serialize model calls when the local inference server has one GPU or one request queue. More agent count does not create more compute.

## OpenCode configuration pattern

OpenCode supports named primary and subagents, model assignment, descriptions, permissions, and a subagent tool. A subagent with no explicit model may inherit the session model, so set the implementation model explicitly when the parent and worker use different models. The primary agent's permissions govern which child agents it may launch; child permissions govern its own tools.

Use the current OpenCode schema and verify it against the installed version. A conceptual project-level configuration is:

    {
      "$schema": "https://opencode.ai/config.json",
      "default_agent": "orchestrator",
      "model": "provider/strong-planner-model",
      "agents": {
        "orchestrator": {
          "mode": "primary",
          "model": "provider/strong-planner-model",
          "steps": 32,
          "description": "Plans, delegates, integrates, and verifies.",
          "permissions": [
            { "action": "subagent", "resource": "*", "effect": "deny" },
            { "action": "subagent", "resource": "implementer", "effect": "allow" },
            { "action": "subagent", "resource": "reviewer", "effect": "allow" }
          ]
        },
        "implementer": {
          "mode": "subagent",
          "model": "local-provider/local-code-model",
          "steps": 24,
          "description": "Implements one bounded task from an explicit brief."
        },
        "reviewer": {
          "mode": "subagent",
          "model": "provider/review-model",
          "description": "Reviews a diff without modifying it.",
          "permissions": [
            { "action": "edit", "resource": "*", "effect": "deny" },
            { "action": "shell", "resource": "*", "effect": "deny" }
          ]
        }
      }
    }

The IDs are placeholders; select valid models from the connected provider and local model server. Also configure the primary agent's permission to launch only the agents it needs. Keep model-authentication secrets out of the project file.

OpenCode stores the agent selected for an existing session. Changing default_agent does not rewrite an existing session's selected agent/model. Start a new session when validating changed defaults. See the [official agents reference](https://opencode.ai/docs/agents/).

## Role-specific instruction scope

Put durable, project-wide constraints in the repository's AGENTS.md. Put model-specific editing rules in the implementer profile. Put reviewer-only rules in the reviewer profile. Keep global instructions provider-agnostic.

Do not load “You are a local 9B coder” instructions into a cloud orchestrator session. OpenCode combines configured instructions with agent and project guidance; separate roles by scope instead of expecting the model to infer which paragraphs do not apply. See [OpenCode instruction assembly](https://opencode.ai/docs/instructions/).

