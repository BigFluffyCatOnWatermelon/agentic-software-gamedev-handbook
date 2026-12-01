# 09 — References and Research Method

## Research date

Sources were checked on 2026-12-01. Tool docs are living pages. Re-check the installed version, current schema, model IDs, and engine flags before using examples.

## Canonical tool and engine documentation

| Source | Used for | Notes |
|---|---|---|
| [OpenCode Agents](https://opencode.ai/docs/agents/) | Primary/subagent modes, explicit models, permissions, descriptions, step limits | Current OpenCode agent configuration reference |
| [OpenCode Instructions](https://opencode.ai/docs/instructions/) | How agent, repository, and configured instructions are assembled | Instructions are combined; keep role-specific guidance scoped |
| [OpenCode MCP servers](https://opencode.ai/docs/mcp-servers/) | Adding editor/runtime tools | Verify each server's permissions and endpoint |
| [OpenCode Skills](https://opencode.ai/docs/skills/) | Skill discovery, IDs, loading, permissions, and troubleshooting | Skill descriptions are advertised; the agent loads the body through the `skill` tool or explicit `@skill-id` |
| [OpenCode Tools](https://opencode.ai/docs/tools/) | Current built-in and extension tool catalog | The live session catalog depends on configuration, model, and permissions |
| [OpenCode Plugins](https://opencode.ai/docs/plugins) | Installing, pinning, listing, updating, and disabling plugins | Plugins are executable code; review source and compatibility |
| [OpenCode Compaction](https://opencode.ai/docs/compaction/) | Automatic and manual conversation compaction | Compaction is lossy; background summaries are in-memory and do not survive restart |
| [OpenCode Instructions](https://opencode.ai/docs/instructions) | `AGENTS.md` discovery and instruction loading | Keep project guidance concise and verify the active workspace/root |
| [Git documentation](https://git-scm.com/docs) | Commands and repository operations | Inspect the command's effects before mutating shared history or files |
| [Git worktree](https://git-scm.com/docs/git-worktree) | Isolating parallel work | Inspect dirtiness before removing a worktree |
| [henokase/opencode-memory](https://github.com/henokase/opencode-memory) | Example of local Markdown memory and explicit capture commands | Third-party plugin design claim; inspect write behavior and test recovery before relying on it |
| [jadmadi/opencode-memory checkpoint design](https://github.com/jadmadi/opencode-memory/blob/main/docs/compose/spec/memory.md) | Example project memory, session checkpoint, and compaction hook design | Repository spec reports tests; this handbook did not execute the plugin |
| [Context7 OpenCode setup](https://github.com/upstash/context7/blob/master/docs/clients/opencode.mdx) | Version-aware library documentation lookup | Compare CLI/plugin/MCP setup and current API requirements |
| [Microsoft Playwright MCP](https://github.com/microsoft/playwright-mcp) | Browser-based application QA | Compare MCP with the CLI + skill approach for context cost |
| [Superpowers](https://github.com/obra/superpowers) | Reusable software workflow skills | Inspect OpenCode-specific install instructions and workflow overhead |
| [pbzona Godot Skills](https://github.com/pbzona/godot-skills) | Selective Godot and game-design skills | Review individual skills for engine version and project conventions |
| [OpenCode user configuration example](https://github.com/5kahoisaac/opencode-configs) | Public example of agents, plugin orchestration, MCP proxying, and role routing | Owner-maintained example, not a controlled comparison |
| [OpenCode skill activation discussion](https://www.reddit.com/r/opencodeCLI/comments/1t77qii/skills_almost_never_load_dynamically/) | Community reports of inconsistent automatic skill calls | Anecdotal; use to motivate trace-level verification, not infer prevalence |
| [OpenCode tool/skill/MCP discussion](https://www.reddit.com/r/opencode/comments/1xcduol/what_tools_skills_and_mcps_are_you_using_with/) | Community-reported Context7, Playwright, GitHub/filesystem, and skill setups | One user's report, not a survey |
| [Aider with Ollama](https://aider.chat/docs/llms/ollama.html) | Local model setup and effective context | Current guide documents a 2K Ollama default warning and context configuration |
| [Aider file-editing problems](https://aider.chat/docs/troubleshooting/edit-errors.html) | Context bloat, local edit-format failures, quantization caveats | Aider-specific behavior; generalize only as a risk to verify |
| [Aider usage](https://aider.chat/docs/usage.html) | Repo map, file scoping, chat-mode behavior | Use the current usage docs for command changes |
| [Cline local models](https://github.com/cline/cline/blob/main/docs/running-models-locally/overview.mdx) | Local runtimes, compact prompt, focused tasks | Project-source documentation, current branch may evolve |
| [Godot command-line tutorial](https://docs.godotengine.org/en/stable/tutorials/editor/command_line_tutorial.html) | Headless, project path, editor, import, script, export flags | “Stable” page; pin guidance to the project's Godot version |
| [Unity Editor CLI reference](https://docs.unity.com/en-us/engine/6000.5/manual/unity-editor/command-line-arguments/editor) | Batch mode and project-owned execute methods | Versioned Unity 6000.5 documentation |

## Public project and creator sources

| Case | Source | Evidence inspected |
|---|---|---|
| OpenCode + local Qwen3.6 27B game comparison | [Reddit post](https://www.reddit.com/r/LocalLLM/comments/1t49wld/claude_code_opus_47_vs_opencode_qwen3627b_both/) | First-person same-prompt comparison, prompt and reported timing/token counts; no source repository linked |
| OpenCode + Lemonade local game workshop | [GitHub repository](https://github.com/lemonade-sdk/agentic-game-dev-space-battle) | Repository page lists OpenCode config, agents, game.html, setup and staged workshop instructions; not run in this research |
| Local Qwen3.6 BONESMITH | [Reddit post](https://www.reddit.com/r/Qwen_AI/comments/1ukzofa/qwen3627b_built_a_playable_roguelite_locally/) | First-person prompt iteration, model/runtime details in post/comments, attached game media; author says the harness was Bodega One, not OpenCode |
| Local OpenCode/Qwen Godot configuration | [GitHub repository](https://github.com/michael-conrad/godot-4-opencode-dev-test) | README and OpenCode setup card describe local model routing and Godot MCP; documentation and prototype claims, not a released-game proof |
| Opus planner + local Qwen3.8 coder | [Reddit post](https://www.reddit.com/r/Qwen_AI/comments/1xfgwp2/qwen_38_27b_wrote_a_whole_5level_game_on_my/) | First-person comparison and reported checklist; author discloses a connection to Atomic Agent and says each mode ran once |
| Local AI Agent Game Builder | [GitHub repository](https://github.com/dhancode/ai-agent-game-builder) | README describes local Qwen2.5-Coder, JavaScript/Pygame outputs, smoke tests, and bounded repair; not executed here |
| GodotForge | [GitHub repository](https://github.com/uriel215-dev/GodotForge) | README describes local Qwen3-Coder, agent pipeline, retry cap, and generated project shape; not executed here |
| Zombie Siege | [GitHub repository](https://github.com/aaquino49/Zombie-Siege) | Game, source layout, tests, scenario checks, and owner-described task workflow; this is a multi-provider analogue, not a local-model/OpenCode run |
| 49-agent game studio | [Author report](https://www.reddit.com/r/opencode/comments/1vwaz6b/i_built_a_49agent_game_dev_studio_that_runs_on/) and [repository](https://github.com/WindSeries83/ai-game-studio) | Author explicitly says no game has been released using it and real-project testing is pending |
| Small Rust/Ratatui game with OpenCode | [Author report](https://www.reddit.com/r/opencodeCLI/comments/1rboyul/first_vibe_coding_experiment_with_opencode/) | First-person anecdote; no source repository or repeatable test attached |

## Evidence method

Classify a claim by the strongest artifact available:

- **A — Inspectable artifact:** source/config, game or tests, and run instructions are available. This still does not mean this handbook executed them.
- **B — Creator report:** first-person post/video describes the setup and output, but code or an independent reproduction is missing.
- **C — Architecture claim:** agent lists, configs, or pipeline descriptions exist, but no working outcome is demonstrated.

Prefer primary sources: the author's repository, project documentation, test instructions, and direct first-person report. Use secondary reporting only to locate primary material or establish context. Treat stars, upvotes, screenshots, and author metrics as weak signals, not proof of quality.

For quantitative claims, record the task, model and quantization, hardware, harness, prompt, number of runs, evaluation checks, and whether the result was independently reproduced. If any of those are absent, state that limitation beside the claim.

## Reproduction status

The repositories and reports above were inspected through public source pages. No game, benchmark, local model, or editor project was executed as part of this documentation research. The handbook therefore labels source visibility separately from independent execution.

