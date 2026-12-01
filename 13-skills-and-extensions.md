# 13 — Skills and Extensions: What to Add

## First principle: keep the stack small

An extension is useful only if it improves a repeated task enough to justify its prompt/context cost, setup, permissions, updates, and failure modes. More skills and MCP tools do not make a local model smarter. Large catalogs can make selection harder; verbose tool schemas and results can crowd out code and task requirements.

Use the native OpenCode file, shell, edit, web search, and subagent tools first. Add one extension at a time, then measure whether the same representative tasks get more reliable. Keep capability additions separate from procedure additions:

- **Skill:** instructions and supporting files that teach a procedure.
- **MCP server:** callable tools that connect the agent to an application or data source.
- **OpenCode plugin:** executable extension code that can add behavior, tools, hooks, UI, or MCP/skill loading. Review and trust it like code.
- **CLI:** often a narrower and more context-efficient way to use an existing program than exposing a large MCP catalog.

See [OpenCode's Skills](https://opencode.ai/docs/skills/), [MCP](https://opencode.ai/docs/mcp-servers/), and [Plugins](https://opencode.ai/docs/plugins/) documentation for the installed version. These interfaces evolve; verify version-specific config before copying examples.

## Recommended starter set for software and games

| Priority | Candidate | Why it can help | Keep it bounded |
|---|---|---|---|
| 1 | Project-local `AGENTS.md` plus 4–6 small skills | Reliable repository conventions, debugging, implementation, review, and verification procedures | Put short universal rules in `AGENTS.md`; load detailed skills only for matching tasks |
| 2 | Godot CLI and project-owned scripts | Deterministic import/load/run/export checks that work without an editor bridge | Use project/version-specific commands; capture exit code and logs |
| 3 | One Godot MCP/editor bridge, only if runtime/editor state is needed | Scene-tree inspection, live input, runtime properties, logs, screenshots, or undoable editor operations | Pin/review server and plugin; expose only project-relevant tools; do not install competing bridges together |
| 4 | Context7 or official docs via web search/fetch | Reduces stale API guesses for libraries and changing framework versions | Use when API/version uncertainty exists; cross-check with official docs and installed version |
| 5 | Playwright CLI + skill, or Playwright MCP for browser-heavy QA | Browser-based application testing and visual interaction | Prefer CLI/skill for repeated coding workflows when adequate; use MCP when interactive page state helps |
| Optional | GitHub CLI (`gh`) or GitHub MCP | Issues, PRs, and repository operations | `gh` is often enough; use MCP only when structured GitHub reads/actions add real value |
| Optional | Context/memory/status UI plugin | Workflow state or observability | Add only after repeated pain; verify what data it stores or sends |

For Godot, the strongest high-value additions are usually a project-specific verification skill and a single tested Godot runtime/editor bridge. A library of dozens of generic skills or a large multi-agent plugin is not the first fix for a weak local coder.

## Skills to write for a weak local model

Prefer a few small, explicit skills over a huge imported bundle:

1. **`repo-orientation`** — identify project type, architecture, scripts, existing checks, and dirty files; return a concise map.
2. **`bounded-implementation`** — edit only owned files, follow an existing pattern, inspect diff, run named checks, report evidence.
3. **`bug-investigation`** — reproduce, capture error, locate source, form one falsifiable cause, repair narrowly, rerun reproduction.
4. **`code-review`** — read-only, findings first, exact file/line, consequence and reproduction; don't rewrite the patch.
5. **`godot-feature`** — use the installed version's APIs, inspect scene/resource conventions, implement one behavior, run required Godot checks.
6. **`godot-visual-qa`** — launch a named scene, perform an explicit input sequence, capture a fresh screenshot/logs, assess visible criteria.

Give each `SKILL.md` a short description that states the concrete trigger and expected use. Use unique, predictable skill IDs. Keep long tables and reference excerpts in files that the skill asks the agent to read, instead of loading them for every task. For required workflows, explicitly call the skill; automatic matching is a convenience, not a compliance guarantee. See [Skill Activation Assurance](10-tool-use-and-web-research.md#skill-discovery-is-not-skill-execution).

## Skills and plugins worth evaluating

These are candidates, not an endorsement or a claim that the author has validated them against your project:

- **[obra/superpowers](https://github.com/obra/superpowers)** — skills for plan, TDD, debugging, review, and collaboration. Its repository documents OpenCode-specific installation. Useful if you want a fuller engineering method; inspect its workflow, because a comprehensive process can overburden a small local model or a tiny change.
- **[pbzona/godot-skills](https://github.com/pbzona/godot-skills)** — a selectable collection of Godot 4 and engine-agnostic game-development skills. Review individual skills for engine version and conventions; install only the relevant ones.
- **[EL4CTEO/godot-skills](https://github.com/EL4CTEO/godot-skills)** — a newer Godot-specific skills set advertised for several coding agents, including OpenCode. It is a fast-moving community project; inspect content, version assumptions, and licenses before adoption. Its advertised skill count and version claims are not independent quality evidence.
- **[Context7](https://github.com/upstash/context7)** — library-documentation lookup with OpenCode installation paths. Useful for versioned libraries, but prefer the official docs/site and still verify the installed package version.
- **[Microsoft Playwright MCP / CLI](https://github.com/microsoft/playwright-mcp)** — browser automation. Microsoft now describes CLI + skills as potentially more token-efficient for coding agents than MCP's large schemas and accessibility output; use MCP when its structured browser controls are valuable.
- **[OpenCode-loaded](https://github.com/not-eexto/opencode-loaded)** — a community UI plugin that shows loaded instructions, skills, agents, commands, references, MCP servers, and plugins. Potentially useful to diagnose “installed but not loaded”; check its current version/client compatibility and treat the listing as availability evidence, not proof the model followed a skill.
- **Oh My OpenAgent / similar orchestration plugins** — public configs use these for agent roles, model routing, background tasks, and orchestration. Consider only if you need that complexity and can map every agent to a model that actually supports its tools. For a local-first setup, first test native OpenCode subagents with one coder and one read-only reviewer.

## What public OpenCode users report using

As of 2026-12-01, this review found public config repositories and community posts mentioning these patterns:

- **Skills + `AGENTS.md` + custom commands:** repository instructions for always-on rules, skills for reusable task procedures, and commands for repeatable workflows. One local-model skill pack says it inlines some workflows in commands because smaller models may echo a “load the skill” meta-instruction instead of calling the skill tool ([creator discussion](https://www.reddit.com/r/LocalLLaMA/comments/1swf37n/opencodepowerpack_claude_code_skills_ported_to/)).
- **Context7 + Playwright + GitHub/filesystem integrations:** listed by an OpenCode user for library docs, browser testing, and repository/app actions ([community thread](https://www.reddit.com/r/opencode/comments/1xcduol/what_tools_skills_and_mcps_are_you_using_with/)). This is one user's setup, not a usage survey.
- **Agent orchestration plugins:** a public, inspectable configuration repository documents `oh-my-openagent`, with distinct planner, coder, reviewer, explorer, and librarian roles plus a proxy-routed MCP approach that avoids injecting every MCP's tools into all sessions ([config repository](https://github.com/5kahoisaac/opencode-configs)). The repository describes its own setup; it does not prove that the stack beats a simpler configuration.
- **Domain-specific Godot bridge + skills:** community Godot projects combine engine-aware instructions/checks with MCP tools for Godot runtime/editor state. These remain project-specific, version-sensitive integrations; use the [Godot workflow](12-godot-agent-workflow.md) to review them.
- **Tool/catalog observability:** users build or install UI/status plugins to see which instructions, skills, and MCPs are loaded. This directly addresses a real operational question: whether the intended context reached the session.

These examples show what people have configured, not controlled evidence of higher quality or broad popularity. A config repository is stronger evidence of actual wiring than a promotional video; a comment is a self-report; star/download rankings do not establish effectiveness. Prefer the public repo/config itself when available and record date/version.

## Plugin and MCP review checklist

Before enabling an extension:

1. Read source, license, release history, installation scripts, and exact OpenCode version requirements.
2. Identify network calls, credentials, subprocesses, file writes, telemetry, and permissions.
3. Check whether a built-in tool or simple CLI already solves the task.
4. Pin the version or commit; do not run an unreviewed install script from a moving branch.
5. Scope credentials and filesystem access to the project/function needed.
6. Inspect actual loaded plugin/skill/MCP state after restarting if required.
7. Run one small representative task and inspect tool trace, context growth, output quality, and failure recovery.
8. Remove or disable it if it duplicates tools, increases errors/context, or is no longer maintained.

Never install all popular extensions at once. Add one, benchmark the same golden task, then decide whether to keep it. For external research and tool-output handling, follow [10 — Tool Use and Web Research](10-tool-use-and-web-research.md).
