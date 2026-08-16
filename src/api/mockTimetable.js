/**
 * mockTimetable.js — deterministic mock data
 * ------------------------------------------
 * Mirrors the Rust/Axum slot contract so the UI can be built before the API
 * ships. Every slot is derived from a hash of (batch, day, start_time), so the
 * same request always returns the same timetable — stable wireframes across
 * reloads.
 *
 * Override shape (extension to the contract — confirm with the backend):
 *   "override": null | {
 *     "type": "room" | "faculty" | "time" | "cancelled",
 *     "message": "Human-readable note shown to students",
 *     "created_at": "ISO timestamp"
 *   }
 */

import { DAYS, sortSlotsByTime } from '../utils/date'
import { hashString, pickFrom } from '../utils/hash'

/** Simulated network latency (ms) so loading skeletons are visible. */
export const MOCK_DELAY_MS = 650

/** Standard college periods — 13:00 is intentionally absent (lunch break). */
const PERIODS = [
  { start: '09:00', end: '09:50' },
  { start: '10:00', end: '10:50' },
  { start: '11:00', end: '11:50' },
  { start: '12:00', end: '12:50' },
  { start: '14:00', end: '14:50' },
  { start: '15:00', end: '15:50' },
  { start: '16:00', end: '16:50' },
]

const SUBJECTS_BY_YEAR = {
  1: [
    { id: 'sub-101', name: 'C Programming', code: 'BCA-102', is_lab: false },
    { id: 'sub-102', name: 'Mathematics I', code: 'BCA-103', is_lab: false },
    { id: 'sub-103', name: 'Digital Fundamentals', code: 'BCA-104', is_lab: false },
    { id: 'sub-104', name: 'Communication Skills', code: 'BCA-105', is_lab: false },
    { id: 'sub-105', name: 'Computer Fundamentals Lab', code: 'BCA-106', is_lab: true },
  ],
  2: [
    { id: 'sub-201', name: 'Data Structures', code: 'BCA-202', is_lab: false },
    { id: 'sub-202', name: 'Database Management Systems', code: 'BCA-203', is_lab: false },
    { id: 'sub-203', name: 'Operating Systems', code: 'BCA-204', is_lab: false },
    { id: 'sub-204', name: 'Java Programming', code: 'BCA-205', is_lab: false },
    { id: 'sub-205', name: 'DBMS Lab', code: 'BCA-206', is_lab: true },
  ],
  3: [
    { id: 'sub-301', name: 'Web Technologies', code: 'BCA-302', is_lab: false },
    { id: 'sub-302', name: 'Machine Learning', code: 'BCA-303', is_lab: false },
    { id: 'sub-303', name: 'Compiler Design', code: 'BCA-304', is_lab: false },
    { id: 'sub-304', name: 'Mobile App Development', code: 'BCA-305', is_lab: false },
    { id: 'sub-305', name: 'Project Work', code: 'BCA-306', is_lab: true },
  ],
}

const FACULTY = [
  { id: 'fac-01', name: 'Dr. Sharma' },
  { id: 'fac-02', name: 'Prof. Mehta' },
  { id: 'fac-03', name: 'Dr. Iyer' },
  { id: 'fac-04', name: 'Prof. Nair' },
  { id: 'fac-05', name: 'Dr. Kapoor' },
  { id: 'fac-06', name: 'Ms. Rao' },
]

const ROOMS = ['Room 101', 'Room 204', 'Room 302', 'Room 304', 'Lab 1', 'Lab 2', 'Lab 3']

/**
 * Parallel-electives edge case.
 * In some periods standard sections dissolve: students are regrouped by their
 * chosen elective (FE / BDA), each split into 2 batches — so 4 classes run
 * simultaneously. The backend returns one slot PER class for the same
 * start_time; the feed groups them into a single card.
 *
 * Seeded for BCA-1-A · Tuesday 09:00 (reachable via the dev-only Preview day
 * selector). Note these slots intentionally omit subject.id/code to mirror the
 * real backend shape — the UI falls back to subject.name for accents and
 * hides the code line.
 */
