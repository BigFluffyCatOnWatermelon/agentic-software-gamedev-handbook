// Данные текущего проекта Voxel Sandbox.
// Файл обновляется оркестратором после каждого рабочего цикла из docs/PROJECT_STATE.md, docs/WORK_LOG.md и docs/voxel-sandbox/03-roadmap.md.
// index.html менять не требуется. Единица веса проекта - балл.
window.REPORT = {
  schemaVersion: 1,
  project: {
    name: "Voxel Sandbox",
    description: "Minecraft-like воксельная игра на Godot 4.7.2 / GDScript: процедурный мир с колонками и секциями, стриминг, деревья и пещеры, инвентарь и куб блока в руке.",
    repo: "",
    updatedAt: "2026-12-04 06:49",
    timezone: "UTC",
    weightUnit: "балл"
  },
  goal: "Довести Voxel Sandbox до играбельного среза: 100/100 принятых весов; сейчас 59/100, Phase 3 - 16/20. Осталось: сохранение мира и фазы выживания, живого мира, строительства и полировки.",
  status: {
    current: "P3-06f: гейт добычи укреплён (B-27 ложный зелёный, B-28 геометрия полоски); 59/100, Phase 3 - 16/20",
    previous: "P3-06f: probe_mining 67 PASS, принудительный BLOCKED даёт exit 1; прогресс не менялся",
    next: "P3-07: сохранение и загрузка мира, игрока и инвентаря"
  },
  statusHistory: [
    {
      at: "2026-12-03 15:45",
      current: "Фаза 3 из 7 — игровые системы. Принято 45 из 100 баллов: сцена, процедурный мир, инвентарь и хотбар готовы. Сейчас в работе — надёжность тестов и живой отчёт."
    },
    {
      at: "2026-12-03 17:18",
      current: "Сейчас статус обновляется после каждого вызова агента: log/append_cycle.js --status-only пишет только три строки статуса и историю."
    },
    {
      at: "2026-12-03 17:45",
      current: "Сейчас статус обновляется после каждого вызова агента, история хранит только «Сейчас»: циклы B-20c, B-22, B-23, B-24, B-25 и B-26 закрыты."
    },
    {
      at: "2026-12-03 18:30",
      current: "Цикл P3-04 закрыт: дропы и подбор приняты, probe_drops 26 PASS; прогресс 47/100"
    },
    {
      at: "2026-12-03 19:08",
      current: "Цикл P3-04 закрыт: дропы и подбор приняты, probe_drops 26 PASS; прогресс 47/100, Phase 3 - 9/20"
    },
    {
      at: "2026-12-03 20:47",
      current: "Цикл c-p5-cow закрыт: корова принята, probe_mob 52 PASS; прогресс 52/100, Phase 3 - 9/20, Phase 5 - 5/14"
    },
    {
      at: "2026-12-04 02:44",
      current: "Цикл c-p3-05 закрыт: data-driven крафт принят, probe_crafting 40 PASS; прогресс 56/100, Phase 3 - 13/20"
    },
    {
      at: "2026-12-04 06:21",
      current: "Цикл c-p3-06 закрыт: инструменты приняты (состояние, скорость, прочность, полоска); 59/100, Phase 3 - 16/20"
    },
    {
      at: "2026-12-04 06:49",
      current: "P3-06f: гейт добычи укреплён (B-27 ложный зелёный, B-28 геометрия полоски); 59/100, Phase 3 - 16/20"
    }
  ],
  progress: { accepted: 59, total: 100 },
  phases: [
    {
      id: "p1",
      name: "1 - Играбельный прототип",
      weight: 18,
      state: "accepted",
      summary: "18/18: сцена, слой блоков, тестовый мир, движение, камера, ломание/установка, HUD.",
      taskIds: ["P1-01", "P1-02", "P1-03", "P1-04", "P1-05", "P1-06", "P1-07", "P1-08"]
    },
    {
      id: "p2",
      name: "2 - Процедурный мир",
      weight: 20,
      state: "accepted",
      summary: "20/20: колонки/секции, швы, шум, деревья, подземелье, пещеры, стриминг, фоновые задачи, greedy-мешер.",
      taskIds: ["P2-01", "P2-02", "P2-03", "P2-04", "P2-05", "P2-06", "P2-07", "P2-08", "P2-09"]
    },
    {
      id: "p3",
      name: "3 - Игровые системы",
      weight: 20,
      state: "working",
      summary: "16/20: P3-01/P3-02/P3-03/P3-04/P3-05/P3-06 приняты (инвентарь + хотбар + дропы + data-driven крафт + инструменты с прочностью). Впереди P3-07 сохранение.",
      taskIds: ["P3-01", "P3-02", "P3-03", "P3-04", "P3-05", "P3-06", "P3-07"]
    },
    {
      id: "p4",
      name: "4 - Выживание",
      weight: 12,
      state: "not-started",
      summary: "0/12: задачи описаны в roadmap (P4-01 здоровье, P4-02 урон от падения, P4-03 голод и еда, P4-04 смерть/возрождение, P4-05 цикл дня и ночи).",
      taskIds: ["P4-01", "P4-02", "P4-03", "P4-04", "P4-05"]
    },
    {
      id: "p5",
      name: "5 - Живой мир",
      weight: 14,
      state: "working",
      summary: "5/14: P5-01 база мобов и P5-02 животные приняты; остальное описано в roadmap (P5-03 враждебные мобы, P5-04 AI, P5-05 добыча).",
      taskIds: ["P5-01", "P5-02", "P5-03", "P5-04", "P5-05"]
    },
    {
      id: "p6",
      name: "6 - Строительство",
      weight: 10,
      state: "not-started",
      summary: "0/10: задачи описаны в roadmap (P6-01 полублоки/лестницы, P6-02 двери/заборы, P6-03 сундуки, P6-04 механизмы, P6-05 фермерство).",
      taskIds: ["P6-01", "P6-02", "P6-03", "P6-04", "P6-05"]
    },
    {
      id: "p7",
      name: "7 - Полировка",
      weight: 6,
      state: "not-started",
      summary: "0/6: задачи описаны в roadmap (P7-01 звук блоков, P7-02 шаги/фон, P7-03 освещение, P7-04 настройки, P7-05 главное меню, P7-06 производительность).",
      taskIds: ["P7-01", "P7-02", "P7-03", "P7-04", "P7-05", "P7-06"]
    },
    {
      id: "backlog",
      name: "Бэклог (вне 100-балльного знаменателя)",
      weight: 0,
      state: "working",
      summary: "Unscored polish и дефекты: B-05/B-07/B-08/B-09/B-10/B-11/B-19/B-20a приняты, B-06 частично, B-12..B-18, B-20b и B-20c ждут.",
      taskIds: ["B-01", "B-02", "B-03", "B-04", "B-05", "B-06", "B-07", "B-08", "B-09", "B-10", "B-11", "B-12", "B-13", "B-14", "B-15", "B-16", "B-17", "B-18", "B-19", "B-20a", "B-20b", "B-20c", "B-22", "B-23", "B-24", "B-25", "B-26"]
    }
  ],
  tasks: [
    {
      id: "P1-01", phase: "p1", name: "Скелет проекта и запуск сцены", weight: 2, state: "accepted", cycle: "c-early",
      notes: "project.godot, main.tscn, окно 1280x720; boot - закрыт."
    },
    {
      id: "P1-02", phase: "p1", name: "Слой данных блоков", weight: 2, state: "accepted",
      notes: "BlockType + 6 ресурсов + BlockRegistry; принято вместе с P1-03."
    },
    {
      id: "P1-03", phase: "p1", name: "Тестовый мир: чанк, видимые грани, trimesh-коллизия", weight: 3, state: "accepted",
      notes: "Один чанк 16x16x16 в сцене; ломание/установка."
    },
    {
      id: "P1-04", phase: "p1", name: "Движение игрока", weight: 3, state: "accepted",
      notes: "WASD, прыжок, бег; позже инерция/coyote/jump buffer (D33)."
    },
    {
      id: "P1-05", phase: "p1", name: "Камера и мышь", weight: 1, state: "accepted",
      notes: "Захват курсора, Esc освобождает, клик возвращает."
    },
    {
      id: "P1-06", phase: "p1", name: "Ломание блока под прицелом", weight: 2, state: "accepted",
      notes: "Луч 5 м, LMB удаляет блок; пережёсткий меш."
    },
    {
      id: "P1-07", phase: "p1", name: "Установка выбранного блока", weight: 2, state: "accepted",
      notes: "RMB ставит по грани, запрет установки внутрь игрока."
    },
    {
      id: "P1-08", phase: "p1", name: "HUD: прицел и хотбар", weight: 3, state: "accepted",
      notes: "9 слотов, выбор 1-9/колесом, название выбранного блока."
    },
    {
      id: "P2-01", phase: "p2", name: "ChunkColumn + ChunkManager (колонки/секции)", weight: 3, state: "accepted",
      notes: "8 секций, world_to_column через floor-div; ключи Vector2i."
    },
    {
      id: "P2-02", phase: "p2", name: "Бесшовный меш: отсечение на границе", weight: 3, state: "accepted",
      notes: "BorderMesher + кэш граней; smoke_border_mesher 8 PASS."
    },
    {
      id: "P2-03", phase: "p2", name: "Рельеф FastNoiseLite с воспроизводимым сидом", weight: 3, state: "accepted",
      notes: "smoke_terrain 13 PASS; сид 777 воспроизводится."
    },
    {
      id: "P2-04", phase: "p2", name: "Детерминированные деревья/растительность", weight: 2, state: "accepted",
      notes: "smoke_vegetation 21/29 PASS по циклам; border spill покрыт."
    },
    {
      id: "P2-05", phase: "p2", name: "Подземелье: камень, руда, пустая порода", weight: 2, state: "accepted",
      notes: "smoke_underground 14 PASS; руда 2774 из 148322 ячеек."
    },
    {
      id: "P2-06", phase: "p2", name: "Пещеры 3D-шумом без швов", weight: 2, state: "accepted",
      notes: "smoke_caves 18 PASS; каверны 1..h-2, без разрывов на границах."
    },
    {
      id: "P2-07", phase: "p2", name: "Стриминг по радиусу (nearest-first)", weight: 2, state: "accepted",
      notes: "smoke_streamer 38 PASS; ChunkStreamer бюджет загрузок."
    },
    {
      id: "P2-08", phase: "p2", name: "Фоновая генерация/мешинг в WorkerThreadPool", weight: 2, state: "accepted",
      notes: "smoke_jobs 10 PASS; WorldJob.apply_to на main thread."
    },
    {
      id: "P2-09", phase: "p2", name: "Оптимизация геометрии (greedy + profile)", weight: 1, state: "accepted",
      notes: "smoke_mesher 20 PASS; build_mesh_greedy, профиль greedy/plain."
    },
    {
      id: "P3-01", phase: "p3", name: "ItemType + ItemRegistry", weight: 2, state: "accepted",
      notes: "Данные stick/stone; smoke_items 18 PASS; принято вместе с P3-02/P3-03 (D28)."
    },
    {
      id: "P3-02", phase: "p3", name: "Инвентарь: слоты, хотбар, стеки", weight: 3, state: "accepted",
      notes: "36 слотов, 9 хотбар, stack_size; smoke_inventory 14 PASS (pre-existing leak в teardown)."
    },
    {
      id: "P3-03", phase: "p3", name: "Хотбар, привязанный к инвентарю", weight: 2, state: "accepted",
      notes: "HUD читает Inventory, выбор 1-9/колесом пишет BlockSelection."
    },
    {
      id: "P3-04", phase: "p3", name: "Дропы блоков и подбор", weight: 2, state: "accepted",
      notes: "Пул item_drops + менеджер с кубами; дроп падает и подбирается; probe_drops 26 PASS, probe_break 5, smoke_inventory 14, smoke_items 18, boot exit 0 (D55)."
    },
    {
      id: "P3-05", phase: "p3", name: "Data-driven крафт (Recipe, станции, cook_time)", weight: 4, state: "accepted",
      notes: "Сетка крафта по E, рецепт только из .tres; probe_crafting 40 PASS, D57. Печь как блок/UI отложена в B-04."
    },
    {
      id: "P3-06", phase: "p3", name: "Инструменты: вид, tier, скорость, прочность", weight: 3, state: "accepted",
      notes: "`hardness`/`tool_kind` на блоках, `MiningRules` = max(h, 0.05)/speed и 1+tier, `MiningState` копит секунды, удержание ЛКМ со сбросом при смене цели, прочность на слот и пропорциональная полоска в HUD; pickaxe 3 stone + 2 stick. probe_mining 62 PASS, probe_mining_flow 27 PASS, D58."
    },
    {
      id: "P3-07", phase: "p3", name: "Сохранение/загрузка мира, игрока, инвентаря", weight: 4, state: "not-started",
      notes: "До этого правки в выгруженных колонках теряются (D41)."
    },
    {
      id: "P4-01", phase: "p4", name: "Здоровье игрока и damage()", weight: 3, state: "not-started",
      notes: "Roadmap P4-01: health 0..20 через Player.damage(); HUD-сердца."
    },
    {
      id: "P4-02", phase: "p4", name: "Урон от падения", weight: 2, state: "not-started",
      notes: "Roadmap P4-02: падение с 8 блоков бьёт, с 2 - нет."
    },
    {
      id: "P4-03", phase: "p4", name: "Голод, насыщение и еда", weight: 3, state: "not-started",
      notes: "Roadmap P4-03: расход голода, поле еды в ItemType с безопасным дефолтом."
    },
    {
      id: "P4-04", phase: "p4", name: "Смерть и возрождение", weight: 2, state: "not-started",
      notes: "Roadmap P4-04: экран смерти, respawn на поверхность, мир цел."
    },
    {
      id: "P4-05", phase: "p4", name: "Цикл дня и ночи", weight: 2, state: "not-started",
      notes: "Roadmap P4-05: time_of_day уже в save-схеме (05-data-model)."
    },
    {
      id: "P5-01", phase: "p5", name: "База мобов, MobType, spawn/despawn", weight: 3, state: "done",
      notes: "MobType + кодовая корова, спавн на поверхности у игрока, despawn за радиусом; probe_mob."
    },
    {
      id: "P5-02", phase: "p5", name: "Мирные животные: блуждание, побег, мясо", weight: 2, state: "done",
      notes: "Корова бродит, убегает после удара, после смерти роняет мясо через P3-04; probe_mob."
    },
    {
      id: "P5-03", phase: "p5", name: "Враждебные мобы: ночь/пещеры, погоня, атака", weight: 3, state: "not-started",
      notes: "Roadmap P5-03: спавн в темноте ночью, преследование в радиусе."
    },
    {
      id: "P5-04", phase: "p5", name: "AI мобов по рельефу", weight: 3, state: "not-started",
      notes: "Roadmap P5-04: ходят по вокселям, не срываются с обрыва."
    },
    {
      id: "P5-05", phase: "p5", name: "Добыча мобов и бой", weight: 3, state: "not-started",
      notes: "Roadmap P5-05: удар инструментом, дроп в инвентарь; зависит от P3-04/P3-06."
    },
    {
      id: "P6-01", phase: "p6", name: "Полублоки и лестницы", weight: 2, state: "not-started",
      notes: "Roadmap P6-01: полузанятые ячейки и ступенчатая коллизия."
    },
    {
      id: "P6-02", phase: "p6", name: "Двери и заборы", weight: 2, state: "not-started",
      notes: "Roadmap P6-02: дверь в 2 блока, соединения забора."
    },
    {
      id: "P6-03", phase: "p6", name: "Сундуки и контейнеры", weight: 2, state: "not-started",
      notes: "Roadmap P6-03: UI сундука, содержимое в save-дельте."
    },
    {
      id: "P6-04", phase: "p6", name: "Механизмы: рычаг, плита, сигнал", weight: 2, state: "not-started",
      notes: "Roadmap P6-04: переключатель и потребитель сигнала."
    },
    {
      id: "P6-05", phase: "p6", name: "Фермерство: грядка, стадии, урожай", weight: 2, state: "not-started",
      notes: "Roadmap P6-05: рост по time_of_day, сбор урожая."
    },
    {
      id: "P7-01", phase: "p7", name: "Звук ломания/установки блока", weight: 1, state: "not-started",
      notes: "Roadmap P7-01: разные звуки на действие игрока."
    },
    {
      id: "P7-02", phase: "p7", name: "Шаги и окружающий фон", weight: 1, state: "not-started",
      notes: "Roadmap P7-02: шаги по типу поверхности."
    },
    {
      id: "P7-03", phase: "p7", name: "Полировка освещения", weight: 1, state: "not-started",
      notes: "Roadmap P7-03: свет дня/ночи и горизонт теней."
    },
    {
      id: "P7-04", phase: "p7", name: "Экран настроек и сохранение опций", weight: 1, state: "not-started",
      notes: "Roadmap P7-04: настройки переживают рестарт (B-17)."
    },
    {
      id: "P7-05", phase: "p7", name: "Главное меню", weight: 1, state: "not-started",
      notes: "Roadmap P7-05: Play/Настройки/Выход."
    },
    {
      id: "P7-06", phase: "p7", name: "Порог стабильной производительности", weight: 1, state: "not-started",
      notes: "Roadmap P7-06: бюджеты G5 по профилю."
    },
    {
      id: "B-20a", phase: "backlog", name: "B-20a - пере-сид мира (rebuild_seed)", weight: 0, state: "accepted", cycle: "c-b20a",
      done: ["ChunkWorld.rebuild_seed(new_seed, around): выгрузка всех колонок, сброс finished-задач, пересборка 3x3, синхронизация коллизии", "tests/probe_seed.gd: 12 проверок", "Reviewer ACCEPT WITH MINOR; гейты перепрогнаны оркестратором"],
      notes: "Принято 2026-12-03; вне 100-балльного знаменателя, прогресс остался 45/100. Бриф: docs/plans/B-20a-brief.md. Отклонение имени rebuild_seed принято в D45.",
      checks: [
        { name: "probe_seed", result: "passed", exit: 0, evidence: "12 PASS (tests/out_probe_seed_rerun.txt): finished job leaves no old-seed column, fresh 3x3 mounts synchronously, surface and bedrock equal after a second reseed with seed 123456, old seed restores its surface" },
        { name: "probe_shadows", result: "passed", exit: 0, evidence: "10 PASS" },
        { name: "smoke_held", result: "passed", exit: 0, evidence: "10 PASS" },
        { name: "boot --quit-after 600", result: "passed", exit: 0, evidence: "19 [chunkworld] planted lines, 0 SCRIPT ERROR (tests/out_boot_b20a.txt)" }
      ],
      review: {
        verdict: "accepted-with-minor",
        findings: [
          "evidence said 11 PASS while tests/probe_seed.gd has 12 _check calls - closed by re-running the probe (12 PASS)",
          "nit: the `before` baseline is captured after vegetation, but both sides use the identical plant path"
        ]
      }
    },
    {
      id: "B-20b", phase: "backlog", name: "B-20b - ручки сида в ESC-панели", weight: 0, state: "accepted", cycle: "c-b20b",
      done: ["Два поля сида и кнопка «Rebuild world» в ESC-панели", "ChunkWorld/WorldJob: необязательный features seed (-1 = сид мира)"],
      notes: "Принято 2026-12-03 (D50); вне 100-балльного знаменателя, прогресс остался 45/100. Известно: surface_y_at включает крону (pre-existing) — примечание к B-20c.",
      checks: [
        { name: "probe_features_seed", result: "passed", exit: 0, evidence: "13 PASS; shot_settings.png 1280x720" }
      ],
      review: { verdict: "accepted", findings: [] }
    },
    {
      id: "B-20c", phase: "backlog", name: "B-20c - вызов rebuild_seed из main.gd", weight: 0, state: "accepted", cycle: "c-b20c",
      done: ["hud.gd шлёт rebuild_requested, main.gd подключает и вызывает ChunkWorld.rebuild_seed", "игрок пересоздаётся на новой поверхности (respawn_on_surface)"],
      notes: "Принято 2026-12-03; вне 100-балльного знаменателя, прогресс остался 45/100. Бриф: docs/plans/B-20c-brief.md.",
      checks: [
        { name: "probe_rebuild_wiring", result: "passed", exit: 0, evidence: "14 PASS (сигнал доходит до main, respawn на новой поверхности)" },
        { name: "boot --quit-after 600", result: "passed", exit: 0, evidence: "ESC rebuild не даёт SCRIPT ERROR (tests/out_*.txt)" }
      ],
      review: { verdict: "accepted", findings: [] }
    },
    {
      id: "B-22", phase: "backlog", name: "B-22 - правки блоков переживают отгрузку и возврат", weight: 0, state: "accepted", cycle: "c-b22",
      done: ["ChunkWorld._record_edit/_apply_edits: правка переживает выгрузку и применяется после сборки", "rebuild_seed очищает edits перед пересборкой"],
      notes: "Принято 2026-12-03; вне 100-балльного знаменателя, прогресс остался 45/100. Бриф: docs/plans/B-22-brief.md.",
      checks: [
        { name: "probe_edit_persistence", result: "passed", exit: 0, evidence: "13 PASS: блок и соседи на месте после ухода/возврата" }
      ],
      review: {
        verdict: "accepted",
        findings: ["nit: правка на расстоянии 2 от края может попасть в ещё не построенную колонку (pre-existing)"]
      }
    },
    {
      id: "B-23", phase: "backlog", name: "B-23 - флейк теста сидов убран", weight: 0, state: "accepted", cycle: "c-b23",
      done: ["tests/probe_features_seed.gd: детерминированный выбор проверяемых колонок", "13 PASS подряд в трёх прогонах"],
      notes: "Принято 2026-12-03; вне 100-балльного знаменателя, прогресс остался 45/100. Бриф: docs/plans/B-23-brief.md.",
      checks: [
        { name: "probe_features_seed x3", result: "passed", exit: 0, evidence: "13 PASS в каждом прогоне (три запуска)" }
      ],
      review: { verdict: "accepted", findings: [] }
    },
    {
      id: "B-24", phase: "backlog", name: "B-24 - восстановление report-data и защита от двойной кодировки", weight: 0, state: "accepted", cycle: "c-b24",
      done: ["log/report-data.js восстановлен из двойного кодирования", "guard mojibakeCount/requireCleanUtf8: exit 2 на испорченной копии"],
      notes: "Принято 2026-12-03; вне 100-балльного знаменателя, прогресс остался 45/100.",
      checks: [
        { name: "rep_check.js на реальном файле", result: "passed", exit: 0, evidence: "status=yes mojibake=0, суммы фаз/циклов сходятся" },
        { name: "guard на испорченной копии", result: "passed", exit: 2, evidence: "запись отклонена (ожидаемый exit 2)" }
      ],
      review: { verdict: "accepted", findings: [] }
    },
    {
      id: "B-25", phase: "backlog", name: "B-25 - блок статуса под целью и диалог истории", weight: 0, state: "accepted", cycle: "c-b25",
      done: ["log/index.html: порядок previous/current/next, #status-divider, CSS-размеры", "Клик по прошлому статусу открывает диалог истории"],
      notes: "Принято 2026-12-03 (D53); вне 100-балльного знаменателя, прогресс остался 45/100.",
      checks: [
        { name: "браузерная проверка index.html", result: "passed", exit: 0, evidence: "DOM/консоль: 0 ошибок; диалог открывается и закрывается" }
      ],
      review: { verdict: "accepted", findings: [] }
    },
    {
      id: "B-26", phase: "backlog", name: "B-26 - статус после каждого вызова агента, история только Сейчас", weight: 0, state: "accepted", cycle: "c-b26",
      done: ["append_cycle.js --status-only: статус, updatedAt, statusHistory {at,current}", "clearPendingStatus чистит весь объект (E-13)", "Диалог истории показывает время и Сейчас"],
      notes: "Принято 2026-12-03 (D54); вне 100-балльного знаменателя, прогресс остался 45/100.",
      checks: [
        { name: "sandbox --status-only --check-only", result: "passed", exit: 0, evidence: "проверка проходит, файлы не пишутся" },
        { name: "sandbox --status-only", result: "passed", exit: 0, evidence: "statusHistory {at,current}, PENDING_STATUS полностью очищен, PENDING_PREVIEW цел" }
      ],
      review: {
        verdict: "accepted",
        findings: ["E-13: clearPendingStatus оставлял тело объекта и ломал pending-cycle.js — найдено на реальном файле и исправлено"]
      }
    },
    {
      id: "B-19", phase: "backlog", name: "B-19 - куб блока в руке (HUD)", weight: 0, state: "accepted", cycle: "c-b19",
      done: ["Изометрический куб 3 Polygon2D в правом нижнем углу", "Скрыт для пустого слота и stick", "smoke_held 10 PASS, capture_held HELD=true"],
      checks: [{ name: "smoke_held", result: "passed", exit: 0, evidence: "10 PASS; tests/shot_held.png 1280x720" }],
      notes: "D44; unscored, прогресс остался 45/100."
    },
    {
      id: "B-09", phase: "backlog", name: "B-09 - крона на границе чанка", weight: 0, state: "accepted", cycle: "c-b09",
      done: ["ChunkWorld сажает колонку на main thread после монтажа 3x3", "Флаг _vegetation_done сбрасывается при unload"],
      notes: "D43; smoke_vegetation 29 PASS, boot 19 planted. Открыт B-18 (непересадка кроны соседа после reload)."
    },
    {
      id: "B-08", phase: "backlog", name: "B-08 - слайдер дистанции теней", weight: 0, state: "accepted", cycle: "c-b08",
      notes: "D42; probe_shadows 10 PASS, слайдер 1..16 чанков. B-17: значение не сохраняется."
    },
    {
      id: "B-07", phase: "backlog", name: "B-07 - полёт на V и hover", weight: 0, state: "accepted",
      notes: "D32/D33; probe_flight 8 PASS. B-15/B-16 - пробелы пробы и respawn."
    },
    {
      id: "B-05", phase: "backlog", name: "B-05 - выгрузка дальних колонок", weight: 0, state: "accepted", cycle: "c-b05",
      notes: "D41; probe_unload 11 PASS, probe_stream 6 PASS."
    },
    {
      id: "B-06", phase: "backlog", name: "B-06 - быстрый мешинг / LOD 10-20", weight: 0, state: "working",
      done: ["41 мс на колонку (~14 колонок/с): упакованные массивы, прямая запись, nearest-first"],
      open: ["LOD/упрощение дальнего рельефа: main-thread mount теперь лимитер"],
      notes: "Частично; radius 20 ~ 90 с фоновой заливки."
    },
    {
      id: "B-04", phase: "backlog", name: "B-04 - блок печи + UI", weight: 0, state: "not-started",
      notes: "P3-05 приносит только логику станции (cook_time)."
    },
    {
      id: "B-03", phase: "backlog", name: "B-03 - посадка деревьев вне центра", weight: 0, state: "accepted",
      notes: "Сделано; перекрыто D43 (посадка на main thread), smoke_jobs 10 PASS."
    },
    {
      id: "B-02", phase: "backlog", name: "B-02 - сгенерированный мир в сцене", weight: 0, state: "accepted",
      notes: "D29/D30/D31; B-02a/b1/b2/b3 закрыты."
    },
    {
      id: "B-01", phase: "backlog", name: "B-01 - входы в пещеры и длинные системы", weight: 0, state: "accepted",
      notes: "D34; smoke_caves 20 PASS, дырки в surface под 20%."
    },
    {
      id: "B-10", phase: "backlog", name: "B-10 - плотность деревьев и поляны", weight: 0, state: "accepted",
      notes: "D39; probe_trees 772 wood, 0 hanging."
    },
    {
      id: "B-11", phase: "backlog", name: "B-11 - текстуры блоков", weight: 0, state: "accepted",
      notes: "D40; smoke_textures 14 PASS, атлас 7x16. B-13/B-14 - пробелы."
    },
    {
      id: "B-12", phase: "backlog", name: "B-12 - hash_at смещён (7 mod 16)", weight: 0, state: "not-started",
      notes: "Pre-existing P2-04: колонка-origin не может нести дерево."
    },
    {
      id: "B-13", phase: "backlog", name: "B-13 - greedy-мешер без UV", weight: 0, state: "not-started",
      notes: "Только профайлер/тесты используют greedy-меш."
    },
    {
      id: "B-14", phase: "backlog", name: "B-14 - legacy VoxelWorld.rebuild() без атласа", weight: 0, state: "not-started",
      notes: "Сцена его не рендерит."
    },
    {
      id: "B-15", phase: "backlog", name: "B-15 - ужесточить probe_flight", weight: 0, state: "not-started",
      notes: "Нет коллайдера (floor-hover) и проверки Shift-спуска; допуск ~1.25 ед/с."
    },
    {
      id: "B-16", phase: "backlog", name: "B-16 - respawn при полёте ниже y=-10", weight: 0, state: "not-started",
      notes: "Ветка полёта выходит до проверки respawn."
    },
    {
      id: "B-17", phase: "backlog", name: "B-17 - сохранять voxel/shadow_chunks", weight: 0, state: "not-started",
      notes: "Сейчас читается один раз при старте, после рестарта снова 6 чанков."
    },
    {
      id: "B-18", phase: "backlog", name: "B-18 - крона соседа после reload", weight: 0, state: "not-started",
      notes: "После unload/remount соседа A остаётся flagged done; нужен runtime-харнесс."
    }
  ],
  current: {
    item: "P3-07 - сохранение и загрузка мира, игрока, инвентаря",
    checks: "гейты после P3-06f: probe_mining 67 PASS (полоска 20/30 px при слоте 48), windowed probe_mining_flow 27 PASS (ветка BLOCKED принудительно даёт exit 1), probe_break 5, smoke_held 10, smoke_items 23, probe_crafting 40, probe_drops 26, probe_mob 52, boot exit 0",
    review: "P3-06 принят с мелкими замечаниями; B-27 и B-28 закрыты в P3-06f и приняты независимым ревью (accepted-with-minors: FLOAT_BLOCK печатается только после guard узлов; скрытая полоска при доле 0 не переякоривается - нит без влияния)",
    previous: "Гейт добычи укреплён: probe_mining 67 PASS с проверкой геометрии полоски, принудительный прогон BLOCKED даёт exit 1; прогресс без изменений - 59/100.",
    next: "P3-07 сохранение/загрузка: мир, игрок и инвентарь переживают рестарт"
  },
  execution: {
    model: "strata/qwen3.8-flash-next-coder-iq1_m",
    agent: "orchestrator",
    git: { branch: "main", commit: "d00142b", dirty: true }
  },
  time: {
    cycle: null,
    phaseTotals: {},
    projectTotal: 389,
    coveredCycles: ["c-b09", "c-b19", "c-b20a", "c-b21", "c-d46", "c-tpl", "c-script", "c-chat", "c-b20b", "c-b20c", "c-b22", "c-b23", "c-b24", "c-b25", "c-b26", "c-p3-04", "c-p5-cow", "c-p3-05", "c-p3-06", "c-p3-06f"]
  },
  remarks: [
    { kind: "bug", text: "Локальный implementer занижает счётчики PASS в отчёте (smoke_items 20 вместо 23, probe_mob 49 вместо 52). Верить только прогонам оркестратора, а ожидаемые счётчики в брифе сверять с tests/ перед выдачей." },
    { kind: "risk", text: "Ширина полоски прочности теперь закреплена числом (probe_mining: width = frac * (slot - 8), 20 и 30 px при слоте 48), но только на минимальной ширине слота 48; при другой верстке HBox ожидание пересчитывается от bar.get_parent().size.x." },
    { kind: "risk", text: "После завершения удержания _mining остаётся true; при reach 5.0 кнопка продолжает грызть следующий блок в колонке, а probe закрепляет только reach 2.5." },
    { kind: "bug", text: "B-18: после unload/remount соседа крона A внутри B не пересаживается - остаётся полоса листвы. Нужен runtime-харнесс: ChunkWorld не запускается из --script." },
    { kind: "bug", text: "B-12: hash_at для x, z кратных 16 всегда 7 (mod 16), поэтому колонка-origin не может нести дерево (1/256 ячеек). Pre-existing P2-04." },
    { kind: "bug", text: "Pre-existing шум teardown: smoke_inventory после ALL CHECKS PASS печатает 3 leaked ObjectDB instances и 1 resource; к задаче не относится." },
    { kind: "risk", text: "B-06: колонка ~41 мс (~14 колонок/с). Для radius 10-20 нужен LOD: main-thread mount стал лимитером, radius 20 ~ 90 с фоновой заливки." },
    { kind: "risk", text: "B-15: probe_flight без коллайдера и без проверки Shift-спуска; hover-допуск сходится за ~5 из 120 кадров, поэтому проходит любой damping выше ~1.25 ед/с." },
    { kind: "risk", text: "B-16: ветка полёта выходит до respawn-проверки y < -10, поэтому снижение ниже -10 в полёте не респавнит. Pre-existing, найден в ревью B-07." },
    { kind: "deviation", text: "B-13: greedy-мешер не выдаёт ARRAY_TEX_UV (текстурирован только путь видимых граней); B-14: legacy VoxelWorld.rebuild() без атласа и сценой не рендерится." },
    { kind: "risk", text: "Исторические snapshots прогресса в WORK_LOG местами противоречат друг другу (P2-01..P2-05: 27/29/31). График использует записанные значения как есть; текущая точка 45/100 сверена с PROJECT_STATE." },
    { kind: "idea", text: "B-17: записывать voxel/shadow_chunks обратно в ProjectSettings при изменении слайдера, чтобы значение переживало рестарт." },
    { kind: "idea", text: "B-15: добавить в probe_flight пол с коллайдером и проверку Shift-спуска, чтобы hover-допуск стал строгим." }
  ],
  cycles: [
    {
      id: "c-b09",
      date: "2026-12-03",
      title: "B-09 - крона на границе чанка",
      phase: "backlog",
      summary: "Посадка деревьев переехала с фоновой задачи на main thread после монтажа блока 3x3: крона продолжается через границу чанка, флаг _vegetation_done сбрасывается при unload.",
      changed: ["src/world/chunk_world.gd", "src/world/world_job.gd", "src/world/vegetation_generator.gd", "tests/smoke_jobs.gd", "docs/DECISIONS.md (D43)", "docs/PROJECT_STATE.md", "docs/WORK_LOG.md", "docs/voxel-sandbox/03-roadmap.md"],
      acceptedWeight: 0,
      progressAfter: { accepted: 45, total: 100 },
      checks: [
        { name: "smoke_jobs", result: "passed", exit: 0, evidence: "10 PASS" },
        { name: "smoke_vegetation", result: "passed", exit: 0, evidence: "29 PASS" },
        { name: "probe_trees", result: "passed", exit: 0, evidence: "4 PASS (772 wood, 0 hanging)" },
        { name: "regressions smoke_world / probe_unload / probe_stream", result: "passed", exit: 0, evidence: "39 / 11 / 6 PASS" },
        { name: "boot --quit-after 600", result: "passed", exit: 0, evidence: "19 [chunkworld] planted, 0 SCRIPT ERROR" }
      ],
      review: {
        verdict: "accepted-with-minor",
        findings: ["после unload/remount соседа крона A внутри B не пересаживается - записано как B-18 (нужен runtime-харнесс)"]
      },
      time: { start: "10:20", end: "11:12", minutes: 52 },
      next: "B-19 - куб блока в руке"
    },
    {
      id: "c-b19",
      date: "2026-12-03",
      title: "B-19 - куб блока в руке",
      phase: "backlog",
      summary: "HUD рисует выбранный блок изометрическим кубом в правом нижнем углу (3 Polygon2D, верх светлее боков); пустой слот и stick скрывают куб.",
      changed: ["src/ui/hud.gd", "tests/smoke_held.gd", "tests/capture_held.gd", "tests/shot_held.png", "docs/DECISIONS.md (D44)", "docs/PROJECT_STATE.md", "docs/WORK_LOG.md", "docs/voxel-sandbox/03-roadmap.md"],
      acceptedWeight: 0,
      progressAfter: { accepted: 45, total: 100 },
      checks: [
        { name: "smoke_held", result: "passed", exit: 0, evidence: "10 PASS" },
        { name: "probe_shadows", result: "passed", exit: 0, evidence: "10 PASS" },
        { name: "smoke_inventory", result: "passed", exit: 0, evidence: "14 PASS (pre-existing: 1 resource in use at exit)" },
        { name: "boot --quit-after 600", result: "passed", exit: 0, evidence: "19 [chunkworld] planted, 0 SCRIPT ERROR" },
        { name: "capture_held", result: "passed", exit: 0, evidence: "HELD=true, 3 descending colours, tests/shot_held.png 1280x720 ERR=0" }
      ],
      review: {
        verdict: "accepted-with-minor",
        findings: ["формулы точек куба и relayout при resize не покрыты проверками", "captures out_smoke_held.txt / out_boot_b19.txt остаются untracked"]
      },
      time: { start: "11:21", end: "11:48", minutes: 27 },
      next: "меню настроек генерации мира (B-20), затем P3-04"
    },
    {
      id: "c-b20a",
      date: "2026-12-03",
      title: "B-20a - пере-сид мира (rebuild_seed)",
      phase: "backlog",
      summary: "ChunkWorld.rebuild_seed(new_seed, around) ждёт свои фоновые задачи, выгружает все колонки, сбрасывает finished-задачи, пересобирает 3x3 на новом сиде и пересинхронизирует коллизию. Метод назван rebuild_seed, а не rebuild: родитель VoxelWorld уже объявляет rebuild() -> void, GDScript не перегружает (D45).",
      changed: ["src/world/chunk_world.gd", "tests/probe_seed.gd", "docs/plans/B-20a-brief.md", "docs/DECISIONS.md (D45)", "docs/PROJECT_STATE.md", "docs/WORK_LOG.md", "docs/voxel-sandbox/03-roadmap.md"],
      acceptedWeight: 0,
      progressAfter: { accepted: 45, total: 100 },
      checks: [
        { name: "probe_seed", result: "passed", exit: 0, evidence: "12 PASS (tests/out_probe_seed_rerun.txt)" },
        { name: "probe_shadows", result: "passed", exit: 0, evidence: "10 PASS" },
        { name: "smoke_held", result: "passed", exit: 0, evidence: "10 PASS" },
        { name: "boot --quit-after 600", result: "passed", exit: 0, evidence: "19 [chunkworld] planted, 0 SCRIPT ERROR (tests/out_boot_b20a.txt)" }
      ],
      review: {
        verdict: "accepted-with-minor",
        findings: ["в телеметрии было 11 PASS, а в probe_seed 12 вызовов _check - закрыто повторным прогоном (12 PASS)", "nit: baseline «before» снимается после vegetation, но обе стороны используют один и тот же plant path"]
      },
      time: { start: "11:57", end: "12:14", minutes: 17 },
      remarks: [
        { kind: "deviation", text: "Первый бриф называл метод rebuild(...); GDScript не перегружает rebuild() -> void родителя, имя rebuild_seed принято в D45." }
      ],
      next: "B-20b - поля сида и кнопка rebuild в ESC-панели"
    },
    {
      id: "c-b21",
      date: "2026-12-03",
      title: "B-21 - живой отчёт в log и синхронизация документации",
      phase: "backlog",
      summary: "Практика «отчёт в log после каждого цикла» записана в правила: после каждого цикла оркестратор дописывает цикл в log/report-data.js и одновременно обновляет PROJECT_STATE.md, WORK_LOG.md и 03-roadmap.md, чтобы лог и документация не расходились. Данные отчёта дополнены: updatedAt, три прошлых цикла (c-b09/c-b19/c-b20a), current (B-20b активный, B-20a предыдущий, B-20c следующий), total времени и очищенные remarks.",
      changed: ["AGENTS.md", "docs/agent-handbook/00-orchestrator-runbook.md", "docs/agent-handbook/templates/cycle-report.md", "docs/PROJECT_STATE.md", "docs/WORK_LOG.md", "log/report-data.js"],
      acceptedWeight: 0,
      progressAfter: { accepted: 45, total: 100 },
      checks: [
        { name: "harness: schema and cross-sums of log/report-data.js", result: "passed", exit: 0, evidence: "ALL CHECKS PASS; phases=8 tasks=46 cycles=4; 45/100; cycle minutes 98 = projectTotal 98" },
        { name: "log/index.html in the browser", result: "passed", exit: 0, evidence: "console 0 errors; DOM 8 phases, 46 tasks, 4 cycles, overall 45%" }
      ],
      review: {
        verdict: "not-reviewed",
        findings: ["doc-only cycle: the orchestrator owns the text and the log data, reviewer not required"]
      },
      time: { start: "12:32", end: "12:34", minutes: 2 },
      remarks: [
        { kind: "deviation", text: "Ранние правки report-data (12:14-12:32) без стартового штампа - в спане not recorded, минуты не оценены." }
      ],
      next: "B-20b - поля сида и кнопка rebuild в ESC-панели"
    },
    {
      id: "c-d46",
      date: "2026-12-03",
      title: "D46 - задачи фаз 4-7 в roadmap и живом отчёте",
      phase: "backlog",
      summary: "Roadmap получил таблицы фаз 4-7 (P4 выживание 12, P5 живой мир 14, P6 строительство 10, P7 полировка 6) с критериями приёмки по каждой задаче; log/report-data.js заполнил taskIds у p4-p7 и добавил 21 задачу со state not-started. Веса взяты из брифа и data model, знаменатель 100 не менялся, принятых задач не прибавилось.",
      changed: ["docs/voxel-sandbox/03-roadmap.md", "log/report-data.js", "docs/DECISIONS.md (D46)", "docs/PROJECT_STATE.md", "docs/WORK_LOG.md"],
      acceptedWeight: 0,
      progressAfter: { accepted: 45, total: 100 },
      checks: [
        { name: "harness: schema and cross-sums of log/report-data.js", result: "passed", exit: 0, evidence: "ALL CHECKS PASS; phases=8 tasks=67 cycles=5; 45/100; cycle minutes 100 = projectTotal 100" },
        { name: "syntax: cscript //E:JScript log/report-data.js", result: "passed", exit: 0, evidence: "единственная ошибка - window is undefined, парсинг OK" },
        { name: "log/index.html in the browser", result: "not-run", exit: null, evidence: "viewer не открывался в этом цикле; данные проверены харнессом" }
      ],
      review: {
        verdict: "not-reviewed",
        findings: ["doc-only cycle: текстом и данными отчёта владеет оркестратор, reviewer не требуется"]
      },
      time: { start: "13:06", end: "13:09", minutes: 2 },
      remarks: [
        { kind: "idea", text: "Веса фаз 4-7 (12/14/10/6) взяты из брифа; менять их можно только новой записью к D46, знаменатель 100 остаётся." }
      ],
      next: "B-20b - поля сида и кнопка rebuild в ESC-панели"
    },
    {
      id: "c-tpl",
      date: "2026-12-03",
      title: "Шаблон отчёта цикла в log/CYCLE_TEMPLATE.md",
      phase: "backlog",
      summary: "Добавлена пустая заготовка записи цикла: объект для cycles, правила заполнения полей и чек-лист закрытия; ссылка на неё добавлена в OPENCODE_REPORT_INSTRUCTIONS §4.3, решение записано как D47. Шаблон не содержит вымышленных данных, прогресс и знаменатель не менялись.",
      changed: ["log/CYCLE_TEMPLATE.md", "log/OPENCODE_REPORT_INSTRUCTIONS.md", "log/report-data.js", "docs/DECISIONS.md (D47)", "docs/PROJECT_STATE.md", "docs/WORK_LOG.md"],
      acceptedWeight: 0,
      progressAfter: { accepted: 45, total: 100 },
      checks: [
        { name: "harness: schema and cross-sums of log/report-data.js", result: "passed", exit: 0, evidence: "ALL CHECKS PASS; phases=8 tasks=67 cycles=6; 45/100; cycle minutes 100 = projectTotal 100" },
        { name: "syntax: cscript //E:JScript log/report-data.js", result: "passed", exit: 0, evidence: "единственная ошибка - window is undefined, парсинг OK" },
        { name: "log/index.html in the browser", result: "not-run", exit: null, evidence: "viewer не открывался в этом цикле; шаблон сверен со схемой §4" }
      ],
      review: {
        verdict: "not-reviewed",
        findings: ["docs-only cycle: шаблон и log-data принадлежат оркестратору, reviewer не требуется"]
      },
      remarks: [
        { kind: "risk", text: "log/CYCLE_TEMPLATE.md дублирует поля схемы из OPENCODE_REPORT_INSTRUCTIONS §4.3; при изменении схемы обновлять оба файла." }
      ],
      next: "B-20b - поля сида и кнопка rebuild в ESC-панели"
    },
    {
      id: "c-script",
      date: "2026-12-03",
      title: "Скрипт записи цикла log/append_cycle.js",
      phase: "backlog",
      summary: "Добавлен log/append_cycle.js: читает window.PENDING_CYCLE и window.PENDING_PREVIEW, проверяет объект цикла по схеме (id и уникальность, дата, фаза, changed по реальным путям, checks, review, time, remarks, next) и при успехе дописывает сырой объект в конец cycles, обновляет updatedAt и time.coveredCycles, пишет заготовку pending и не оставляет BOM. Логика доказана в песочнице %TEMP%\\opencode\\cycletest: пустой pending, невалидный (15 ошибок), дубль id и валидный прогон. Документация описывает поток pending -> проверка -> запись (D48); прогресс и знаменатель не менялись.",
      changed: [
        "AGENTS.md",
        "docs/DECISIONS.md (D48)",
        "docs/PROJECT_STATE.md",
        "docs/WORK_LOG.md",
        "docs/agent-handbook/00-orchestrator-runbook.md",
        "log/CYCLE_TEMPLATE.md",
        "log/OPENCODE_REPORT_INSTRUCTIONS.md",
        "log/append_cycle.js",
        "log/pending-cycle.js",
        "log/report-data.js"
      ],
      acceptedWeight: 0,
      progressAfter: { accepted: 45, total: 100 },
      checks: [
        {
          name: "sandbox: log/append_cycle.js in %TEMP%\\opencode\\cycletest",
          result: "passed",
          exit: 0,
          evidence: "пустой pending -> 1 ошибка, exit 1; невалидный -> 15 ошибок, exit 1, report без изменений; дубль c-test -> 2 ошибки, exit 1; валидный c-test2 -> CHECK PASS, затем APPENDED (cycles 7 -> 8), exit 0; head 2F 2F 20 - BOM нет"
        },
        {
          name: "append: cscript //nologo //E:JScript log\\append_cycle.js --check-only",
          result: "passed",
          exit: 0,
          evidence: "CHECK PASS: заготовка c-script проходит схему без записи"
        },
        {
          name: "append: cscript //nologo //E:JScript log\\append_cycle.js",
          result: "passed",
          exit: 0,
          evidence: "APPENDED: c-script; pending очищен до заглушки с датой"
        },
        {
          name: "harness: schema and cross-sums of log/report-data.js",
          result: "passed",
          exit: 0,
          evidence: "ALL CHECKS PASS; phases=8 tasks=67 cycles=7; 45/100; cycle minutes 129 = projectTotal 129"
        },
        {
          name: "syntax: cscript //E:JScript log/report-data.js",
          result: "passed",
          exit: 0,
          evidence: "единственная ошибка - window is undefined; парсинг OK, exit 0"
        },
        {
          name: "log/index.html in the browser",
          result: "not-run",
          exit: "not recorded",
          evidence: "viewer не открывался в этом цикле; данные проверены харнессом"
        }
      ],
      review: {
        verdict: "not-reviewed",
        findings: ["doc/log-only cycle: скрипт и данные отчёта принадлежат оркестратору, reviewer не требуется"]
      },
      time: { start: "13:35", end: "14:04", minutes: 29 },
      remarks: [
        { kind: "risk", text: "Скрипт не трогает time.projectTotal: после записи оркестратор поднимает его на минуты цикла (100 -> 129), иначе харнесс падает." },
        { kind: "deviation", text: "Проверки харнесса и записи заявлены до прогона: append и харнесс выполняются сразу после заполнения, при провале цикл не закрыт." }
      ],
      next: "B-20b - поля сида и кнопка rebuild в ESC-панели"
    },
    {
      id: "c-chat",
      date: "2026-12-03",
      title: "Отчёт циклов: без статусного блока в чате, описание в docs",
      phase: "backlog",
      summary: "Статусный блок больше не постится в чат: его факты остаются в записи цикла и читаются в log/index.html, а ответ пользователю - короткая сводка (changed, checks, прогресс, следующий шаг). Правило переписано в AGENTS.md (Reporting), runbook §5, шаблоне cycle-report.md и log/CYCLE_TEMPLATE.md; в docs/voxel-sandbox/README.md добавлен раздел «Журнал циклов» (report-data.js, index.html, append_cycle.js + pending-cycle.js, CYCLE_TEMPLATE.md, синхронное закрытие). Решение D49; прогресс и знаменатель не менялись.",
      changed: [
        "AGENTS.md",
        "docs/DECISIONS.md (D49)",
        "docs/PROJECT_STATE.md",
        "docs/WORK_LOG.md",
        "docs/agent-handbook/00-orchestrator-runbook.md",
        "docs/agent-handbook/templates/cycle-report.md",
        "docs/voxel-sandbox/README.md",
        "log/CYCLE_TEMPLATE.md",
        "log/pending-cycle.js",
        "log/report-data.js"
      ],
      acceptedWeight: 0,
      progressAfter: { accepted: 45, total: 100 },
      checks: [
        {
          name: "append: cscript //nologo //E:JScript log\\append_cycle.js --check-only",
          result: "passed",
          exit: 0,
          evidence: "CHECK PASS: заготовка c-chat проходит схему без записи"
        },
        {
          name: "append: cscript //nologo //E:JScript log\\append_cycle.js",
          result: "passed",
          exit: 0,
          evidence: "APPENDED: c-chat; pending очищен до заглушки с датой"
        },
        {
          name: "harness: schema and cross-sums of log/report-data.js",
          result: "passed",
          exit: 0,
          evidence: "ALL CHECKS PASS; phases=8 tasks=67 cycles=8; 45/100; cycle minutes 129 = projectTotal 129"
        },
        {
          name: "syntax: cscript //E:JScript log/report-data.js",
          result: "passed",
          exit: 0,
          evidence: "единственная ошибка - window is undefined; парсинг OK, exit 0"
        },
        {
          name: "log/index.html in the browser",
          result: "not-run",
          exit: "not recorded",
          evidence: "viewer не открывался в этом цикле; данные проверены харнессом"
        }
      ],
      review: {
        verdict: "not-reviewed",
        findings: ["docs-only cycle: текстом правил и отчётом владеет оркестратор, reviewer не требуется"]
      },
      time: { start: "14:13", end: "14:14", minutes: 1 },
      remarks: [
        { kind: "deviation", text: "Стартовая метка цикла взята на середине работы (14:13): чтение docs до неё в снап не вошло, минуты не оценены." }
      ],
      next: "B-20b - поля сида и кнопка rebuild в ESC-панели"
    },
    {
      id: "c-b20b",
      date: "2026-12-03",
      title: "World-generation settings: world seed, trees/caves seed and a rebuild button in the ESC panel",
      phase: "backlog",
      summary: "Two seed fields in the ESC panel plus a rebuild button. The handler validates both integers, rebuilds the world around the viewport camera and refreshes the fields; a bad number leaves the world alone. ChunkWorld and WorldJob got an optional features seed (-1 = same as the world seed) that drives only trees, underground and caves, while terrain keeps the world seed; old two-argument calls keep their behaviour. Decision D50; unscored, progress stays 45/100.",
      changed: [
        "src/world/chunk_world.gd",
        "src/world/world_job.gd",
        "src/ui/hud.gd",
        "tests/probe_features_seed.gd",
        "tests/capture_settings.gd",
        "tests/shot_settings.png",
        "docs/plans/B-20b-brief.md",
        "docs/DECISIONS.md (D50)",
        "docs/PROJECT_STATE.md",
        "docs/WORK_LOG.md",
        "docs/voxel-sandbox/03-roadmap.md",
        "log/pending-cycle.js",
        "log/report-data.js"
      ],
      acceptedWeight: 0,
      progressAfter: { accepted: 45, total: 100 },
      checks: [
        {
          name: "godot --headless --path . --script res://tests/probe_features_seed.gd",
          result: "passed",
          exit: 0,
          evidence: "probe_features_seed: ALL CHECKS PASS; 13 PASS lines (default features seed, features reseed keeps the world seed, only the 3x3 mounts, identical vegetation-free surface for both features seeds, changed subsurface block hash, 123456 restores the canopy-inclusive heights, two-argument rebuild_seed and WorldJob keep the old behaviour)"
        },
        {
          name: "godot --headless --path . --script res://tests/probe_seed.gd",
          result: "passed",
          exit: 0,
          evidence: "probe_seed: ALL CHECKS PASS; 12 PASS lines (two-argument rebuild_seed still compiles and reseeds the terrain)"
        },
        {
          name: "godot --headless --path . --script res://tests/smoke_jobs.gd",
          result: "passed",
          exit: 0,
          evidence: "smoke_jobs: ALL CHECKS PASS; 10 PASS lines"
        },
        {
          name: "godot --headless --path . --script res://tests/smoke_held.gd",
          result: "passed",
          exit: 0,
          evidence: "smoke_held: ALL CHECKS PASS; 10 PASS lines"
        },
        {
          name: "godot --headless --path . --quit",
          result: "passed",
          exit: 0,
          evidence: "boot/import: exit 0; no ERROR, SCRIPT ERROR, Parse Error or Failed lines"
        },
        {
          name: "godot --path . --script res://tests/capture_settings.gd (windowed)",
          result: "passed",
          exit: 0,
          evidence: "SETTINGS_SCREENSHOT=C:/OpenCode/kaka/tests/shot_settings.png ERR=0 SIZE=(1280, 720); file 442569 bytes"
        }
      ],
      review: {
        verdict: "accepted",
        findings: [
          "minor: tests/probe_features_seed.gd:56 - the brief's literal \"a features reseed must not move surface_y_at\" is false because ChunkColumn.get_surface_y() includes the tree canopy (measured centre 65 -> 71); the probe asserts identical vegetation-free WorldJob.surface_y for both features seeds plus a changed subsurface block hash instead, an honest equivalent that still proves the requirement",
          "minor: src/world/terrain surface - surface_y_at/get_surface_y conflate terrain and canopy height (pre-existing), so a later B-20c player re-spawn must not rely on them alone as \"ground\"",
          "nit: src/ui/hud.gd:354 - is_valid_int() accepts any negative integer and turns -42 into \"same as the world seed\" (-1 sentinel range is broader than -1); cosmetic, matches the contract",
          "nit: src/ui/hud.gd:321 - the rebuild button is connected before _rebuild_message is assigned; harmless in the same synchronous block, fragile if _build_settings is ever split"
        ]
      },
      time: { start: "14:55", end: "15:42", minutes: 47 },
      remarks: [
        { kind: "deviation", text: "Brief step 6 claimed a features reseed leaves the 3x3 surface_y_at() values unchanged; false as written (the canopy grows), so the probe compares identical vegetation-free WorldJob.surface_y plus a changed subsurface block hash instead." },
        { kind: "risk", text: "The 8 ring columns stay treeless after rebuild_seed until streaming re-mounts their neighbours (pre-existing D43 behaviour); visible in the DIAG numbers." }
      ],
      next: "B-20c - wire the ESC rebuild button into main.gd and re-spawn the player on the new surface"
    },
    {
      id: "c-b20c",
      date: "2026-12-03",
      title: "B-20c — кнопка ESC пересобирает мир и пересоздаёт игрока",
      phase: "backlog",
      summary: "Привязали кнопку пересборки из ESC-панели к ChunkWorld.rebuild_seed: сигнал идёт из HUD в main.gd, мир пересобирается вокруг камеры, игрок пересоздаётся на новой поверхности. probe_rebuild_wiring — 14 PASS, boot без SCRIPT ERROR. Задача unscored: прогресс остался 45/100.",
      changed: [
        "src/ui/hud.gd",
        "src/main.gd",
        "tests/probe_rebuild_wiring.gd",
        "docs/plans/B-20c-brief.md",
        "docs/DECISIONS.md",
        "docs/PROJECT_STATE.md",
        "docs/WORK_LOG.md",
        "docs/voxel-sandbox/03-roadmap.md",
        "log/pending-cycle.js",
        "log/report-data.js"
      ],
      acceptedWeight: 0,
      progressAfter: { accepted: 45, total: 100 },
      checks: [
        { name: "probe_rebuild_wiring", result: "passed", exit: 0, evidence: "14 PASS: HUD шлёт rebuild_requested, main вызывает rebuild_seed, игрок появляется на новой поверхности" },
        { name: "boot --quit-after 600", result: "passed", exit: 0, evidence: "boot без SCRIPT ERROR после привязки кнопки" }
      ],
      review: { verdict: "accepted", findings: [] },
      next: "Закрыть B-22, затем B-23, B-24, B-25 и B-26 и вернуться к дропам P3-04."
    },
    {
      id: "c-b22",
      date: "2026-12-03",
      title: "B-22 — правки блоков переживают отгрузку и возврат",
      phase: "backlog",
      summary: "Правки блоков теперь переживают отгрузку и возврат территории: ChunkWorld хранит edits, применяет их после сборки колонки и очищает при rebuild_seed. probe_edit_persistence — 13 PASS. Задача unscored: прогресс остался 45/100.",
      changed: [
        "src/world/chunk_world.gd",
        "tests/probe_edit_persistence.gd",
        "docs/plans/B-22-brief.md",
        "docs/DECISIONS.md",
        "docs/PROJECT_STATE.md",
        "docs/WORK_LOG.md",
        "docs/voxel-sandbox/03-roadmap.md",
        "log/pending-cycle.js",
        "log/report-data.js"
      ],
      acceptedWeight: 0,
      progressAfter: { accepted: 45, total: 100 },
      checks: [
        { name: "probe_edit_persistence", result: "passed", exit: 0, evidence: "13 PASS: блок и соседние блоки на месте после ухода и возврата на территорию" }
      ],
      review: {
        verdict: "accepted",
        findings: ["nit: правка на расстоянии 2 от края может попасть в ещё не построенную колонку (pre-existing)"]
      },
      next: "Закрыть B-23, затем B-24, B-25 и B-26 и вернуться к дропам P3-04."
    },
    {
      id: "c-b23",
      date: "2026-12-03",
      title: "B-23 — флейк теста сидов убран",
      phase: "backlog",
      summary: "Убрали флейк теста сидов: проверка больше не зависит от случайно выбранной колонки. probe_features_seed — 13 PASS подряд в трёх прогонах. Задача unscored: прогресс остался 45/100.",
      changed: [
        "tests/probe_features_seed.gd",
        "docs/plans/B-23-brief.md",
        "docs/DECISIONS.md",
        "docs/PROJECT_STATE.md",
        "docs/WORK_LOG.md",
        "docs/voxel-sandbox/03-roadmap.md",
        "log/pending-cycle.js",
        "log/report-data.js"
      ],
      acceptedWeight: 0,
      progressAfter: { accepted: 45, total: 100 },
      checks: [
        { name: "probe_features_seed x3", result: "passed", exit: 0, evidence: "13 PASS в каждом из трёх прогонов подряд" }
      ],
      review: { verdict: "accepted", findings: [] },
      next: "Закрыть B-24, затем B-25 и B-26 и вернуться к дропам P3-04."
    },
    {
      id: "c-b24",
      date: "2026-12-03",
      title: "B-24 — восстановление report-data и защита от двойной кодировки",
      phase: "backlog",
      summary: "Восстановили log/report-data.js из двойного кодирования и добавили защиту: guard считает признаки порчи и отказывает в записи. Отчётный харнесс зелёный, status=yes mojibake=0. Задача unscored: прогресс остался 45/100.",
      changed: [
        "log/report-data.js",
        "log/append_cycle.js",
        "docs/DEV_ERRORS.md",
        "docs/DECISIONS.md",
        "docs/PROJECT_STATE.md",
        "docs/WORK_LOG.md",
        "docs/voxel-sandbox/03-roadmap.md",
        "log/pending-cycle.js"
      ],
      acceptedWeight: 0,
      progressAfter: { accepted: 45, total: 100 },
      checks: [
        { name: "rep_check.js на реальном файле", result: "passed", exit: 0, evidence: "status=yes mojibake=0, суммы фаз и циклов сходятся" },
        { name: "guard на испорченной копии", result: "passed", exit: 0, evidence: "харнесс сравнил код: guard отказал с exit 2, реальный файл не тронут" }
      ],
      review: { verdict: "accepted", findings: [] },
      next: "Закрыть B-25 и B-26 и вернуться к дропам P3-04."
    },
    {
      id: "c-b25",
      date: "2026-12-03",
      title: "B-25 — блок статуса под целью и диалог истории",
      phase: "backlog",
      summary: "Блок статуса под целью: три строки previous/current/next в правильном порядке, разделитель от цели, клик по прошлому статусу открывает диалог истории. Браузерная проверка без ошибок консоли. Задача unscored: прогресс остался 45/100.",
      changed: [
        "log/index.html",
        "log/report-data.js",
        "log/append_cycle.js",
        "docs/DECISIONS.md",
        "docs/PROJECT_STATE.md",
        "docs/WORK_LOG.md",
        "docs/voxel-sandbox/03-roadmap.md",
        "log/pending-cycle.js"
      ],
      acceptedWeight: 0,
      progressAfter: { accepted: 45, total: 100 },
      checks: [
        { name: "браузерная проверка index.html", result: "passed", exit: 0, evidence: "DOM и консоль: 0 ошибок; диалог истории открывается и закрывается" }
      ],
      review: { verdict: "accepted", findings: [] },
      next: "Закрыть B-26 и вернуться к дропам P3-04."
    },
    {
      id: "c-b26",
      date: "2026-12-03",
      title: "B-26 — статус после каждого вызова агента, история только Сейчас",
      phase: "backlog",
      summary: "Статус обновляется после каждого вызова агента через --status-only, история хранит только строку Сейчас. Нашли и исправили E-13: очистка PENDING_STATUS оставляла тело объекта и ломала pending-cycle.js. Sandbox подтвердил запись и очистку. Задача unscored: прогресс остался 45/100.",
      changed: [
        "log/append_cycle.js",
        "log/report-data.js",
        "log/pending-cycle.js",
        "log/index.html",
        "log/OPENCODE_REPORT_INSTRUCTIONS.md",
        "log/CYCLE_TEMPLATE.md",
        "AGENTS.md",
        "docs/DECISIONS.md",
        "docs/DEV_ERRORS.md",
        "docs/PROJECT_STATE.md",
        "docs/WORK_LOG.md",
        "docs/voxel-sandbox/03-roadmap.md"
      ],
      acceptedWeight: 0,
      progressAfter: { accepted: 45, total: 100 },
      time: { start: "17:37", end: "17:49", minutes: 12 },
      checks: [
        { name: "sandbox --status-only --check-only", result: "passed", exit: 0, evidence: "проверка проходит, файлы не пишутся" },
        { name: "sandbox --status-only", result: "passed", exit: 0, evidence: "statusHistory хранит только at/current, PENDING_STATUS очищен полностью, PENDING_PREVIEW цел" }
      ],
      review: {
        verdict: "accepted",
        findings: ["E-13: clearPendingStatus оставлял тело объекта и ломал pending-cycle.js — найдено на реальном файле и исправлено"]
      },
      next: "Вернуться к дропам P3-04, затем крафт P3-05, инструменты P3-06 и сохранение мира P3-07."
    },
    {
      id: "c-p3-04",
      date: "2026-12-03",
      title: "P3-04 - mining drops and pickup",
      phase: "p3",
      summary: "Камень при разрушении спавнит куб-дроп цвета блока, он падает в лунку, лежит на полу и подбирается при подходе игрока (счётчик в хотбаре растёт). Пул на 256 записей, подбор по радиусу 1.25 м и высоте 1.5 м; прямой Inventory.add_item при разрушении заменён. probe_drops - 26 PASS. Задача scored, вес 2: прогресс 45 -> 47/100.",
      changed: [
        "src/core/item_drops.gd",
        "src/world/item_drop_manager.gd",
        "src/player/block_interaction.gd",
        "src/main.gd",
        "tests/probe_drops.gd"
      ],
      acceptedWeight: 2,
      progressAfter: { accepted: 47, total: 100 },
      checks: [
        {
          name: "tests/probe_drops.gd",
          result: "passed",
          exit: 0,
          evidence: "26 PASS, probe_drops: ALL CHECKS PASS"
        },
        {
          name: "tests/probe_break.gd",
          result: "passed",
          exit: 0,
          evidence: "5 PASS, probe_break: ALL CHECKS PASS"
        },
        {
          name: "tests/smoke_inventory.gd",
          result: "passed",
          exit: 0,
          evidence: "14 PASS; pre-existing ERROR: 1 resource still in use at exit"
        },
        {
          name: "tests/smoke_items.gd",
          result: "passed",
          exit: 0,
          evidence: "18 PASS, smoke_items: ALL CHECKS PASS"
        },
        {
          name: "boot --quit-after 120",
          result: "passed",
          exit: 0,
          evidence: "exit 0, no SCRIPT ERROR / ERROR / WARNING lines"
        }
      ],
      review: {
        verdict: "accepted",
        findings: [
          "probe_drops integration не вызывает _try_break, поэтому связка разрушение -> spawn_drop проверена косвенно (boot + группа item_drops)",
          "nit: параметр count в spawn_drops затеняет метод count()",
          "nit: clear() у пула через менеджер утёк бы view-ноды; сейчас недостижимо"
        ]
      },
      remarks: [
        { kind: "idea", text: "Дальше P3-05 крафт, затем P3-06 инструменты и P3-07 сохранение мира с журналом правок" }
      ],
      next: "P3-05 крафт: сетка и рецепты в инвентаре; затем P3-06 инструменты и P3-07 сохранение мира."
    },
    {
      id: "c-p5-cow",
      date: "2026-12-03",
      title: "Цикл c-p5-cow: корова — спавн, ИИ, скин и мясо",
      phase: "p5",
      summary: "Корова принята: MobType-ресурс, блочный скин в коде, спавн стада на поверхности у игрока с despawn за радиусом, блуждание и бегство после удара, после смерти мясо подбирается через P3-04. probe_mob 52 PASS.",
      changed: [
        "docs/plans/P5-cow-brief.md",
        "src/data/mob_type.gd",
        "src/data/mobs/cow.tres",
        "src/data/items/meat.tres",
        "src/mobs/cow.gd",
        "src/world/mob_spawner.gd",
        "src/core/item_registry.gd",
        "src/world/item_drop_manager.gd",
        "src/main.gd",
        "src/player/block_interaction.gd",
        "tests/smoke_items.gd",
        "tests/probe_mob.gd",
        "docs/PROJECT_STATE.md",
        "docs/WORK_LOG.md",
        "docs/voxel-sandbox/03-roadmap.md",
        "docs/DECISIONS.md"
      ],
      acceptedWeight: 5,
      progressAfter: { accepted: 52, total: 100 },
      checks: [
        { name: "tests/probe_mob.gd", result: "passed", exit: 0, evidence: "52 PASS, ALL CHECKS PASS, два прогона подряд" },
        { name: "tests/smoke_items.gd", result: "passed", exit: 0, evidence: "23 PASS, три предмета stone/stick/meat" },
        { name: "tests/probe_drops.gd", result: "passed", exit: 0, evidence: "26 PASS, старые вызовы дропов не сломаны" },
        { name: "tests/smoke_inventory.gd", result: "passed", exit: 0, evidence: "14 PASS; pre-existing exit-time leak error" },
        { name: "boot --quit-after 120", result: "passed", exit: 0, evidence: "0 SCRIPT ERROR/ERROR/WARNING под grep-фильтром" }
      ],
      review: {
        verdict: "принято reviewer: blocker и major нет",
        findings: [
          "minor: бегство проверяется по смещению 0.2 м в любую сторону, а не строго по направлению; бриф допускает OR",
          "minor: капсула уже видимого скина, луч по морде может промахнуться мимо коллайдера и сломать блок",
          "minor: спавн читает height_at одной клетки, соседняя колонка может задеть корову; move_and_slide выталкивает",
          "nit: в smoke_items осталась тавтологичная проверка duplicate() == duplicate()"
        ]
      },
      remarks: [
        { kind: "bug", text: "Красный куб мяса был прозрачным: numeric=0 давал air с Color(0,0,0,0). Исправлено условием numeric > 0 и проверками tint в probe_mob." },
        { kind: "deviation", text: "Корова строится кодом Cow.new(), без .tscn-сцены; бриф это разрешил." },
        { kind: "risk", text: "Корова может заспавниться у стенки соседней колонки; move_and_slide выталкивает её, отдельного теста нет." }
      ],
      next: "P3-05 крафт: сетка и рецепты в инвентаре"
    },
    {
      id: "c-p3-05",
      date: "2026-12-04",
      title: "P3-05 - data-driven crafting grid and recipes",
      phase: "p3",
      summary: "Крафт по E: панель с сеткой 3x3, левый клик листает предмет в ячейке, правый очищает. Совпадение ищется по данным `Recipe` (`station`, `pattern`, `output_item_id`, `output_count`, `cook_time`) из реестра рецептов, без хардкода в коде; один `.tres` - 2 stone -> stick. Станция и сетка проверяются, предметы списываются из `Inventory`, хотбар обновляется. probe_crafting 40 PASS.",
      changed: [
        "src/data/recipe.gd",
        "src/data/recipes/stick_from_stone.tres",
        "src/core/recipe_registry.gd",
        "src/core/crafting.gd",
        "src/ui/crafting_panel.gd",
        "src/ui/hud.gd",
        "src/core/input_actions.gd",
        "tests/probe_crafting.gd",
        "docs/plans/P3-05-brief.md",
        "log/report-data.js",
        "docs/DECISIONS.md",
        "docs/PROJECT_STATE.md",
        "docs/WORK_LOG.md",
        "docs/voxel-sandbox/03-roadmap.md"
      ],
      acceptedWeight: 4,
      progressAfter: { accepted: 56, total: 100 },
      checks: [
        {
          name: "tests/probe_crafting.gd",
          result: "passed",
          exit: 0,
          evidence: "40 PASS, probe_crafting: ALL CHECKS PASS; 24 чистая логика + 16 интеграция"
        },
        {
          name: "tests/smoke_inventory.gd",
          result: "passed",
          exit: 0,
          evidence: "14 PASS; pre-existing ERROR: 1 resource still in use at exit"
        },
        {
          name: "tests/smoke_items.gd",
          result: "passed",
          exit: 0,
          evidence: "23 PASS, smoke_items: ALL CHECKS PASS"
        },
        {
          name: "boot --quit-after 120",
          result: "passed",
          exit: 0,
          evidence: "exit 0, 0 SCRIPT ERROR / ERROR / WARNING lines"
        }
      ],
      review: {
        verdict: "accepted with minors",
        findings: [
          "minor: проверка panel._prev_mouse_mode упала бы при регрессе как ошибка прогона, а не как FAIL; нужен has() guard",
          "minor: ESC при открытой панели крафта оставляет устаревший режим мыши; сценарий вне скоупа брифа",
          "nit: кнопка результата активна по совпадению сетки даже без предметов; клик молча ничего не делает",
          "nit: под headless Input.get_mouse_mode всегда 0, поэтому CAPTURED проверяется round-trip по прочитанному значению"
        ]
      },
      remarks: [
        { kind: "risk", text: "Проверка _prev_mouse_mode при удалении поля даст SCRIPT ERROR вместо чистого FAIL (гейт падает громко, но счётчик не растёт)." },
        { kind: "risk", text: "ESC во время открытой панели крафта: close_panel восстановит устаревший режим мыши; сценарий не входит в скоуп P3-05." },
        { kind: "idea", text: "Кнопку результата можно гасить через CraftingScript.can_craft, чтобы клик не выглядел рабочим без ингредиентов." },
        { kind: "deviation", text: "Проба взяла Inventory через root.get_node(\"Inventory\"): --script SceneTree не видит autoload-идентификаторы на этапе компиляции (как в probe_drops)." }
      ],
      next: "P3-06: инструменты - вид, tier, скорость копания и прочность (отдельное решение по durability)."
    },
    {
      id: "c-p3-06",
      date: "2026-12-04",
      title: "P3-06 - инструменты: вид, tier, скорость копания, прочность",
      phase: "p3",
      summary:
        "Кирка стала инструментом: у блоков появились `hardness` и `tool_kind`, у предметов - `tool_kind`, `tool_tier`, `max_durability`; `MiningRules` считает `max(hardness, 0.05) / speed` и множитель `1 + tier`, `MiningState` копит секунды. Удержание ЛКМ копит прогресс и сбрасывается при смене цели; завершение ломает блок, спавнит дроп и изнашивает слот, зафиксированный при старте. HUD рисует полоску прочности пропорциональной ширины. Новые pickaxe (предмет и рецепт 3 stone + 2 stick).",
      changed: [
        "src/core/mining_rules.gd",
        "src/core/mining_state.gd",
        "src/core/inventory.gd",
        "src/core/item_registry.gd",
        "src/data/item_type.gd",
        "src/data/block_type.gd",
        "src/data/blocks/grass.tres",
        "src/data/blocks/dirt.tres",
        "src/data/blocks/stone.tres",
        "src/data/blocks/wood.tres",
        "src/data/blocks/leaves.tres",
        "src/data/blocks/ore.tres",
        "src/data/items/pickaxe.tres",
        "src/data/recipes/pickaxe.tres",
        "src/player/block_interaction.gd",
        "src/ui/hud.gd",
        "tests/probe_mining.gd",
        "tests/probe_mining_flow.gd",
        "tests/capture_mining.gd",
        "tests/smoke_items.gd",
        "tests/shot_mining.png",
        "docs/plans/P3-06a-brief.md",
        "docs/plans/P3-06b-brief.md",
        "docs/plans/P3-06c-brief.md",
        "docs/plans/P3-06d-brief.md",
        "docs/plans/P3-06e-brief.md",
        "docs/DECISIONS.md",
        "docs/DEV_ERRORS.md",
        "docs/PROJECT_STATE.md",
        "docs/WORK_LOG.md",
        "docs/voxel-sandbox/03-roadmap.md",
        "log/report-data.js",
        "log/pending-cycle.js"
      ],
      acceptedWeight: 3,
      progressAfter: { accepted: 59, total: 100 },
      checks: [
        {
          name: "tests/probe_mining.gd",
          result: "passed",
          exit: 0,
          evidence: "62 PASS, probe_mining: ALL CHECKS PASS; чистая логика правил, состояния, бюджета прочности и HUD"
        },
        {
          name: "tests/probe_mining_flow.gd (windowed)",
          result: "passed",
          exit: 0,
          evidence: "27 PASS / 0 FAIL / 1 намеренный SKIP, probe_mining_flow: ALL CHECKS PASS; прямой вызов, удержание 0.4+0.4 с, release, смена слота посреди удержания"
        },
        {
          name: "tests/capture_mining.gd (windowed)",
          result: "passed",
          exit: 0,
          evidence: "MINING_SHOT=1280x720 FRACTION=0.5 ERR=0; tests/shot_mining.png 434735 байт"
        },
        {
          name: "tests/probe_break.gd",
          result: "passed",
          exit: 0,
          evidence: "5 PASS"
        },
        {
          name: "tests/smoke_held.gd",
          result: "passed",
          exit: 0,
          evidence: "10 PASS"
        },
        {
          name: "tests/smoke_items.gd",
          result: "passed",
          exit: 0,
          evidence: "23 PASS (реестр предметов вырос: pickaxe и meat)"
        },
        {
          name: "tests/probe_crafting.gd",
          result: "passed",
          exit: 0,
          evidence: "40 PASS"
        },
        {
          name: "tests/probe_drops.gd",
          result: "passed",
          exit: 0,
          evidence: "26 PASS"
        },
        {
          name: "tests/probe_mob.gd",
          result: "passed",
          exit: 0,
          evidence: "52 PASS"
        },
        {
          name: "boot --quit-after 120",
          result: "passed",
          exit: 0,
          evidence: "exit 0; 0 SCRIPT ERROR / ERROR"
        },
        {
          name: "tests/shot_mining.png (локальная модель, HTTP image_url)",
          result: "passed",
          exit: 0,
          evidence: "vision-модель по base64: HUD внизу по центру, слот 0 выделен, подпись Pickaxe; ширину полоски по пикселям модель не подтвердила (нашла полную тёмную полосу-рамку), поэтому ширина закреплена только арифметикой в probe"
        }
      ],
      review: {
        verdict: "accepted with minors",
        findings: [
          "minor: probe_mining_flow на путях BLOCKED и отсутствующих узлов вызывает _finish() без failures и выходит 0 с ALL CHECKS PASS - в сломанном окружении гейт позеленеет",
          "nit: guard камеры проверяет y+3, но луч из y+3.0 идёт через y+2 и y+1; защищает read-back луча, не guard",
          "closed major: реальный цикл удержания теперь гоняется в probe_mining_flow (сценарии 1-4), фиксация слота и пропорциональная полоска закрыты"
        ]
      },
      time: { start: "02:59", end: "06:19", minutes: 200 },
      remarks: [
        {
          kind: "deviation",
          text: "Оба новых прогона идут без --headless: --headless обрезает Input.mouse_mode в 0, а _process выходит без CAPTURED; гейт в src не убирали."
        },
        {
          kind: "risk",
          text: "probe_mining_flow выбирает ячейки по рельефу; на необычном спавне прогон может напечатать BLOCKED с exit 1 вместо 3 проверенных ячеек."
        },
        {
          kind: "bug",
          text: "probe_mining_flow: пути BLOCKED и отсутствующих узлов зовут _finish() с failures == 0 и печатают ALL CHECKS PASS; нужен ненулевой exit на этих ветках."
        },
        {
          kind: "idea",
          text: "Ширину полоски можно закрепить арифметикой: сравнить bar.size.x с frac * (ширина слота - 8) после _refresh, без разбора пикселей."
        },
        {
          kind: "idea",
          text: "После завершения удержания _mining остаётся true и при reach 5.0 кнопка продолжает грызть следующий блок; сейчас закреплено только для reach 2.5."
        },
        {
          kind: "risk",
          text: "Модель зрения описала полоску как полную тёмную полосу-рамку слота, то есть пиксельная ширина half-width не подтверждена; визуальный инкремент закреплён словами и арифметикой, не глазами."
        }
      ],
      next: "P3-07: сохранение и загрузка мира, игрока, инвентаря и прочности инструментов."
    },
    {
      id: "c-p3-06f",
      date: "2026-12-04",
      title: "P3-06f - укрепление гейта добычи (B-27, B-28)",
      phase: "p3",
      summary:
        "Два дефекта гейта из ревью P3-06 закрыты. B-27: оба ранних выхода probe_mining_flow (нет узлов и BLOCKED) теперь фиксируют FAIL и дают exit 1, а ключ KAKA_PROBE_FLOW_BLOCK=1 позволяет детерминированно прогнать ветку BLOCKED. B-28: probe_mining проверяет реальную геометрию полоски прочности - скрыта при 0, ширина 20 px при слоте 48 и доле 0.5, 30 px при 0.75, рост монотонный.",
      changed: [
        "tests/probe_mining_flow.gd",
        "tests/probe_mining.gd",
        "docs/plans/P3-06f-brief.md",
        "docs/DEV_ERRORS.md",
        "docs/PROJECT_STATE.md",
        "docs/WORK_LOG.md",
        "docs/voxel-sandbox/03-roadmap.md",
        "log/report-data.js",
        "log/pending-cycle.js"
      ],
      acceptedWeight: 0,
      progressAfter: { accepted: 59, total: 100 },
      checks: [
        {
          name: "tests/probe_mining.gd",
          result: "passed",
          exit: 0,
          evidence: "67 PASS (62 старых + 5 новых), ALL CHECKS PASS; BAR slot=48 width=20 при доле 0.5 (ожидание 20), width=30 при 0.75 (ожидание 30), рост монотонный"
        },
        {
          name: "tests/probe_mining_flow.gd (windowed)",
          result: "passed",
          exit: 0,
          evidence: "27 PASS / 1 намеренный SKIP, FLOAT_BLOCK=0, ALL CHECKS PASS"
        },
        {
          name: "tests/probe_mining_flow.gd с KAKA_PROBE_FLOW_BLOCK=1 (windowed)",
          result: "failed",
          exit: 1,
          evidence: "негативный прогон, красный по замыслу: FLOAT_BLOCK=1, FAIL: three verified stone cells are available, BLOCKED: only 0 verified cells, 1 CHECK(S) FAILED"
        },
        {
          name: "tests/probe_break.gd",
          result: "passed",
          exit: 0,
          evidence: "5 PASS"
        },
        {
          name: "tests/smoke_held.gd",
          result: "passed",
          exit: 0,
          evidence: "10 PASS"
        },
        {
          name: "tests/smoke_items.gd",
          result: "passed",
          exit: 0,
          evidence: "23 PASS (агент сообщил 20 - неверный подсчёт, тест не менялся)"
        },
        {
          name: "tests/probe_crafting.gd",
          result: "passed",
          exit: 0,
          evidence: "40 PASS; pre-existing утечка ObjectDB/resources в конце, exit 0"
        },
        {
          name: "tests/probe_drops.gd",
          result: "passed",
          exit: 0,
          evidence: "26 PASS"
        },
        {
          name: "tests/probe_mob.gd",
          result: "passed",
          exit: 0,
          evidence: "52 PASS (агент сообщил 49 - неверный подсчёт, тест не менялся)"
        },
        {
          name: "boot --quit-after 120",
          result: "passed",
          exit: 0,
          evidence: "exit 0, 0 SCRIPT ERROR / ERROR"
        }
      ],
      review: {
        verdict: "accepted-with-minors (независимый reviewer по дельте)",
        findings: [
          "closed B-27: reviewer статически подтвердил, что все три пути _finish() в probe_mining_flow предваряются записанной ошибкой; BLOCKED и ветка отсутствующих узлов больше не выходят 0",
          "closed B-28: ассерт геометрии не пустой - slot_w берётся у родителя полоски (Panel слота, минимум 48 px), ожидание совпадает с anchor_right/offset_right в hud.gd, полная ширина 40 дала бы провал, допуск 1 px на 40 px",
          "nit: FLOAT_BLOCK= печатается после guard узлов, поэтому при срабатывании guard строки нет; ключ читается только в одном файле, подделать успех не может",
          "nit: в probe_mining две близкие проверки полного инструмента - старая 'shows no wear bar' и новая 'draws no wear bar'",
          "deviation: бриф предлагал damage_tool(8, 15) от 30 для доли 0.75, но доля считается как остаток/максимум, поэтому агент взял свежую кирку и 15 использований (45/60); решение верное, бриф был неверен",
          "reporting: агент занизил счётчики smoke_items (20 вместо 23) и probe_mob (49 вместо 52); мои прогоны дали 23 и 52"
        ]
      },
      remarks: [
        { kind: "deviation", text: "Бриф P3-06f содержал неверный рецепт доли 0.75 (damage_tool 30 -> 15 даёт 0.25, а не 0.75); агент исправил по смыслу формулы и не тронул src." },
        { kind: "risk", text: "Число SKIP в probe_mining_flow зависит от тайминга стриминга: 1-2 строки за прогон, PASS стабильно 27." },
        { kind: "idea", text: "Проверки геометрии полоски опираются на минимальную ширину слота 48 px; при смене верстки HBox ожидание надо пересчитать от bar.get_parent().size.x, что проба и делает." },
        { kind: "bug", text: "Агент занижает счётчики PASS в отчёте (20 вместо 23, 49 вместо 52). Верить только прогонам оркестратора; счётчики в брифе сверять с tests/ перед выдачей." }
      ],
      next: "P3-07: сохранение и загрузка мира, игрока, инвентаря и прочности инструментов."
    }
  ]
};
