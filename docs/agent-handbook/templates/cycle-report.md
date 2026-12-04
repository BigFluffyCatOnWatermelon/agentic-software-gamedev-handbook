# Work Cycle Report

## User-facing summary — fixed form, not posted in chat

Use exactly these labels and order when the cycle record is read. Bars: Unicode blocks,
`█` filled / `░` empty; 10 chars for overall and phase bars (1 char = 10%),
mini bars mirror task weight (1 char = 1 point). Fill only accepted weight.

**Do not paste this block into the chat.** It is the shape of the facts stored
in `log/report-data.js` and rendered by `log/index.html`: overall progress,
phase bars, per-task breakdown, previous work, active item, next step, remarks
and time. The chat reply is the short runbook summary (changed, checks,
progress numbers, next action); it may point to `log/index.html`.

**Keep every line inside 72 characters** if the block is ever rendered; short
names, one space of padding, no long prose inside the block.

````text
ОБЩИЙ ПРОГРЕСС █████████░ 45/100 — 45%

Ф1 прототип    ██████████ 18/18 ✅
Ф2 мир         ██████████ 20/20 ✅
Ф3 системы     ████░░░░░░  7/20 — 35% ◀
Ф4 выживание   ░░░░░░░░░░  0/12
Ф5 живой мир   ░░░░░░░░░░  0/14
Ф6 строит-во   ░░░░░░░░░░  0/10
Ф7 полировка   ░░░░░░░░░░  0/6

Ф3 — системы, бар = 1 блок на 1 очко
P3-01 ItemType+реестр ██    2/2  ✅ принято
P3-02 Инвентарь       ███   3/3  ✅ принято
P3-03 HUD хотбара     ██    2/2  ✅ принято
P3-04 Дропы → подбор  ░░    0/2  в очереди
P3-05 Крафт           ░░░░  0/4  в очереди
P3-06 Инструменты     ░░░   0/3  в очереди
P3-07 Сохранение      ░░░░  0/4  в очереди

Итог: 7/20 — осталось 13 очков
Прошлое: <что принято/отклонено за проход, одной строкой>
Сейчас: <item> — <checks> — <review>
Следующее: <item>

Замечания:
  🐞 <ошибка продукта>
  ⚠️ <замечание или риск>
  🔧 <отклонение от брифа>
  💡 <на будущее>

ВРЕМЯ (UTC; метки «старт → финиш»)
  Проход: HH:MM → HH:MM = X мин
  Ф3:     X ч Y мин (N проходов с метками)
  Проект: X ч Y мин (N проходов; не календарь)
````

Rules for the block:

- States: `✅ принято`, `🔄 в работе`, `⏳ ревью`, `❌ заблокировано`, `в очереди`.
- Only the current phase gets the per-task breakdown; other phases are one bar.
- Unstarted phases keep an empty bar; never pad a percentage.
- Never post the block in the chat: it describes the cycle record, read in
  `log/index.html`; the chat reply is the short runbook summary.
- No prose repeats of the numbers in the block below it.
- `Прошлое:` is one line only — the previous agent work's verified outcome
  (what was accepted, or why it was not), not a recap of the whole cycle.
- `Замечания:` lists only real, evidence-backed items, one line each, each
  prefixed by its emoji. Use `🐞 ошибка` (product defect), `⚠️ замечание/риск`,
  `🔧 отклонение от брифа`, `💡 идея на будущее`. If nothing applies, write
  `Замечания: ✅ нет`. Never invent a finding to fill the section.
- `ВРЕМЯ` comes only from two `Get-Date` stamps per cycle (cycle start and
  cycle close) recorded in `WORK_LOG.md`; phase and project totals are sums of
  those recorded cycle times. If a stamp was not taken, write
  `not recorded` for that row — never guess minutes. Report the number of
  cycles that actually have stamps, so the total's coverage is visible.

## Living report in `log/` (every cycle)

Close a cycle only when the living report in `log/` matches the docs: append
the cycle to `cycles` in `log/report-data.js` (date, title, phase, `summary`,
`changed`, `checks` with `passed/failed/blocked/not-run`, `review`, `time` in
`HH:MM` and minutes, `next`), move `current`, refresh `time.projectTotal` /
`coveredCycles` and `progress`, and keep `docs/PROJECT_STATE.md`,
`docs/WORK_LOG.md` and `03-roadmap.md` in step. Open `log/index.html` to view
it (read-only, no build); the schema is `log/OPENCODE_REPORT_INSTRUCTIONS.md`.
A cycle with no log entry is not closed.

## Cycle summary

- **Changed:** <observable result and key files>
- **Checks:** <exact command/scenario and result; state what was not run>
- **Review:** <accepted / revisions / blocked and material findings>
- **Next:** <one concrete next action>
- **Blockers:** <none, or precise blocker and needed input>

## Durable checkpoint (long cycles only)

- **Objective:**
- **Current milestone/task IDs:**
- **Repository state:** branch/worktree, dirty files, relevant diff summary
- **Verified facts:** commands, result, timestamp/commit
- **Active work:** owner, files, expected output
- **Decisions:** links/IDs in `DECISIONS.md`
- **Open risks/assumptions:**
- **Next action:** one command or bounded task to resume with

## Ledger update

| Task ID | Weight | Status | Acceptance evidence / remaining check |
|---|---:|---|---|
| | | not started / in progress / blocked / review / accepted | |

Calculate percentage from accepted weights only. If scope changed, record the reason and the previous/new denominator.
