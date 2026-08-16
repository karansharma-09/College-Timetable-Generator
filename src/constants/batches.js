/**
 * Batch catalogue
 * ----------------
 * The backend exposes batches as strings like "BCA-1-A" (course-year-section).
 * The Student Viewer filters derive from these lists so the UI and the mock
 * API can never drift out of sync.
 */
export const YEARS = [1, 2, 3]
export const SECTIONS = ['A', 'B']

/** "BCA-1-A", "BCA-1-B", "BCA-2-A", … */
export const BATCHES = YEARS.flatMap((year) =>
  SECTIONS.map((section) => `BCA-${year}-${section}`),
)

const ORDINALS = ['1st', '2nd', '3rd', '4th']

/** "BCA-1-A" → "BCA · 1st Year · Section A" */
export function batchLabel(batch) {
  const [, year, section] = batch.split('-')
  return `BCA · ${ORDINALS[Number(year) - 1] ?? `${year}th`} Year · Section ${section}`
}
