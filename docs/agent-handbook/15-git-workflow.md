# 15 — Git Workflow for Coding Agents

## Purpose and ownership

Git is the shared record of source changes and task isolation. The orchestrator owns integration and final status; an implementer owns only the files and worktree named in its brief. Git commands can destroy, overwrite, publish, or expose work, so inspect state before choosing an operation.

Do not assume the worktree is clean or that every change belongs to the current task. Uncommitted and staged changes may be the user's work. Preserve them unless the user explicitly directs otherwise.

## Before any edit or Git operation

Run and inspect:

```sh
git status --short --branch
git branch --show-current
git diff --stat
git diff
git diff --cached --stat
git diff --cached
```

For a narrow task, inspect only the relevant diff hunks after confirming the full changed-file list. Record the base commit (`git rev-parse HEAD`) if the task needs auditable before/after comparison. Also inspect ignored/untracked files when generated assets, build output, or engine metadata matter.

Do not treat `git status` as incidental housekeeping. It determines what the agent is allowed to stage, move, revert, merge, or remove.

## Branch and worktree policy

- Use the repository's existing branch and worktree conventions. Do not switch branches or move sessions until you understand whether local changes follow the worktree or could be left behind.
- For a single bounded task, work on the assigned branch/worktree. Do not create a branch by default if the user/repository workflow did not ask for it.
- For parallel implementation, give each writer a separate branch/worktree and a disjoint ownership boundary. One writer per shared directory/worktree.
- Keep the integration branch under orchestrator ownership. Workers report branch/worktree name, base commit, changed paths, and checks; they do not merge themselves unless explicitly assigned.
- Before creating a worktree, inspect the repository's worktree configuration and destination. Before removing one, inspect `git status` inside it and confirm no useful uncommitted work remains.
- Do not delete a worktree or branch merely because the task appears complete. Preserve it until its changes are integrated or explicitly discarded.

OpenCode includes worktree tools in some versions/configurations. Discover the tools actually available and inspect their semantics, especially whether removal can discard uncommitted changes. CLI fallback is `git worktree list` and `git worktree add`; verify the resulting path and branch before moving work into it.

## Editing and staging boundaries

- Keep changes inside the task allowlist. If integration requires another file, explain why and get the task scope updated before changing it.
- Do not run broad formatters, code generators, importers, or asset processors until you know their output scope. Inspect status immediately afterward.
- Stage explicit paths, not `git add .` or `git add -A`, unless you have rechecked that every change in the worktree belongs to this task and staging all is intentional.
- Never stage secrets, local settings, credentials, personal data, build output, caches, or editor state. Inspect the staged diff and filenames before any commit.
- Preserve meaningful generated files that the engine expects in source control. For Godot, inspect the repository's `.gitignore` and project conventions; do not blanket-delete `.godot/`, `.uid`, imported metadata, or asset sidecars based on generic advice.
- For binary assets and Git LFS, check `.gitattributes`, file sizes, and LFS availability before adding large files. Do not replace binary assets with text placeholders to make a diff easier.
- Treat submodules as separate repositories. Inspect both the submodule pointer and its internal status; do not silently update a submodule revision.

## Review the patch as a product artifact

Before handing work back, inspect:

1. `git status --short` and the complete file list.
2. `git diff --check` for whitespace errors.
3. `git diff` for unintended edits, deleted content, debug prints, secrets, generated files, or unrelated formatting.
4. `git diff --cached` separately if anything is staged.
5. Relevant tests/build/runtime evidence and whether the diff matches the task's acceptance criteria.

After integration or conflict resolution, inspect the resulting diff again. A clean merge or a command exit code of zero is not proof the behavior is correct.

## Commit policy

Do not commit, amend, rebase, cherry-pick, push, or create a release tag unless the user asked, the task brief explicitly assigns it, or repository automation requires it. These actions change shared history or publish work and can make recovery harder.

When a commit is authorized:

1. Confirm the intended branch/worktree and base.
2. Inspect all staged paths and `git diff --cached`.
3. Stage only the assigned paths.
4. Run required checks against the staged content.
5. Write a narrow message describing the behavior/change.
6. Create the commit, then inspect `git status`, `git show --stat --oneline HEAD`, and the final commit diff.
7. Report commit ID, included paths, checks, and any remaining uncommitted changes.

Never use `--amend` to rewrite a commit the agent did not create in the current task. Never force-push or rewrite shared history without explicit direction and a verified recovery plan.

## Conflict recovery

When a merge, rebase, cherry-pick, or patch application conflicts:

1. Stop and inspect `git status`; identify the operation in progress and every conflicted path.
2. Read both sides and relevant history. Do not choose “ours” or “theirs” globally without understanding the intended behavior.
3. Resolve one file at a time, preserving both requirements where possible. Ask for a decision if the two changes express incompatible product behavior.
4. Remove conflict markers and inspect the complete resolved diff.
5. Run checks for every affected interface/behavior, not only the file that conflicted.
6. Continue or abort only the operation currently in progress. Do not run a generic reset/clean sequence to escape the conflict.
7. Report which changes were kept, adapted, or dropped and why.

If the agent entered a conflict state unexpectedly, it must not erase the user's changes to restore a clean tree. Preserve a copy/patch or separate worktree before any recovery action that may discard state.

## Recovery from accidental changes

If a command or agent changes unexpected files:

1. Stop further mutations.
2. Capture `git status --short`, diff, and relevant command output.
3. Identify which changes predate the task using the initial status/base commit, logs, or user confirmation.
4. Revert only changes proven to belong to the current task and only when their original content is recoverable.
5. Do not use `git reset --hard`, `git clean -fd`, `git checkout -- .`, or broad restore commands as a shortcut. They can permanently discard user work.
6. Tell the user what was changed and recovered if any state may have been lost.

## Git details to include in a worker handoff

Every delegated worker reports:

```text
Branch/worktree:
Base commit:
Changed paths:
Pre-existing changes preserved:
Checks and results:
Commit created (if authorized):
Uncommitted/staged changes remaining:
```

The orchestrator records the integrated branch/worktree and dirty state in the project checkpoint. See [14 — Orchestrator Memory and Handoffs](14-orchestrator-memory-and-handoffs.md).

## References

- [Git documentation](https://git-scm.com/docs)
- [Git Book: Branching and Workflows](https://git-scm.com/book/en/v2/Git-Branching-Branching-Workflows)
- [Git worktree documentation](https://git-scm.com/docs/git-worktree)
- [OpenCode tools](https://opencode.ai/docs/tools/) for current session and worktree capabilities
