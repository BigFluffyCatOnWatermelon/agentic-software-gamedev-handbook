# 08 — Field Cases

## How to read these cases

These are real public repositories or first-person creator reports located during research on 2026-12-01. “Verified” here means the source was directly inspected and its claims were classified; it does not mean this handbook reran the author's hardware, models, or game.

Evidence labels:

- **A — Inspectable artifact:** repository includes relevant source/config and a game, test, or reproducible workflow. The handbook author did not execute it unless explicitly stated.
- **B — Creator report:** first-person post/video with a described output, but incomplete code or independent reproduction.
- **C — Architecture claim:** configuration or pipeline description without a demonstrated shipped game.

## Case 1 — OpenCode + local Qwen builds a small roguelite

**Source:** [OpenCode versus Claude Code, same prompt](https://www.reddit.com/r/LocalLLM/comments/1t49wld/claude_code_opus_47_vs_opencode_qwen3627b_both/)

**Claim:** The author says they used two side-by-side VS Code devcontainers with the same prompt and no plugins, follow-up prompts, or manual fixes. OpenCode used a local Qwen3.6 27B model. The reported game included movement/combat, procedural world, enemies, item drops, swapping UI, and restart. The author reports 15 minutes and 64K tokens for the OpenCode run.

**Evidence:** B. First-person comparison and a detailed prompt are present. No source repository, test suite, or independently repeatable artifact is linked in the post. Timing, token counts, and “working game” are the author's own report.

**Transferable lesson:** Even the one-shot prompt contains a fixed project layout, named modules, controls, and feature boundaries. Use it as an example of greenfield specificity, not proof that one-shot prompting is reliable for mature repositories.

## Case 2 — OpenCode + Lemonade + local Qwen game workshop

**Source:** [Space Blaster agentic game-development workshop](https://github.com/lemonade-sdk/agentic-game-dev-space-battle)

**Claim/artifact:** The repository describes a runnable, single-file HTML canvas shooter built through OpenCode connected to a local Lemonade model server. It specifies Qwen3.6-35B-A3B ThinkingCoder and gives the user a sequence: visual layer, movement/physics, gameplay rules, then optional polish and boss agents. The repository lists both an OpenCode config and a game.html artifact.

**Evidence:** A for the repository/config/workshop artifact. This handbook inspected the repository page and instructions, but did not clone or run the game. It is a workshop, not evidence of production-scale game development.

**Transferable lesson:** A staged, visible build lets a person catch a bad foundation before later agents extend it. Keep optional specialists out until the core loop works. The sample routes sequential edits to one target file, so preserve the order and inspect after each agent.

## Case 3 — BONESMITH: local Qwen with a vertical-slice gate

**Source:** [Creator's Qwen3.6 BONESMITH report](https://www.reddit.com/r/Qwen_AI/comments/1ukzofa/qwen3627b_built_a_playable_roguelite_locally/)

**Claim:** The author says Qwen3.6 27B running locally through llama.cpp produced a one-file canvas action-platformer with procedural art and WebAudio. They report the first loose prompt soft-locked and lacked audio, then improved after adding a vertical-slice-first requirement, QA gate, separate world/UI canvases, and anti-soft-lock rules. They also report needing a literal sprite-construction recipe. A follow-up says the model ran on a 5090 with 32 GB VRAM.

**Evidence:** B. First-person text and a gameplay image/video are available. The author later says the harness was their own Bodega One, not OpenCode. No game source repository or independent reproduction is linked.

**Transferable lesson:** Scope gates and visual construction details can matter more than adding more agent roles. Treat this as a prompt-design anecdote, not an OpenCode result or comparative benchmark.

## Case 4 — OpenCode + Ollama + Qwen for Godot

**Source:** [Godot 4 + OpenCode + Qwen orchestration repository](https://github.com/michael-conrad/godot-4-opencode-dev-test)

**Claim/artifact:** The repository describes local Ollama roles for orchestration, Godot implementation, and spec review, and documents MCP access to Godot tooling. A native OpenCode setup card assigns separate models to a coder and a read-only spec reviewer; the README also describes a 12-agent local routing system.

**Evidence:** A for inspectable configuration and workflow documentation; C for claims of working end-to-end game quality. This is a research/test repository, not a demonstrated shipped game. Its README and native-setup card describe different routing layers, so inspect the current files before copying either design.

**Transferable lesson:** Separate the engine-specific API lookup and read-only review from code writing. Avoid copying the 12-model footprint unless measurements show each route is useful; many agent names alone do not prove higher throughput.

## Case 5 — Strong planner, local Qwen coder, five-level game

**Source:** [Opus plans; local Qwen3.8 writes a five-level game](https://www.reddit.com/r/Qwen_AI/comments/1xfgwp2/qwen_38_27b_wrote_a_whole_5level_game_on_my/)

**Claim:** The author reports a same-prompt comparison in Atomic Agent: one run used Opus alone; another used Opus for planning/review and local Qwen3.8 27B for code, with three workers sharing one GPU. They report a playable five-level game, one miss in a 25-check list, 42 minutes versus 16 minutes, and lower hosted-model spend. A comment discloses that the author works on Atomic Agent; the author says the comparison was one run per mode and the pass/fail came from a script.

**Evidence:** B. Detailed creator report and explicit affiliation disclosure, but one run per mode and no independent benchmark. This is an analogue to OpenCode, not an OpenCode run.

**Transferable lesson:** The planner/worker split can reserve expensive reasoning for briefs and review, while a local model writes bounded code. Three workers on one GPU can increase latency; measure concurrency before enabling it.

## Case 6 — Fully local multi-agent game-builder prototypes

**Sources:** [AI Agent Game Builder](https://github.com/dhancode/ai-agent-game-builder) and [GodotForge](https://github.com/uriel215-dev/GodotForge).

**Claim/artifact:** AI Agent Game Builder describes a local Ollama/Qwen2.5-Coder 1.5B pipeline that emits browser and Pygame builds, runs headless JavaScript/Python smoke checks, and routes a bounded repair to the failing file. GodotForge describes a local Qwen3-Coder 30B-A3B pipeline with specialized Godot scene, code, test, repair, and runtime-fix roles, capped retries, and generated project outputs.

**Evidence:** A for inspectable repositories and pipeline descriptions. The claims of playability and autonomous repair are author claims; this handbook did not execute these repositories. Both should be treated as prototypes, not production quality guarantees.

**Transferable lesson:** A small number of deterministic gates plus a bounded repair loop is more useful than unbounded regeneration. A 1.5B prototype illustrates narrow automation only; do not infer that a very small model will perform similarly in a different harness or codebase.

## Case 7 — A finished Godot game with an auditable agent workflow

**Source:** [Zombie Siege repository](https://github.com/aaquino49/Zombie-Siege)

**Claim/artifact:** The repository contains a playable top-down Godot colony-survival game, project instructions, source, tests, scenario screenshots, task/decision records, and a Python orchestrator. The author reports 231 tasks, 198 shipped and 33 dropped, 12 milestones, and about 1,000 tests. The documented implementation team used Claude, Gemini, and ChatGPT; OpenCode is listed as a supported runner option, not as the recorded main coding model.

**Evidence:** A for inspectable project and test/run instructions; task counts and agent history are author-reported. The handbook did not execute the game or audit the agent-run logs.

**Transferable lesson:** Task state, design decisions, assumptions, automated scenario checks, and a tested runnable build make agent work reviewable. The implementation uses a custom Python coordinator, so it is a workflow analogue, not a native OpenCode setup or local-model example.

## Case 8 — A large OpenCode game studio that is explicitly unproven

**Source:** [49-agent game-studio project and author disclosure](https://www.reddit.com/r/opencode/comments/1vwaz6b/i_built_a_49agent_game_dev_studio_that_runs_on/)

**Claim:** The author describes 49 agents, 73 skills, platform-specific generators, and a full game pipeline. They explicitly state they have not released a game with it and have not tested the workflow on a real project.

**Evidence:** C for demonstrated game outcomes; the architecture repository is inspectable at [ai-game-studio](https://github.com/WindSeries83/ai-game-studio).

**Transferable lesson:** Treat agent count and workflow breadth as design documentation, not evidence of efficiency. Start with the smallest set of roles that closes a real feedback loop.

## Case 9 — Small OpenCode game made through interactive iteration

**Source:** [First OpenCode game experiment](https://www.reddit.com/r/opencodeCLI/comments/1rboyul/first_vibe_coding_experiment_with_opencode/)

**Claim:** A veteran software engineer reports making a small Rust + Ratatui game in a couple of hours with OpenCode's Build agent and Big Pickle. They describe giving interactive directions and running the result, with a second attempt fixing the remaining reported issues.

**Evidence:** B. First-person anecdote, no source repository or repeatable test attached.

**Transferable lesson:** For tiny disposable prototypes, interactive observation and a short feedback loop can beat elaborate multi-agent planning. Do not extrapolate the claimed first-pass rate to a production game or unfamiliar codebase.

