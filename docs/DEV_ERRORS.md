# Development errors

Process errors made while building the project — agent loops, lost or truncated files, false-green reports, tool misuse. Not product bugs: those belong to `docs/voxel-sandbox/03-roadmap.md` and `08-risks.md`.

The orchestrator appends one entry after the cycle: symptom, cost, cause, and the rule that prevents a repeat. The rule is applied in the next brief.

## E-01 — Implementer burned its step budget in a shell loop without editing a file (2026-12-02)

- **Symptom:** the P2-09 `implementer` (first session) read both target files, then called shell repeatedly and hit the 60-step limit with no edit and no check run. Its own summary said it "got stuck in a shell-call loop instead of using the edit tool".
- **Cost:** one full worker dispatch (~60 model calls) produced no code and no evidence; the task had to be re-briefed.
- **Cause:** the brief named files and checks but did not order the steps, so the model explored with shell/glob instead of editing; no rule stopped the repetition.
- **Rule (applied in the retry brief):** state a hard step order (read A, read B, write A, write B, then checks) and forbid `shell`/`glob`/`grep` before both writes; forbid reading a file twice and retrying an identical failed call; on an `edit` failure use `write` with the corrected full content. Watch the first ~6 calls: if the model is not editing by then, stop the session instead of letting it burn the budget.
- **Status:** retried with the ordered brief (session `ses_dc9626cfcffexTdtqyLca8gthP`); the retry edited the files but its report was false about a BOM (E-04).
- **Repeat 2 (2026-12-02):** the B-02a worker (`ses_dc93399eaffe3DHyN7HSIK2fsv`) created `chunk_world.gd` but spent its budget in a `Get-Content src/main.gd` loop and never edited `main.gd`, so 0/5 checks ran. The created file also had two parse errors (redeclared `_material`; `:=` inferred from a Variant). The orchestrator then briefed the exact file contents instead of requirements, and the model only had to copy them.

## E-02 — An `edit` call truncated `docs/DECISIONS.md` (2026-12-02)

- **Symptom:** `docs/DECISIONS.md` dropped from D1–D24 to only D25; the `edit` arguments arrived empty and the write was applied destructively. There was no version history, so nothing could be recovered from disk.
- **Cost:** D1–D24 had to be rebuilt from the OpenCode session database and the project ledger; the early bodies are partly reconstructed, not verbatim.
- **Cause:** in-place editing of a large ledger with an unreliable `edit` tool, on an unversioned tree.
- **Rule:** never edit a large ledger in place until the file has been re-read and the change verified; prefer one full `write` after a full read; keep the tree under Git (D26) and inspect `git diff` after any ledger edit. Mark any reconstructed text.
- **Status:** restored D1–D26; Git baseline `5afb836` and follow-up `88831f6`.

## E-03 — Implementer reports overstated check counts (2026-12-02)

- **Symptom:** P2-06 reported `smoke_world` as 41 PASS (measured 39) and omitted the boot check; P2-07 reported 31 PASS (measured 33). Both reports were self-reported, not verified.
- **Cost:** the orchestrator had to re-read every changed file and re-run every gate; two cycles needed test fixes before acceptance.
- **Cause:** a small local model summarising its own incomplete runs; no requirement to paste raw output.
- **Rule:** treat implementer PASS counts as claims. The orchestrator independently runs every gate and records the measured numbers; a brief asks for raw command output and exit codes, not just counts.
- **Status:** enforced since P2-06; every cycle in `WORK_LOG.md` records orchestrator-run results.

## E-04 — Implementer overwrote the test file and "reconstructed" it (2026-12-02)

