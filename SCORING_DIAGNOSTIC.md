# Scoring Diagnostic — Root Cause: 260 vs 250

## Question inventory (single SE path: General + one sector)

| Module | Question IDs | Count | Max if all applicable (×10) |
|--------|----------------|-------|-------------------------------|
| GENERAL | Q1–Q12 | 12 | 120 |
| Sector | Q13–Q25 | 13 | 130 |
| **Total** | | **25** | **250** |

## Root cause of “260 maximum”

| Issue | Expected | Actual (before Phase 2) | Impact |
|-------|----------|-------------------------|--------|
| **Q6 Option A points** | 10 (sole proprietor, secure) | **0** | Perfect assessment earned 24×10 + 0 = 240 on paper, but if Q6 was later counted as 10 while UI still divided by **250**, display could show inconsistent totals. Any path that **added 10** without removing Q6 from denominator inflated **earned** to **260** while max stayed **250**. |
| **Fixed denominator 250** | N/A (removed) | Always `/250` | Skipped/capability questions still counted **+10** toward max marks → posture understated. |
| **Q2 options A & B both 10 pts** | Single-select only | N/A | Not a multiselect bug; weakest-link N/A. |

**Primary numeric bug:** `Q6-A` awarded **0** points while the questionnaire defines sole proprietor as a valid secure posture (**10** points). That broke the 25×10=250 matrix and produced off-by-10 totals when combined with fixed-250 reporting.

## Phase 2 posture model

```
Applicable question → maxMarks += 10
Capability skip / auto-skip → maxMarks += 0, earned += 0
Percentage = earnedMarks / maxMarks × 100
```

Example: 25 total, 5 excluded → maxMarks = 200, earned 140 → **70%**.

## Multiselect verification

| Question | Module | Rule |
|----------|--------|------|
| Q14 | RETAIL | `Math.min` of selected option points |
| Q16 | SOFTWARE | `Math.min` of selected option points |

## Capability skip triggers (0 earned, 0 max)

| Question | Option | Future controls |
|----------|--------|-----------------|
| Q4 | A | G4 |
| Q13 | A (Retail) | R1, R3, R6, R7, R11, R13 |
| Q15 | A (Software) | S3, S4, S6 |
| Q14 | A (Factory) | F2, F3, F7, F9, F12 |
| Q25 | A (Factory) | F13 (+ note when IoT introduced) |
