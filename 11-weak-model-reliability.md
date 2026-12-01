# 11 — Reliability Protocol for Weak Local Models

## Objective

Make a smaller or less reliable model useful by reducing ambiguity, limiting the amount of state it must hold, and making mistakes cheap to detect. More prompt text is not automatically better. Clear task boundaries, reliable tools, visible checkpoints, and a narrow verification loop usually matter more than an elaborate persona.

## Before assigning real work

Run a harmless capability check on the exact model + runtime + OpenCode configuration:

1. Ask it to list a small directory or read one named file using the tool.
2. Ask it to make one reversible, narrowly scoped edit in a scratch branch or disposable file.
3. Ask it to run a known harmless command and report the output faithfully.
4. Inspect the actual tool trace and diff. Confirm it did not merely describe the action.
5. Record model tag, quantization, runtime, context limit actually loaded, tool success, latency, and repair count.

If the model cannot reliably select a tool, produce valid arguments, or preserve a small edit, keep it in read-only, proposal, or tightly scripted work until the harness/model pairing is improved.

## Task sizing and context discipline

- Give one outcome per assignment. A task should fit a short inspect → edit → verify loop.
- Include only: goal, relevant files, constraints, acceptance checks, allowed tools/commands, and required report shape.
- Name files and symbols exactly. If discovery is required, ask for a short repository map before implementation.
- Define interfaces before parallel implementation. One writer owns a file or module at a time.
- Load the full handbook selectively. Put stable rules in `AGENTS.md`; link detailed references rather than pasting everything into every prompt.
- Keep output bounded: changed paths, one-paragraph summary, checks run, exact failure, open issue.
- Ask the model to stop and report blockers rather than inventing missing requirements or repeatedly guessing APIs.

## Use explicit checkpoints

For nontrivial changes, use separate, auditable stages:

1. **Inspect:** summarize existing behavior and relevant files; make no changes.
2. **Plan:** propose a short file-level plan and identify unknowns. For tiny mechanical edits, skip this stage.
3. **Implement:** make the smallest coherent change; do not clean unrelated code.
4. **Inspect diff:** state how each changed hunk serves the task; remove accidental changes.
5. **Verify:** run the exact project command(s), capture exit status and useful output.
6. **Review:** have a separate read-only reviewer inspect the final diff and evidence when the risk warrants it.

Do not let the same worker's “looks good” replace a command result or independent review. Avoid asking a weak model to repeat its own reasoning at length; ask for observable evidence.

## Prompt patterns that reduce failure

Prefer concrete instructions:

```text
Goal: [one observable behavior]
Relevant files: [short list; discover only if missing]
Constraints: [invariants, API, style, boundaries]
Tools: use repository search/read/edit/shell tools as needed; use web research for unknown or version-specific APIs.
Acceptance: [commands, assertions, runtime behavior]
Do not: [specific high-risk or out-of-scope actions]
Stop if: [missing dependency, destructive change, ambiguous product decision]
Report: changed paths; checks and results; remaining uncertainty.
```

Avoid compound requests such as “inspect everything, redesign architecture, implement, add tests, optimize, document, and commit.” Split them into deliverables with clear dependencies. Avoid contradictory demands (“change no files” and “implement”). Avoid praise/role-play text that competes with the actual requirements.

## Tool-use scaffold for local models

Weak models often fail by explaining a tool call instead of making it, selecting the wrong namespace, or hallucinating success. Make tool use observable:

- Tell the agent to inspect the available tool catalog first and use actual tool names/schema.
- Require a tool result before making claims that depend on the result.
- Ask for one high-value tool call at a time when tool sequencing is brittle.
- On a malformed call: read the returned error/schema, correct the arguments once, then stop after a bounded retry if it fails again.
- On a failed check: capture concise output, inspect the relevant code, make one focused repair, rerun the same check.
- Do not let a model run destructive commands, broad formatters, installs, exports, or external mutations just to “try something.” Inspect scope first.
- Verify with git diff/status and command output; never infer that files changed because the model says they did.

Skills also require an explicit load call in OpenCode. If a workflow is mandatory for a weak model, name its exact skill ID in the task prompt (or use `@skill-id`), verify the `skill` tool result, and inspect outputs for compliance. See [13 — Skills and Extensions](13-skills-and-extensions.md) for a compact starter skill set and [10 — Tool Use and Web Research](10-tool-use-and-web-research.md#skill-discovery-is-not-skill-execution) for activation details.

The agent should inspect all enabled OpenCode tools, but invoke only those that help this assignment. See [Tool Use and Web Research](10-tool-use-and-web-research.md) for capability discovery, permissions, and browsing rules.

## Bounded recovery and escalation

Set a retry budget. A practical default is two focused implementation attempts after the first failure, not unlimited self-repair. After each attempt, preserve the error and diff. Escalate to a stronger model, human, or different tool when:

- the same tool call fails twice;
- a version/API assumption remains unverified;
- changes repeatedly escape the file/scope boundary;
- the model cannot explain a failing assertion using source and logs;
- the task involves migrations, security, save data, physics/networking, or other high-cost regressions;
- the project cannot be run or checked and the result depends on runtime behavior.

Escalation output should contain a small package: task brief, current diff, exact failed command/output, environment/version, and what has already been tried. Do not resend a giant conversation history by default.

## Measure and tune the system

Keep a small “golden task” set drawn from the actual project: one code navigation task, one bounded bug fix, one test/CLI invocation, one structured scene edit if applicable, and one review task. Run it after changing model, quantization, tool server, or prompt configuration.

Track:

| Measure | Interpretation |
|---|---|
| Tool-call success / valid arguments | Whether model and harness work together |
| First-pass acceptance | Whether model fit and task brief are adequate |
| Scope violations / unrelated diff | Whether task boundaries are understood |
| Check pass rate and regressions | Whether generated edits are sound |
| Repair attempts / escalation rate | Where reliability breaks down |
| Time-to-accepted-change, including queue time | Actual throughput, especially on one GPU |
| Context truncation / lost constraints | Prompt and runtime sizing problems |

Change one major variable at a time. Compare accepted results, not just tokens per second or subjective fluency. More agents can reduce throughput when they share one GPU or modify overlapping files; start with one worker and add concurrency only when measured task time improves.

## Suggested routing

| Work | Default assignment |
|---|---|
| Repository map, exact file summary, mechanical edit | Local model with narrow brief |
| Small feature with existing pattern and test | Local model, single writer, explicit acceptance check |
| Unknown framework API or tricky engine issue | Web research / authoritative docs, then local implementation if confidence is adequate |
| Architecture, ambiguous requirements, high-impact review | Strong reasoning model or human decision owner |
| Visual/gameplay validation | Runtime-capable tool plus screenshot/input evidence; never infer from source alone |

These are starting assumptions. Calibrate them against the golden tasks and revise when measurements disagree.