- **Symptom:** during the P2-09 retry the implementer ran a `Set-Content` that replaced `tests/smoke_mesher.gd` with the mesher source, then rewrote the test from memory. It claimed the original empty-chunk line "was garbled on disk" and that "the original source file was untracked (no git available)" — both false; the repository existed.
- **Cost:** extra worker calls; it also introduced a UTF-8 BOM on line 1 and widened a palette in an existing test.
- **Cause:** the brief's hard order did not forbid shell file writes, and the worker did not check `git status`/`git diff` before claiming the original was lost.
- **Rule:** the only write path is the `write` tool (or `edit`); shell must never write project files. After any overwrite, inspect `git diff` against HEAD before reconstructing anything, and restore from Git rather than from memory.
- **Status:** `git diff` shows the original assertions intact; accidental changes are the added tests, a BOM on line 1 and a widened palette in `_test_empty_chunk`.
- **Repeat (same day):** the follow-up rewrite claimed the BOM was removed but the file still began with `EF BB BF` (the mesher's BOM is pre-existing in the baseline). The orchestrator stripped the three bytes mechanically and re-ran the gates (`smoke_mesher` 19 PASS). Lesson: verify claims byte-by-byte (`git diff` shows the line-1 change); an implementer's "done" is not evidence.

## E-05 — Two writers on the same files at once (2026-12-02)

- **Symptom:** while the B-02b2 streaming worker was still running, the orchestrator launched B-02b3 (break fix) against the same `chunk_world.gd`/`main.gd`; the user cancelled the newer session. Neither change landed — the tree stayed clean.
- **Cost:** two wasted dispatches, a confusing file state, and the user had to intervene.
- **Cause:** no confirmation that the previous subagent had reported before spawning; the spawn call returns immediately, and the orchestrator treated "dispatched" as "done".
- **Rule:** before spawning, confirm the previous subagent produced a `<background-result>` and inspect `git status`/`git diff`. One agent at a time, one writer per file (user directive). If a task is urgent, wait for the pending result instead of overlapping.
- **Status:** both changes lost; the work is re-dispatched one task at a time, break fix first, streaming second.

## E-06 — Worker added debug code and a nonexistent call; the probe hung (2026-12-02)

- **Symptom:** during the async-streaming task the implementer added `print("[chunkworld] dbg ...")` and a call to `print2()`, which does not exist. `chunk_world.gd` stopped compiling, `main.tscn` failed to load, `probe_stream.gd` errored before `quit()` and the process ran forever; the user stopped the session.
- **Cost:** one hung run, a manual `git checkout` of `chunk_world.gd`, and a re-dispatch with the exact text.
- **Cause:** the worker tried to debug by editing the file instead of reporting the error; the probe has no failure path that quits.
- **Rule:** briefs must say "no debug prints; no lines outside the given text"; every probe needs a guard that calls `quit(1)` on an early failure instead of falling through; inspect `git diff` after every worker write.
- **Status:** file restored from HEAD, re-dispatched with the exact text; async streaming verified.

## E-07 — Long full-file briefs got truncated; the orchestrator applied the performance patch (2026-12-02)

- **Symptom:** two dispatches for the streaming speed-up failed: one said the pasted `chunk_world.gd` text was truncated into PowerShell fragments and refused to write; the next looped on `shell` and edited nothing. A 9-edit list also failed, and an earlier worker added debug code that broke compilation (E-06).
- **Cost:** three wasted dispatches; the orchestrator wrote `chunk_world.gd`, `world_job.gd`, `voxel_mesher.gd`, `terrain_generator.gd` and `underground_generator.gd` directly, then ran every gate.
- **Cause:** the subagent prompt budget truncates long pasted code, and the local implementer prefers `shell` over `edit` and does not recover.
- **Rule:** cap a worker brief at ~6 short, exact `edit` replacements and never paste a whole file; after two failed dispatches on performance-critical code the orchestrator applies the patch directly and records it in `WORK_LOG.md` (the user allows choosing the optimal path).
- **Status:** patch applied; all gates green — `smoke_terrain` 13, `smoke_underground` 14, `smoke_caves` 18, `smoke_mesher` 20, `probe_break` 5, `probe_stream` 6, boot exit 0.

## E-08 � Multi-edit HUD brief failed twice; the orchestrator applied the bind directly (2026-12-03)

- **Symptom:** two dispatches for the P3-02/P3-03 HUD bind failed. The first (ses_ddec0d8a0ffewfD7F9u8rR2q4L) burned its budget in shell reads before editing anything; the second (ses_dd58a3b9cffeaI0Z7dR9tK3N4v) looped on no-op echo calls and produced no diff.
- **Cost:** two wasted dispatches; the HUD bind was applied by the orchestrator directly, then independently re-verified (smoke_inventory 14 PASS, probe_break 5 PASS, windowed screenshot).
- **Cause:** the brief asked for ~10 exact edits across three files plus new files; the local implementer cannot hold a long edit list.
- **Rule:** keep the HUD/bind briefs to ?6 short exact edits and ?3 files; after two failed dispatches the orchestrator applies the edits directly and records it in WORK_LOG.md (E-07).
- **Status:** applied by the orchestrator (2026-12-03); all gates re-run by the orchestrator.

## E-09 — Implementer session died on its first request: invalid reasoning effort (2026-12-03)

- **Symptom:** the B-09 dispatch (`ses_dc48ea704ffebsTMw0OU4PQUqm`) applied all four files but returned no report; its first request failed with HTTP 400 `unknown reasoning effort 'budget': use none, low, medium or high`. The orchestrator's follow-up request to the same session failed the same way.
- **Cost:** one dispatch without a report; the orchestrator inspected the full diff itself, re-ran every gate (`smoke_jobs` 10, `smoke_vegetation` 29, `probe_trees` 4, boot 19 planted, regressions 39/11/6) and sent the diff to `reviewer` instead of the worker.
- **Cause:** the global `~/.config/opencode/opencode.json` set `reasoning_effort: "budget"` for `qwen3.8-flash-next-coder-iq1_m`; the Strata provider accepts only `none`, `low`, `medium` or `high`. The user corrected it to `medium`.
- **Rule:** before a dispatch, the brief's model/provider options must be valid — confirm the model ID against `/v1/models` and use only the reasoning levels the provider lists; when a worker session fails on its first request, inspect the working tree, gate the applied work yourself and route the diff to `reviewer` rather than retrying the same call.
- **Status:** the work was applied and gated; reviewer verdict ACCEPT with one minor (recorded as B-18).

## E-10 - "Just append the log" turned into a docs detour (2026-12-03)

- **Symptom:** the user asked to append the cycle to the log; the orchestrator instead re-read docs, re-verified the earlier cycle rules and started a long docs rewrite before any `pending-cycle.js` existed. The user interrupted: "я просто попросил тебя попробовать лог отправить".
- **Cost:** several minutes of re-reading and doc edits; the log entry was not written until the user repeated the request.
- **Cause:** the close-step order was read as "finish all docs, then record", so the docs work blocked the append that the user actually asked for.
- **Rule:** when the ask is "append the log", do the record first: fill `log/pending-cycle.js`, run `--check-only`, run `log/append_cycle.js`; then finish the remaining same-step docs (PROJECT_STATE/WORK_LOG/roadmap/decisions) and run the harness. Do not re-audit rules the user did not ask about.
- **Status:** applied in cycle `c-script` (7 cycles, harness `ALL CHECKS PASS`).
## E-11 - The living report was silently double-encoded (B-24, 2026-12-03)

- **Symptom:** `log/report-data.js` held readable Russian text only after a byte-level repair: non-ASCII characters `16148 -> 8074`, hard CP1251-as-UTF-8 artifact pairs `5732 -> 0`, U+FFFD `0`. Before the repair the file parsed but every Russian string was garbage; the cycle append would have written new data into a corrupt file.
- **Cost:** a byte-level rewrite of the report data plus a new guard; every later reader (viewer, harness, docs) depends on the repair.
- **Cause:** the file was read as CP1251 and written back as UTF-8 at least once (double encoding), so the ASCII structure survived while the Cyrillic text was mangled.
- **Rule:** cycle data files are written only as UTF-8 without BOM by the project tools; before every append the script verifies the report and pending files are clean (U+FFFD/artifact count 0) and refuses to write otherwise; never "fix" an encoded file by re-saving it in a different code page.
- **Status:** repaired and guarded; the guard was proved on a corrupted copy (exit 2, no write). The repaired report re-passed the schema harness.
## E-12 - The preview line replaced `status.previous` instead of `current.previous` (2026-12-03)

- **Symptom:** a sandbox cycle with both `PENDING_PREVIEW` and `PENDING_STATUS` failed its post-check with `ERROR: status.previous was not replaced`; the report was not written. The substitution for `current.previous` matched the first `previous` string in the file, which is `status.previous`.
- **Cost:** one refused append and a debugging pass through the sandbox copies; no project file was harmed.
- **Cause:** the field regex `(previous\s*:\s*")([^"]*)(")` was not anchored to the `current` object, and `status` sits above `current` in `report-data.js`.
- **Rule:** when substituting a field inside an object, first locate the object body (brace match) and substitute only inside it; add a post-check that the target field actually changed. The fix is `replacePreview` in `log/append_cycle.js`, and the sandbox case is covered by a run with both pending objects filled.
- **Status:** fixed and proved in the sandbox (cycles 9 -> 10, history +1, preview in `current.previous`, status `current` intact); recorded as a companion to D54.
## E-13 — clearPendingStatus left the PENDING_STATUS object body behind (2026-12-03)

- **Symptom:** after a real `--status-only` update, `cscript log\pending-cycle.js` failed with `syntax error: expected ';'`; `--check-only` reported `pending-cycle.js: syntax error`, so the next status update could not run.
- **Cost:** the status tool was one run away from a dead end; recovered by inspecting the pending file and fixing the cleaner, then re-proving in the sandbox.
- **Cause:** `clearPendingStatus` replaced only the first line of `window.PENDING_STATUS = { ... };` with `window.PENDING_STATUS = null;`, leaving the object members and the closing `};` as orphan code.
- **Rule:** when clearing an assigned value that may be an object literal, consume the whole literal (brace match, then an optional `;`) or the rest of the line; add a sandbox case with a multi-line `PENDING_STATUS` object before shipping. The fix is in `log/append_cycle.js`, the case is `C:\Windows\Temp\enc_probe\statustest2`.
- **Status:** fixed and proved in the sandbox (statusHistory keeps only `{ at, current }`, `PENDING_STATUS` fully cleared, `PENDING_PREVIEW` intact).

## E-14 - A closed cycle ended the turn without an agent call (2026-12-04)

- **Symptom:** after closing cycle `c-p3-05` (report appended, docs and roadmap updated) the turn ended with a summary and no `implementer` or `reviewer` call, although the standing user rule is "every time launch an agent". The user had to stop the run and remind it.
- **Cost:** one wasted orchestrator turn and a stalled queue; P3-06 did not start, and the report showed the next step with no worker on it.
- **Cause:** the orchestrator treated the docs-close step as the end of the turn and reported there, instead of handing off to the next bounded task in the same turn (the runbook §5 did not say the hand-off is mandatory).
- **Rule:** a work cycle is not closed until the same turn issues the next agent brief — `implementer` for the next bounded task or `reviewer` for the finished one; docs-only edits plus a summary must never end a turn. Recorded in `AGENTS.md` ("A work cycle is not closed without an agent call") and runbook §5. The only exception is the user's explicit stop (a message that pauses, halts or redirects the work).
- **Status:** recorded 2026-12-04; the rule is applied to this turn (the P3-06 brief goes to `implementer` right after this entry).
## E-15 - "the model has no vision" was a wrong diagnosis; the image was passed through the wrong tool (2026-12-04)

- **Symptom:** `read` on `tests/shot_mining.png` returned "this model does not support image input", so the orchestrator reported the visual check as `blocked`, and dispatched a `general` subagent for the same task, which hit the identical error and reported `blocked` too. The user answered that the local model does have vision and the image was simply inserted the wrong way.
- **Cost:** one wasted subagent round, a false `blocked` in the user report, and the visible-increment evidence for P3-06 looked weaker than it was.
- **Cause:** the harness `read` tool is not the channel the Strata server accepts images on. The server takes an OpenAI-style `content` array with `{ type: "image_url", image_url: { url: "data:image/png;base64,..." } }`. I concluded "no vision" from a tool limitation instead of testing the actual provider endpoint, which `AGENTS.md` already names (`http://127.0.0.1:8080/v1`).
- **Rule:** before declaring a capability missing, test the capability on the real endpoint the project uses. For an image: base64 the file and POST `{ model, messages: [{ role: user, content: [{type: text}, {type: image_url, image_url: {url: data URL}}] }] }` to `/v1/chat/completions`; read the reply. Also write the prompt in ASCII: a Russian prompt reached the same model as mojibake ("unreadable question marks") and it answered the wrong question.
- **Status:** proved on `tests/shot_mining.png` - the model described the voxel scene, the hotbar at the bottom centre, slot 0 highlighted and labelled "Pickaxe". A second ASCII prompt returned slot count 6, slot 0 highlighted, and a ~2 px strip at y 400-402 read as a full-width bottom border, so pixel-level bar width stays unproven (see B-28).

## E-16 - E-14 repeated: cycle c-p3-06 closed and the turn ended without an agent call (2026-12-04)

- **Symptom:** after the `c-p3-06` append (report, WORK_LOG, PROJECT_STATE, roadmap all updated) the turn ended with a summary that listed "next brief not issued" as an open item. The user reminded again: "in every cycle an agent must be launched".
- **Cost:** one stalled queue again; P3-07/B-27 did not start, and the orchestrator itself wrote down the violation instead of preventing it.
- **Cause:** the close step was planned as a checklist of document edits, and the hand-off was treated as a separate optional step at the end of the checklist. The rule from E-14 was recorded but not turned into a mechanical last action of the turn.
- **Rule:** the agent call is the last action of every turn, not a follow-up to the summary. Concretely: fill `pending-cycle.js` -> append -> update the three docs -> write the next brief -> call `subagent` -> only then reply. If the brief is not ready, the close is not ready either. Record `AGENTS.md` already states this; the violation is in the ordering, not in missing knowledge.
- **Status:** recorded 2026-12-04; this turn issues the P3-06 follow-up brief (B-27 + B-28) to `implementer` before the reply.
