# Project Plan

> Use for greenfield projects or multi-milestone work. For a bounded change, use the task brief instead. Keep this plan concise and update it when evidence changes scope.

## 1. Outcome and users

- **Project/product goal:**
- **Target users / player fantasy:**
- **Problem or experience to deliver:**
- **Success evidence:**
- **Target platforms/runtime/engine versions:**

## 2. Scope

- **First useful release / playable slice:**
- **In scope:**
- **Explicit non-goals:**
- **Constraints:** performance, accessibility, compatibility, privacy, budget, assets/licenses, save/network behavior
- **Assumptions to validate:**

## 3. Design and project map

- **Architecture overview/source-of-truth docs:**
- **Key interfaces/data contracts:**
- **Engine/framework/toolchain versions:**
- **Build, test, run, export commands:**
- **Asset/content pipeline:**
- **Important decisions (link to `DECISIONS.md`):**

## 4. Risks and unknowns

| Risk/unknown | Impact | Evidence or spike needed | Owner | Status |
|---|---|---|---|---|
| | low / medium / high | | | open / validated / accepted |

Time-box spikes. State what result will resolve the uncertainty; do not turn a spike into open-ended implementation.

## 5. Milestones and acceptance

| ID | Deliverable / exit criteria | Dependencies | Owner | Weight | Verification | Status |
|---|---|---|---|---:|---|---|
| M0 | Bootable baseline / existing-project baseline documented | — | | | | |
| M1 | Small end-to-end vertical slice | M0 | | | | |
| M2 | Core scope complete | M1 | | | | |
| M3 | Stabilization and release candidate | M2 | | | | |

For games, prefer an early playable loop. For software, prefer an end-to-end user workflow through the important boundaries. Expand the table into task IDs only when a milestone is ready to execute.

## 6. Verification and release gates

- **Automated checks:**
- **Manual/runtime scenarios:**
- **Visual/accessibility checks:**
- **Compatibility/platform matrix:**
- **Data migration/save compatibility:**
- **Release artifact and clean-environment check:**
- **Known limitations / rollback plan:**

## 7. Progress and change log

- **Current milestone:**
- **Progress:** <accepted weighted points>/<in-scope total> = <percent complete>; <percent remaining>
- **Scope changes and reason:**
- **Current checkpoint:** link to `PROJECT_STATE.md`
- **Recent cycle summaries:** link to `WORK_LOG.md`
- **Next decision or action:**
