# Phase 2 Deliverable Summary

## 1. Scoring — 260 bug (root cause)

See `SCORING_DIAGNOSTIC.md`. **Primary cause:** Q6 Option A was **0 points** instead of **10**, breaking the 25×10 matrix and producing **260 earned / 250 max** when Q6 was corrected without changing the denominator model.

**Fix:** Q6-A = 10 pts; **new posture model** — only applicable questions add **+10** to `maxMarks`; capability skips and auto-skips add **+0**.

## 2. Files modified

- `src/engine/types.ts`, `assessmentEngine.ts`, `scoringUtils.ts`
- `src/store/assessmentStore.ts`
- `src/data/generalQuestions.ts`, `retailQuestions.ts`, `softwareQuestions.ts`, `factoryQuestions.ts`
- `src/pages/IntroductionPage.tsx`, `QuestionnairePage.tsx`, `ResultsPage.tsx`, `FlowchartPage.tsx`
- `src/components/*` (ScoreGauge, ActionableCard, QuestionCard, OptionButton, FutureCapabilityGroups, ResponsesSection, PostureFlowchart, RoadmapFlow, ExpertReviewBox, CategoryReviewForm, AssessmentLogicFlow)
- `src/utils/pdfExport.ts`, `flowExport.ts`
- `index.html`, `package.json` (html-to-image dependency)
- `SCORING_DIAGNOSTIC.md`, `PHASE2_DELIVERABLE.md`

## 3. Bugs fixed

- 260/250 scoring mismatch (Q6 + fixed denominator)
- Missing future actionables: R1, S3, F2
- Cross-module skip contamination (Phase 1, retained)
- PDF/export missing connectors (React Flow viewport + `html-to-image` + bounds transform)
- Flat future capabilities list → grouped sections
- Dark results/PDF → light theme
- Expert skipped questions hidden → visible with reason in expert mode

## 4. Scoring changes

- Removed fixed `/250` denominator
- `percentage = earnedMarks / maxMarks × 100`
- Capability skip answers: 0 earned, 0 max
- Multiselect: `Math.min` only

## 5. PDF changes

- Light pages, proper pagination (`checkPage`)
- Cover: SE title + thesis subtitle + NIST line (no generated date)
- Grouped future capabilities, full responses, expert notes
- Roadmap + personalized flowchart pages via SVG/PNG capture

## 6. Flowchart changes

- **Personalized** `PostureFlowchart` from `report.responses` + actionables
- **Roadmap** column layout with spacing (no overlap)
- Reference tool logic chart (light) at `/flowchart`

## 7. Export changes

- Unified export panel: Full PDF, PNG, JPG, Responses PDF
- PNG/JPG use `exportReactFlowDiagram` with node bounds (arrows preserved)

## 8. Expert validation

- All questions visible in expert mode; skipped = read-only + reason
- Per-question Expert Review box
- Category review modal after each module
- Final overall review on results + PDF

## 9. Remaining risks

- Very long personalized flowcharts may need pagination/zoom for large answer sets
- Expert “show all questions” increases navigation count vs SME path
- PDF flowchart image height is fixed ratio — extremely wide graphs may need multi-page split in a future iteration

## 10. Testing checklist

- [ ] Perfect SE run: maxMarks = 250, earned = 250 (with Q6-A = 10)
- [ ] Q4-A: maxMarks excludes Q4 (+0), G4 in future group
- [ ] Q13-A Retail: R1 in future group, POS questions skipped
- [ ] Q15-A Software: S3,S4,S6 in future group
- [ ] Q14-A Factory: F2,F3,F7,F9,F12 in future group
- [ ] Q25-A Factory: F13 + IoT note
- [ ] Retail Q14 multiselect A+C → 0 points
- [ ] Export PDF includes all expert sectors + flow images with arrows
