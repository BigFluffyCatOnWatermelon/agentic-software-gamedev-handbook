# 07 — Harness Adapters

## Keep the workflow portable

Preserve the task contract, ownership boundaries, test evidence, and review verdict when changing harnesses. Translate those ideas into each tool's actual configuration; do not assume that “agent”, “subagent”, “command”, “tool”, or permission has the same behavior across products or versions.

## OpenCode

OpenCode has named agents with primary/subagent modes, explicit models, descriptions, permissions, and a subagent tool. Use it when separate role prompts and model routing are useful.

Operational rules:

- Set the primary agent and default model deliberately; changing an agent does not necessarily change a model already stored in an existing session.
- Give each worker an explicit model when it must differ from the parent. A subagent without its own model may inherit the parent's session model.
- Describe subagents by the task for which the parent should choose them.
- Restrict reviewer permissions so it cannot edit the patch it reviews.
- Restrict parent subagent permissions to the intended worker set.
- Keep role-specific prompt files in agent profiles. Keep repository rules in repository instruction files.
- Start a new session to verify changed defaults.

Check the installed-version schema against the [OpenCode Agents documentation](https://opencode.ai/docs/agents/), [Instructions documentation](https://opencode.ai/docs/instructions/), and [MCP documentation](https://opencode.ai/docs/mcp-servers/).

For the current session's tool catalog, permission-aware tool selection, and web research workflow, follow [10 — Tool Use and Web Research](10-tool-use-and-web-research.md). Do not assume a tool is enabled just because it is documented by OpenCode; inspect the actual session catalog.

## Aider

Aider is a direct code-editing pair-programming tool. Its repository map and explicit file addition can help narrow context; its chat modes separate asking, architecture, and code editing. It can connect to Ollama and OpenAI-compatible local endpoints.

Operational rules:

- Add only files relevant to the task; allow the repository map to supply broader structure.
- Verify the actual Ollama context size and edit behavior.
- Review the diff and run checks after the edit.
- Use its architect/editor model split only when both roles improve the task enough to justify handoff.

See [Aider usage](https://aider.chat/docs/usage), [Ollama setup](https://aider.chat/docs/llms/ollama.html), and [local-model caveats](https://aider.chat/docs/llms.html).

## Cline

Cline supports local runtimes including Ollama and LM Studio. Its official local-model guide recommends a compact prompt and focused tasks.

Operational rules:

- Confirm the local server is running and the intended model is loaded.
- Test that the selected model can use the tools required by the task.
- Keep task context small and open a fresh task when unrelated history accumulates.
- Do not assume its local setup has OpenCode's subagent semantics.

See [Cline's local-model guide](https://github.com/cline/cline/blob/main/docs/running-models-locally/overview.mdx).

## Godot workflows and editor tools

Use the project-owned Godot CLI, scripts, tests, and version-pinned MCP tools. A Godot MCP bridge can expose scene, resource, editor, diagnostics, runtime, and screenshot operations, but each server adds a dependency and permission boundary. Follow [12 — Godot Agent Workflow](12-godot-agent-workflow.md) for the verification ladder, runtime/visual checks, and MCP review. Unity's editor also documents batch mode and project-owned execute methods in its [command-line reference](https://docs.unity.com/en-us/engine/6000.5/manual/unity-editor/command-line-arguments/editor).

## Version discipline

Before copying a config:

1. Check the installed harness version.
2. Read its current official schema/docs.
3. Confirm role mode, model ID, tool name, and permission semantics.
4. Run a harmless model/tool smoke test.
5. Keep a working backup or version-control diff for the config.

