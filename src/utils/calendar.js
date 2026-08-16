import { getTodayKey, nextDateForWeekday } from './date'

const pad = (n) => String(n).padStart(2, '0')

/** Date + "HH:MM" → "YYYYMMDDTHHMMSS" (Google Calendar's required format). */
function toGCalDateTime(date, time) {
  const [h, m] = time.split(':')
  return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}T${h}${m}00`
}

/**
 * Builds a Google Calendar "Add to calendar" URL for a whole day's classes as
 * a single event (details list every slot). Returns null when there is
 * nothing to export.
 */
export function buildDayCalendarUrl({ batch, dayKey, slots }) {
  if (!slots?.length) return null

  const date = nextDateForWeekday(dayKey)
  const start = toGCalDateTime(date, slots[0].start_time)
  const end = toGCalDateTime(date, slots[slots.length - 1].end_time)
  // Defensive against partial slots (e.g. parallel electives that ship without
  // subject.code): never render "undefined" into the exported details.
  const details = slots
    .map((s) => {
      const subjectName = s.subject?.name ?? 'Class'
      const subjectCode = s.subject?.code ? ` (${s.subject.code})` : ''
      const faculty = s.faculty?.name ?? 'TBA'
      const room = s.room ?? 'Room TBA'
      return `${s.start_time}–${s.end_time}  ${subjectName}${subjectCode} · ${faculty} · ${room}`
    })
    .join('\n')

  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: `Classes — ${batch} — ${dayKey === getTodayKey() ? 'Today' : dayKey}`,
    dates: `${start}/${end}`,
    details,
    location: 'College Campus',
  })

  return `https://calendar.google.com/calendar/render?${params.toString()}`
}
