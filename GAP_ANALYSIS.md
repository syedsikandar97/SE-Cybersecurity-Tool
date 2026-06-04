# SME Cyber Assessment — Gap Analysis & Refactor Log

## Phase 1 — Requirements Validation Summary

| Area | Status before | Fix applied |
|------|---------------|-------------|
| Multiselect (weakest link) | Partial (UI existed; Q16 software missing flag) | `isMultiSelect` on Retail Q14, Software Q16; engine uses `Math.min` |
| Skip logic | **Broken in expert mode** — shared `internalSkips` skipped Software/Factory Q15–25 when Retail Q13=A | Per-module `internalSkipsByModule` / `skippedIdsByModule` |
| Scoring denominator | Correct (250) | Unchanged; skipped = 0 pts |
| Expert reports | Prefix filter OK; cross-module skips broke scores | Isolated module skips + `buildExpertReport` |
| PDF export | Single visible roadmap only | All sector reports + all hidden roadmaps + logic flowchart |
| PNG/JPG | Roadmap only | Roadmaps + logic flowchart; high scale (2–3×) |
| Percentage display | Showed exact % prominently | Slabs only: 0–10% … 91–100% |
| NIST / Resilience on questions | Shown during survey | Removed from `QuestionCard`; prominent on `ActionableCard` |
| Logic flowchart | Present but duplicated | Shared `AssessmentLogicFlow` component |
| Back navigation | Did not undo skips/scores | `recomputeAssessmentState` on Back |

## Multiselect questions (per questionnaires)

- **Retail Q14** — router/CCTV passwords (multi-select)
- **Software Q16** — cloud IAM accounts (multi-select)
- **General Q6** — single choice (staffing scenario); not multiselect despite doc label

## Skip logic

- **Global flags:** `NO_VENDORS`, `NO_CLOUD`, `SOLE_PROPRIETOR`, `NO_BACKUPS` on `skipIfFlags`
- **Internal skips:** e.g. Retail Q13A → 15,18,19,23,25; Software Q15A → 16,18; Factory Q14A → 15,19,21,24; General Q6A → 7,8
- Skipped questions: 0 points; actionables → Future Plan

## Files modified

- `src/engine/types.ts`, `assessmentEngine.ts`, `scoringUtils.ts`
- `src/store/assessmentStore.ts`
- `src/data/softwareQuestions.ts`
- `src/pages/QuestionnairePage.tsx`, `ResultsPage.tsx`, `FlowchartPage.tsx`
- `src/components/QuestionCard.tsx`, `ActionableCard.tsx`, `ScoreGauge.tsx`, `AssessmentLogicFlow.tsx`
- `src/utils/pdfExport.ts`

## Testing checklist

- [ ] SME Retail: Q2A → vendor Q25 skipped; Q6A → Q7,Q8 skipped; Q12C → Q22 skipped
- [ ] Retail Q13A → Q15,18,19,23,25 skipped; future actionables R3,R6,R7,R11,R13
- [ ] Retail Q14 multiselect: pick A+C → score 0
- [ ] Expert mode: complete Retail with Q13A, then Software — Q15 must **not** be auto-skipped
- [ ] Expert tabs: three independent scores / 250
- [ ] PDF includes all three sectors + three roadmaps + logic flowchart
- [ ] Back button recalculates score after changing an earlier answer
