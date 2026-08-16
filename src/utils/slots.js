/**
 * Pure grouping helpers for the timetable feed.
 *
 * The backend can return SEVERAL slots for the same time period — e.g. the
 * parallel-electives edge case, where standard sections dissolve and 4 classes
 * run at once (FE × 2 batches, BDA × 2 batches). The feed renders such a group
 * as ONE card, grouped by subject, instead of 4 identical-looking rows.
 */

/** Group slots that share a start_time into one "period group" (order preserved). */
export function groupSlotsByPeriod(slots) {
  const byTime = new Map()
  for (const slot of slots) {
    const key = slot.start_time
    if (!byTime.has(key)) byTime.set(key, [])
    byTime.get(key).push(slot)
  }
  return [...byTime.values()]
}

/** Group the slots of one period by subject name (order preserved). */
export function groupSlotsBySubject(slots) {
  const bySubject = new Map()
  for (const slot of slots) {
    const key = slot.subject?.name || 'Unassigned'
    if (!bySubject.has(key)) bySubject.set(key, [])
    bySubject.get(key).push(slot)
  }
  return [...bySubject.values()]
}

/**
 * Classify the slots of one (day, period) cell for the week grid:
 *   - empty    → no classes
 *   - single   → one class (standard slot)
 *   - parallel → several simultaneous classes (electives) — the cell renders
 *                one line per subject group with its batch count
 */
export function summarizeCell(slots) {
  if (!slots?.length) return { kind: 'empty', groups: [] }
  return {
    kind: slots.length === 1 ? 'single' : 'parallel',
    slots,
    groups: groupSlotsBySubject(slots),
  }
}

/** Sorted union of every start_time across the week — the grid's rows. */
export function getPeriodRows(days) {
  const times = new Set()
  for (const { slots } of days) {
    for (const slot of slots ?? []) times.add(slot.start_time)
  }
  return [...times].sort((a, b) => a.localeCompare(b))
}
