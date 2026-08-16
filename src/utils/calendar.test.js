import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { buildDayCalendarUrl } from './calendar'

// Aug 17 2026 is a Monday; nextDateForWeekday uses the real clock for "today".
const MONDAY = new Date('2026-08-17T09:00:00')

const SLOTS = [
  {
    start_time: '09:00',
    end_time: '09:50',
    subject: { name: 'C Programming', code: 'BCA-102' },
    faculty: { name: 'Dr. Sharma' },
    room: 'Room 302',
  },
  {
    start_time: '10:00',
    end_time: '10:50',
    subject: { name: 'Mathematics I', code: 'BCA-103' },
    faculty: { name: 'Prof. Mehta' },
    room: 'Lab 1',
  },
]

describe('buildDayCalendarUrl', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(MONDAY)
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('builds a Google Calendar TEMPLATE URL for the day', () => {
    const url = buildDayCalendarUrl({ batch: 'BCA-1-A', dayKey: 'Monday', slots: SLOTS })
    expect(url).toMatch(/^https:\/\/calendar\.google\.com\/calendar\/render\?/)
    expect(url).toContain('action=TEMPLATE')
    expect(url).toContain('text=Classes+%E2%80%94+BCA-1-A+%E2%80%94+Today')
  })

  it('spans from the first start to the last end on today\u2019s date', () => {
    const url = buildDayCalendarUrl({ batch: 'BCA-1-A', dayKey: 'Monday', slots: SLOTS })
    expect(url).toContain('dates=20260817T090000%2F20260817T105000')
  })

  it('uses the next occurrence date for preview days', () => {
    const url = buildDayCalendarUrl({ batch: 'BCA-1-A', dayKey: 'Wednesday', slots: SLOTS })
    expect(url).toContain('dates=20260819T090000%2F20260819T105000')
    expect(url).toContain('text=Classes+%E2%80%94+BCA-1-A+%E2%80%94+Wednesday')
  })

  it('lists every slot in the details and sets a location', () => {
    const url = buildDayCalendarUrl({ batch: 'BCA-1-A', dayKey: 'Monday', slots: SLOTS })
    // URLSearchParams decodes %XX and "+" (unlike decodeURIComponent)
    const params = new URLSearchParams(url.split('?')[1])
    expect(params.get('details')).toContain('C Programming (BCA-102) · Dr. Sharma · Room 302')
    expect(params.get('details')).toContain('Mathematics I (BCA-103) · Prof. Mehta · Lab 1')
    expect(params.get('location')).toBe('College Campus')
  })

  it('returns null when there is nothing to export', () => {
    expect(buildDayCalendarUrl({ batch: 'BCA-1-A', dayKey: 'Monday', slots: [] })).toBeNull()
    expect(buildDayCalendarUrl({ batch: 'BCA-1-A', dayKey: 'Monday', slots: undefined })).toBeNull()
    expect(buildDayCalendarUrl({ batch: 'BCA-1-A', dayKey: 'Monday', slots: null })).toBeNull()
  })

  it('never renders "undefined" for slots missing code / faculty / room', () => {
    // Parallel-elective shape: no subject.code, faculty or room guarantees.
    const sparseSlots = [
      { start_time: '09:00', end_time: '10:00', subject: { name: 'Functional English' } },
      {
        start_time: '09:00',
        end_time: '10:00',
        subject: { name: 'Big Data Analytics' },
        faculty: { name: 'Prof. Gupta' },
        room: 'Room 203',
      },
    ]
    const url = buildDayCalendarUrl({ batch: 'BCA-1-A', dayKey: 'Monday', slots: sparseSlots })
    const params = new URLSearchParams(url.split('?')[1])
    expect(params.get('details')).not.toContain('undefined')
    expect(params.get('details')).toContain('Functional English · TBA · Room TBA')
    expect(params.get('details')).toContain('Big Data Analytics · Prof. Gupta · Room 203')
  })
})
