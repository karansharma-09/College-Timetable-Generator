/** Weekday keys used by the API contract (Monday … Sunday). */
export const DAYS = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
]

/**
 * Today's weekday key.
 * JS getDay() returns Sunday=0 … Saturday=6; we want Monday=0 … Sunday=6.
 */
export function getTodayKey() {
  return DAYS[(new Date().getDay() + 6) % 7]
}

/**
 * The date for a weekday key: today if it matches, otherwise the next
 * occurrence. Used by the header label and Google Calendar export.
 */
export function nextDateForWeekday(dayKey, from = new Date()) {
  const target = DAYS.indexOf(dayKey)
  const today = (from.getDay() + 6) % 7
  let diff = target - today
  if (diff < 0) diff += 7
  const date = new Date(from)
  date.setDate(from.getDate() + diff)
  return date
}

/** "Monday" → "Today · Mon, 17 Aug" (or "Mon, 24 Aug" when previewing). */
export function formatDayLabel(dayKey) {
  const date = nextDateForWeekday(dayKey)
  const human = date.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  })
  return dayKey === getTodayKey() ? `Today · ${human}` : human
}

/** "09:00" → "9:00 AM" (manual parse avoids timezone surprises). */
export function formatTime(time) {
  const [h, m] = time.split(':').map(Number)
  const suffix = h >= 12 ? 'PM' : 'AM'
  const hour12 = h % 12 || 12
  return `${hour12}:${String(m).padStart(2, '0')} ${suffix}`
}

/** Sort slots by start time (HH:MM strings compare lexicographically). */
export function sortSlotsByTime(slots) {
  return [...slots].sort((a, b) => a.start_time.localeCompare(b.start_time))
}

/** Is the current wall-clock time inside [start, end] (both "HH:MM")? */
export function isTimeInRange(start, end) {
  const now = new Date()
  const toMin = (t) => {
    const [h, m] = t.split(':').map(Number)
    return h * 60 + m
  }
  const current = now.getHours() * 60 + now.getMinutes()
  return current >= toMin(start) && current <= toMin(end)
}