const PARALLEL_GROUPS = {
  'BCA-1-A|Tuesday|09:00': [
    {
      id: 'u-1',
      start_time: '09:00',
      end_time: '10:00',
      batch: 'FE (Batch 1)',
      subject: { name: 'Functional English', is_lab: false },
      faculty: { name: 'Prof. Verma' },
      room: 'Room 201',
    },
    {
      id: 'u-2',
      start_time: '09:00',
      end_time: '10:00',
      batch: 'FE (Batch 2)',
      subject: { name: 'Functional English', is_lab: false },
      faculty: { name: 'Dr. Singh' },
      room: 'Room 202',
    },
    {
      id: 'u-3',
      start_time: '09:00',
      end_time: '10:00',
      batch: 'BDA (Batch 1)',
      subject: { name: 'Big Data Analytics', is_lab: false },
      faculty: { name: 'Prof. Gupta' },
      room: 'Room 203',
    },
    {
      id: 'u-4',
      start_time: '09:00',
      end_time: '10:00',
      batch: 'BDA (Batch 2)',
      subject: { name: 'Big Data Analytics', is_lab: false },
      faculty: { name: 'Dr. Mehta' },
      room: 'Room 204',
    },
  ],
}

/**
 * Curated overrides so the yellow/red highlighting is easy to demo.
 * Matched by (batch, day, start_time) and merged onto the generated slot.
 */
const OVERRIDES = [
  {
    batch: 'BCA-1-A',
    day: 'Monday',
    start: '09:00',
    type: 'room',
    message: 'Room changed from 204 to Lab 2 (projector needed for demo)',
  },
  {
    batch: 'BCA-1-A',
    day: 'Monday',
    start: '12:00',
    type: 'cancelled',
    message: 'Class cancelled — faculty on duty at the university event',
  },
  {
    batch: 'BCA-2-A',
    day: 'Tuesday',
    start: '10:00',
    type: 'faculty',
    message: 'Faculty changed from Dr. Iyer to Prof. Nair (substitute)',
  },
  {
    batch: 'BCA-3-B',
    day: 'Wednesday',
    start: '15:00',
    type: 'time',
    message: 'Moved from 15:00 to 16:00 for today only',
  },
]

/** Builds Slot objects for one batch on one day, exactly per the API contract. */
function buildSlots(batch, day) {
  // Sundays have no classes — the empty state is a real, expected case.
  if (day === 'Sunday') return []

  const year = Number(batch.split('-')[1])
  const subjects = SUBJECTS_BY_YEAR[year] ?? SUBJECTS_BY_YEAR[1]
  const overridesByKey = new Map(OVERRIDES.map((o) => [`${o.batch}|${o.day}|${o.start}`, o]))

  const slots = PERIODS.filter((period) => {
    const key = `${batch}|${day}|${period.start}`
    // ~20% of periods are free periods, so the day looks realistic — but a
    // period with a seeded override or parallel group is never free, so those
    // demos are guaranteed to render.
    const isFreePeriod = hashString(key) % 5 === 0
    const hasOverride = overridesByKey.has(key)
    const isParallelGroup = PARALLEL_GROUPS[key] != null
    return !isFreePeriod || hasOverride || isParallelGroup
  }).flatMap((period) => {
    const key = `${batch}|${day}|${period.start}`

    // Parallel electives: expand the seeded group into its N simultaneous
    // slots (same start/end time, one per batch).
    const parallelGroup = PARALLEL_GROUPS[key]
    if (parallelGroup) {
      return parallelGroup.map((slot) => ({ ...slot, day, override: null }))
    }

    const subject = pickFrom(subjects, key)
    const override = overridesByKey.get(key) ?? null
    return [
      {
        id: `${batch}-${day}-${period.start}`,
        day,
        start_time: period.start,
        end_time: period.end,
        batch,
        subject,
        faculty: pickFrom(FACULTY, `${subject.id}|${period.start}`),
        room: pickFrom(ROOMS, `${batch}|${period.start}`),
        override: override
          ? { type: override.type, message: override.message, created_at: '2026-08-16T08:00:00Z' }
          : null,
      },
    ]
  })

  return sortSlotsByTime(slots)
}

/** Dev helper: append ?mockError=1 to the URL to see the error state in action. */
function shouldSimulateError() {
  // `window` is absent in non-browser environments (e.g. Vitest's node env).
  if (typeof window === 'undefined') return false
  return new URLSearchParams(window.location.search).get('mockError') === '1'
}

// Skip the simulated latency under Vitest (import.meta.env.MODE === "test") so
// the suite stays fast — the delay only exists to show loading skeletons in
// the UI during development.
const delay = (ms) =>
  import.meta.env.MODE === 'test'
    ? Promise.resolve()
    : new Promise((resolve) => setTimeout(resolve, ms))

/** Public mock API — same signature the real backend call will have. */
export async function fetchMockTimetable(batch, day) {
  await delay(MOCK_DELAY_MS)
  if (shouldSimulateError()) {
    throw new Error('Network error (simulated) — the backend did not respond in time.')
  }
  return buildSlots(batch, day)
}

// Referenced so DAYS stays part of this module's contract documentation.
export { DAYS }
