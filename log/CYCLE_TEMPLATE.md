# Шаблон отчёта цикла (log/)

> **Назначение:** единый вид записи о рабочем цикле в `log/report-data.js`.
> Правила полей и допустимые значения — `log/OPENCODE_REPORT_INSTRUCTIONS.md` §4.
> Это пустая заготовка: не заменяет правила и не содержит вымышленных данных.

## Куда идёт отчёт

1. Объект заполняется в `log/pending-cycle.js` (`window.PENDING_CYCLE`;
   опционально `window.PENDING_PREVIEW` для предпросмотра и
   `window.PENDING_STATUS` для блока статуса под целью).
2. `cscript //nologo //E:JScript log\append_cycle.js --check-only` — проверка;
   без флага скрипт дописывает объект в конец `cycles` в
   `log/report-data.js`, обновляет `updatedAt` и `time.coveredCycles`, пишет
   `time.projectTotal`, при `PENDING_PREVIEW` — `current.previous`, при
   `PENDING_STATUS` — блок `status` под целью, и очищает
   pending. Ошибка валидации: `exit 1`, `NOT WRITTEN`; ошибка инструмента:
   `exit 2`.
3. `docs/PROJECT_STATE.md`, `docs/WORK_LOG.md` и
   `docs/voxel-sandbox/03-roadmap.md` обновляются одновременно —
   иначе цикл не закрыт.

## Пустой объект (копировать в `cycles`)

```js
{
  id: "c-<краткий-id>",
  date: "<ГГГГ-ММ-ДД>",
  title: "<что сделано, одной строкой>",
  phase: "<p1|p2|p3|p4|p5|p6|p7|backlog>",
  summary: "<результат и чем подтверждён; без планов и обещаний>",
  changed: ["<фактически изменённый путь>"],
  acceptedWeight: <принятый вес этого цикла; 0 для docs/backlog>,
  progressAfter: { accepted: <всего принято>, total: <знаменатель> },
  checks: [
    {
      name: "<команда или сценарий>",
      result: "<passed|failed|blocked|not-run>",
      exit: <код завершения | "not recorded">,
      evidence: "<фактический результат: N PASS, путь к логу, причина not-run>"
    }
  ],
  review: {
    verdict: "<свободный текст; например approved или not-reviewed>",
    findings: ["<находка с файлом/строкой; пусто, если нет>"]
  },
  time: { start: "<ЧЧ:ММ>", end: "<ЧЧ:ММ>", minutes: <целое> },
  remarks: [
    { kind: "<bug|risk|deviation|idea>", text: "<проверяемый факт, не догадка>" }
  ],
  next: "<один конкретный следующий шаг>"
}
```

## Правила заполнения

- `id` уникален; `date` — календарный день; `phase` — существующий ID фазы.
- `changed` — только реально изменённые пути из Git; не чтение и не планы.
- `acceptedWeight` — дельта принятого веса за цикл, не общий `accepted`.
- `progressAfter` — полный snapshot после цикла, не дельта.
- `checks`: `passed` — выполнено и прошло; `failed` — выполнено с ошибкой;
  `blocked` — есть конкретная блокировка; `not-run` — не запускалось
  (`exit: "not recorded"`, причина в `evidence`).
- `review.verdict` — свободный текст; `findings` — пустой массив, если
  находок нет.
- `time` — только по двум меткам `Get-Date` (UTC). Нет меток — поле `time`
  не добавлять; `minutes: 0` не ставить.
- `remarks` — только реальные; в ответе пользователю они получают префикс
  `🐞 bug`, `⚠️ risk`, `🔧 deviation`, `💡 idea`. Нет замечаний — в отчёте
  `Замечания: ✅ нет`, массив не выдумывать.
- `next` — одно действие, не список.

## Блок статуса под целью (`PENDING_STATUS`)

`window.PENDING_STATUS` в `log/pending-cycle.js` обновляет блок под целью в
`log/index.html`. Необязателен; если не заполнен, блок остаётся прежним.

```js
window.PENDING_STATUS = {
  current: "Что делается сейчас, простыми словами",
  previous: "Что сделано в прошлом цикле, простыми словами",
  next: "Что планируется следующим, простыми словами"
};
```

- Все три строки обязательны, 10-300 символов, без `<` и переводов строк.
- На странице порядок сверху вниз: `previous` (серый, мельче), `current`,
  `next` (мельче); от цели блок отделён тонкой полосой.
- История статусов (`report.statusHistory`) хранит по записи на каждое
  обновление и только строку «Сейчас» (`{ at, current }`); диалог по клику
  на прошлый статус показывает время и текст «Сейчас», без «Было/Дальше».
- Пиши простыми словами и только проверяемые факты: `previous` — результат
  принятого цикла, а не обещание; `next` — один понятный план, а не список.
- Скрипт заменяет блок `status` в `report-data.js` и проверяет замену; при
  отсутствии блока — `exit 2`, файл не пишется.

## Проверка перед закрытием

- [ ] `cscript //nologo //E:JScript log\report-data.js` — парсинг OK
      (ошибка `window is undefined` допустима).
- [ ] Харнесс схемы и перекрёстных сумм — `ALL CHECKS PASS`.
- [ ] `coveredCycles` содержит новый `id`; сумма минут сходится с
      `projectTotal` (допуск 2).
- [ ] `progress.accepted` = сумма принятых весов задач.
- [ ] `log/index.html` открыт (или честно `not run`), ошибок консоли нет.
- [ ] `docs/PROJECT_STATE.md`, `docs/WORK_LOG.md`, `03-roadmap.md`
      обновлены.
- [ ] `git status`/`diff` просмотрены; чужие правки сохранены.

## Статусный блок: в чат не постится

Форма описана в `docs/agent-handbook/templates/cycle-report.md` (10 клеток =
100 %, мини-бар = 1 балл веса задачи, строки ≤ 72 символов). В чат блок не
отправляется: его факты хранятся в полях этой записи (progress, фазы,
задачи, previous/next, remarks, time) и рендерятся в `log/index.html`.
Ответ пользователю — короткая сводка по runbook (changed, checks, прогресс,
следующий шаг); в ней достаточно ссылки на `log/index.html`.
