# 06 — Local Model Operations

## Local model does not mean local workflow

Inference can run locally while the coding harness still uses network access, remote MCP services, external package registries, analytics, or cloud tools. Inventory every endpoint and tool before describing a workflow as offline or private.

## Validate the actual model/harness pair

Do not choose a coding model from parameter count or a generic leaderboard alone. Run a small, reversible smoke task through the exact agent harness and inference runtime:

1. Read two named files and summarize their public contracts.
2. Make one small test-backed edit in a scratch branch.
3. Run a known local check through the shell tool.
4. Inspect the emitted diff and verify that the tool call was actually made.
5. Measure edit application, tool-call correctness, latency, retries, and context use.

A model that writes plausible code but cannot call the tools, return valid edits, or preserve context is not a suitable autonomous worker.

For a repeatable smoke-test sequence, task sizing, tool-call recovery, and escalation rules, see [11 — Weak-Model Reliability](11-weak-model-reliability.md). Discover the actual tool catalog and require evidence of each important operation using [10 — Tool Use and Web Research](10-tool-use-and-web-research.md).

## Context and quantization

- Check the runtime's actual context setting; do not assume the model card's maximum is loaded.
- Estimate prompt size from system instructions, repository map, task brief, file contents, tool schemas, history, and expected output.
- Keep each worker's context focused on the brief and relevant files.
- Watch for truncation, automatic compaction, low output-token limits, and quantization-related edit errors.
- Keep exact commands and failure output, not entire unrelated logs.

Local runtimes differ. Aider's current Ollama guide warns that Ollama may default to a 2K context window and silently discard excess input unless configured; Aider's editing guide also documents edit-format errors and recommends reducing unnecessary context. These behaviors are specific to that tool/runtime combination, but the general lesson is to verify the effective context rather than trusting a configured maximum. See [Aider with Ollama](https://aider.chat/docs/llms/ollama.html) and [Aider file-editing problems](https://aider.chat/docs/troubleshooting/edit-errors.html).

## Hardware and concurrency

- Record runtime, model tag, quantization, context size, GPU/CPU placement, memory use, and tokens per second.
- Do not load several large model workers simultaneously unless memory allows it.
- If requests serialize on one GPU, extra parallel agents add queueing, prompt overhead, and merge risk rather than throughput.
- Prefer one writer and a separate review pass when hardware is constrained.
- Reserve larger models or cloud calls for architecture, uncertain API work, or high-risk review when that is allowed and cost-effective.

One creator's side-by-side game experiment reported 42 minutes for three local Qwen workers sharing one GPU versus 16 minutes for a single hosted model. It was one run and self-reported, so treat it as a warning about shared-resource contention, not a general benchmark. See [the hybrid local-worker case](08-field-cases.md#case-5-opus-plans-local-qwen-codes-a-five-level-game).

## Model selection by task

| Model capability | Best starting work | Guardrail |
|---|---|---|
| Small local model with uneven tool use | Exact edits, data rows, mechanical changes, source summaries | Very small briefs; verify every tool call and edit |
| Mid-size local coder with working tools | Bounded modules, tests, bug fixes, small vertical slices | Explicit contracts, context budget, targeted test |
| Strong hosted or local reasoning model | Planning, architecture, complex debugging, final review | Do not let a plan substitute for runtime evidence |
| Vision-capable model | Screenshot comparison and visual QA | Supply reference, scale, and expected state |

This table is a routing hypothesis, not a model ranking. Benchmark against representative repository tasks.

## Compact prompts and progressive context

Cline's local-model guide recommends enabling its compact prompt and keeping tasks focused; its stated goal is to reduce prompt overhead for local inference. This is a harness-specific setting, but supports the general practice of loading instructions progressively instead of replaying every guide on every request. See [Cline local models](https://github.com/cline/cline/blob/main/docs/running-models-locally/overview.mdx).

Use:

- short global rules;
- task-specific excerpts;
- small file allowlists;
- on-demand engine/API references;
- a fresh context for independent tasks;
- the same worker context for a bounded repair when continuity helps.

## Measure workflow quality

Track a small sample of real tasks:

| Metric | What it reveals |
|---|---|
| First-pass acceptance | Brief clarity and model fit |
| Tool-call success rate | Harness/model compatibility |
| Test pass rate after first edit | Implementation reliability |
| Repair attempts per accepted task | Rework and prompt gaps |
| Reviewer defect findings | Whether the review gate adds value |
| Median time and queue time | Local model bottlenecks |
| Context size / truncation incidents | Prompt bloat and runtime limits |
| Changed lines outside task scope | Boundary-following quality |
| Runtime defects after test pass | Gaps in test coverage and playtesting |

Do not optimize only for generated tokens or tasks completed. A low-cost agent that creates unreviewable diffs or regressions is not efficient.

