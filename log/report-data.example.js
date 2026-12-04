// Демонстрационные данные вымышленного проекта.
// Для проверки замените подключаемый report-data.js содержимым этого файла.
window.REPORT = {
  schemaVersion: 1,
  project: {
    name: "Atlas Notes — локальный менеджер заметок",
    description: "Вымышленное приложение для демонстрации универсального отчёта.",
    repo: "https://example.com/atlas-notes",
    updatedAt: "2026-12-03 18:40",
    timezone: "Europe/Amsterdam",
    weightUnit: "балл"
  },
  goal: "Выпустить автономное приложение заметок с поиском, экспортом и проверенными сценариями.",
  progress: { accepted: 34, total: 60 },
  phases: [
    { id: "discovery", name: "Исследование и спецификация", weight: 12, state: "accepted", summary: "Согласованы пользовательские сценарии и формат хранения.", taskIds: ["spec", "data-model"] },
    { id: "implementation", name: "Реализация ядра", weight: 30, state: "working", summary: "Основные операции готовы; интерфейс и импорт требуют завершения.", taskIds: ["editor", "search", "import"] },
    { id: "release", name: "Проверка и выпуск", weight: 18, state: "queued", summary: "Финальная регрессия и подготовка сборки.", taskIds: ["release-check"] }
  ],
  tasks: [
    { id: "spec", phase: "discovery", name: "Описать пользовательские сценарии", weight: 6, state: "accepted", cycle: "C-01", done: ["Сценарии создания и редактирования", "Критерии готовности"], open: [], notes: "Спецификация согласована.", checks: [{ name: "Проверка полноты сценариев", result: "passed", exit: 0, evidence: "spec-review.md" }], review: { verdict: "approved", findings: [] } },
    { id: "data-model", phase: "discovery", name: "Спроектировать модель данных", weight: 6, state: "accepted", cycle: "C-01", done: ["Схема заметки", "Миграция версии"], open: [], notes: "Формат версионируется.", checks: [{ name: "Валидация схемы", result: "passed", exit: 0, evidence: "schema-test.log" }], review: { verdict: "approved", findings: [] } },
    { id: "editor", phase: "implementation", name: "Реализовать редактор заметок", weight: 12, state: "accepted", cycle: "C-02", done: ["Создание и редактирование", "Автосохранение"], open: ["Индикатор конфликта при параллельном изменении"], notes: "Базовый сценарий работает.", checks: [{ name: "Editor smoke test", result: "passed", exit: 0, evidence: "tests/editor-smoke.txt" }], review: { verdict: "approved with note", findings: ["Добавить тест на конфликт записи."] } },
    { id: "search", phase: "implementation", name: "Добавить полнотекстовый поиск", weight: 8, state: "working", cycle: "C-03", done: ["Поиск по заголовку", "Подсветка совпадений"], open: ["Фильтр по тегам", "Тест на пустой запрос"], notes: "Индекс перестраивается при изменении заметки.", checks: [{ name: "Search unit tests", result: "passed", exit: 0, evidence: "17 tests passed" }], review: { verdict: "in progress", findings: [] } },
    { id: "import", phase: "implementation", name: "Импорт Markdown", weight: 10, state: "review", cycle: "C-04", done: ["Разбор front matter"], open: ["Обработка некорректной кодировки", "Пакетный импорт"], notes: "Нужна проверка на реальных файлах.", checks: [{ name: "Import smoke test", result: "not-run", exit: "not recorded", evidence: "Ожидает тестовых файлов" }], review: { verdict: "pending", findings: ["Проверить поведение при дублирующихся ID."] } },
    { id: "release-check", phase: "release", name: "Провести регрессионную проверку", weight: 18, state: "queued", cycle: null, done: [], open: ["Проверить экспорт", "Проверить восстановление резервной копии"], notes: "Начать после завершения импорта.", checks: [], review: { verdict: "not started", findings: [] } }
  ],
  cycles: [
    { id: "C-01", date: "2026-11-29", title: "Спецификация и модель", phase: "discovery", summary: "Зафиксированы сценарии и базовая структура данных.", changed: ["docs/spec.md", "src/model/note.ts"], acceptedWeight: 12, progressAfter: { accepted: 12, total: 60 }, checks: [{ name: "Schema validation", result: "passed", exit: 0, evidence: "schema-test.log" }], review: { verdict: "approved", findings: [] }, time: { start: "09:10", end: "10:25", minutes: 75 }, remarks: [{ kind: "idea", text: "Добавить экспорт шаблонов заметок после MVP." }], next: "Реализовать редактор и автосохранение." },
    { id: "C-02", date: "2026-11-30", title: "Редактор и автосохранение", phase: "implementation", summary: "Готов основной пользовательский сценарий редактирования.", changed: ["src/editor.ts", "src/storage.ts", "tests/editor.test.ts"], acceptedWeight: 12, progressAfter: { accepted: 24, total: 60 }, checks: [{ name: "Editor tests", result: "passed", exit: 0, evidence: "12/12 passed" }, { name: "Lint", result: "passed", exit: 0, evidence: "lint.log" }], review: { verdict: "approved with note", findings: ["Нужен сценарий конкурентной записи."] }, time: { start: "11:00", end: "13:10", minutes: 130 }, remarks: [{ kind: "risk", text: "При аварийном завершении процесса возможна потеря последнего буфера до автосохранения." }], next: "Добавить поиск по заметкам." },
    { id: "C-03", date: "2026-12-01", title: "Поиск по заголовку и содержимому", phase: "implementation", summary: "Добавлен индекс и подсветка совпадений.", changed: ["src/search/index.ts", "src/search/highlight.ts"], acceptedWeight: 7, progressAfter: { accepted: 31, total: 60 }, checks: [{ name: "Search unit tests", result: "passed", exit: 0, evidence: "17 tests passed" }, { name: "Performance smoke", result: "passed", exit: 0, evidence: "5000 notes / 42 ms" }], review: { verdict: "changes requested", findings: ["Нужна защита от пустого поискового запроса."] }, time: { start: "14:20", end: "16:00", minutes: 100 }, remarks: [{ kind: "bug", text: "Пустая строка запроса возвращала все заметки без ограничения." }], next: "Закрыть замечание и начать импорт Markdown." },
    { id: "C-04", date: "2026-12-03", title: "Импорт Markdown и исправления поиска", phase: "implementation", summary: "Исправлен пустой запрос, добавлен первичный импорт Markdown.", changed: ["src/search/index.ts", "src/import/markdown.ts", "tests/import.test.ts"], acceptedWeight: 3, progressAfter: { accepted: 34, total: 60 }, checks: [{ name: "Search regression", result: "passed", exit: 0, evidence: "search-regression.log" }, { name: "Import smoke", result: "not-run", exit: "not recorded", evidence: "Набор входных файлов ещё не подготовлен" }], review: { verdict: "pending", findings: ["Проверить некорректную кодировку и повторяющиеся ID."] }, time: { start: "16:10", end: "18:40", minutes: 150 }, remarks: [{ kind: "deviation", text: "Пакетный импорт перенесён на следующий цикл из-за неоднозначности правил разрешения конфликтов." }], next: "Завершить импорт и добавить тесты на ошибочные входные файлы." }
  ],
  current: {
    item: "Импорт Markdown: обработка ошибок и пакетный режим",
    checks: "Поиск — PASS; импорт — not-run",
    review: "Ожидает проверки",
    previous: "В цикле C-04 исправлен поиск по пустому запросу и добавлен базовый импорт.",
    next: "Подготовить тестовые файлы, завершить импорт, затем провести регрессию."
  },
  time: { cycle: 150, phaseTotals: { discovery: 75, implementation: 380 }, projectTotal: 455, coveredCycles: ["C-01", "C-02", "C-03", "C-04"] },
  remarks: [
    { kind: "risk", text: "Перед выпуском проверить восстановление после аварийного завершения.", scope: "Надёжность хранения" },
    { kind: "idea", text: "После MVP рассмотреть экспорт в HTML и PDF.", scope: "Будущее развитие" }
  ],
  // Необязательное расширение для OpenCode: визуализатор не требует эти поля.
  execution: {
    agent: "OpenCode",
    model: "пример-модели",
    provider: "пример-провайдера",
    tokens: { input: 184200, output: 12600, cachedInput: 92000 },
    requests: 42,
    toolCalls: 31,
    cost: { amount: 0.18, currency: "USD" },
    git: { branch: "feature/markdown-import", commit: "a1b2c3d", dirty: true }
  },
  labels: {
    overall: "Готовность проекта",
    next: "Ближайшее действие"
  }
};
