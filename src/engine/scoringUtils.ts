/** Marks per applicable question in posture calculation */
export const MARKS_PER_QUESTION = 10;

/** Percentage display slab per thesis spec */
export function getPercentageSlab(pct: number): string {
  if (pct <= 0) return '0–10%';
  if (pct <= 10) return '0–10%';
  if (pct <= 20) return '11–20%';
  if (pct <= 30) return '21–30%';
  if (pct <= 40) return '31–40%';
  if (pct <= 50) return '41–50%';
  if (pct <= 60) return '51–60%';
  if (pct <= 70) return '61–70%';
  if (pct <= 80) return '71–80%';
  if (pct <= 90) return '81–90%';
  return '91–100%';
}
