import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  DAYS,
  formatDayLabel,
  formatTime,
  getTodayKey,
  isTimeInRange,
  nextDateForWeekday,
  sortSlotsByTime,
} from './date'

// Aug 17 2026 is a Monday (verified against JS getDay()).
const MONDAY = new Date('2026-08-17T09:00:00')

describe('DAYS', () => {
  it('is a Monday-first list of 7 weekday keys', () => {
    expect(DAYS).toHaveLength(7)
    expect(DAYS[0]).toBe('Monday')
    expect(DAYS[6]).toBe('Sunday')
  })
})

describe('getTodayKey', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('maps JS getDay() (Sunday=0) to Monday-first keys', () => {
    vi.setSystemTime(MONDAY)
    expect(getTodayKey()).toBe('Monday')

    vi.setSystemTime(new Date('2026-08-23T09:00:00')) // Sunday
    expect(getTodayKey()).toBe('Sunday')

    vi.setSystemTime(new Date('2026-08-19T09:00:00')) // Wednesday
    expect(getTodayKey()).toBe('Wednesday')
  })
})

describe('nextDateForWeekday', () => {
  it('returns today when the weekday matches', () => {
    expect(nextDateForWeekday('Monday', MONDAY)).toEqual(MONDAY)
  })

  it('returns the next occurrence for upcoming weekdays', () => {
    expect(nextDateForWeekday('Tuesday', MONDAY)).toEqual(new Date('2026-08-18T09:00:00'))
    expect(nextDateForWeekday('Sunday', MONDAY)).toEqual(new Date('2026-08-23T09:00:00'))
  })

  it('wraps to next week when the weekday has already passed', () => {
    const wednesday = new Date('2026-08-19T12:00:00')
    expect(nextDateForWeekday('Monday', wednesday)).toEqual(new Date('2026-08-24T12:00:00'))
    expect(nextDateForWeekday('Tuesday', wednesday)).toEqual(new Date('2026-08-25T12:00:00'))
  })
})

describe('formatDayLabel', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(MONDAY)
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('labels today with a "Today ·" prefix', () => {
    expect(formatDayLabel('Monday')).toBe('Today · Mon, 17 Aug')
  })

  it('labels future preview days with just the date', () => {
    expect(formatDayLabel('Wednesday')).toBe('Wed, 19 Aug')
  })
})

describe('formatTime', () => {
  it('converts 24h "HH:MM" to a 12h label', () => {
    expect(formatTime('09:00')).toBe('9:00 AM')
    expect(formatTime('10:50')).toBe('10:50 AM')
    expect(formatTime('12:00')).toBe('12:00 PM')
    expect(formatTime('12:30')).toBe('12:30 PM')
    expect(formatTime('14:05')).toBe('2:05 PM')
    expect(formatTime('23:45')).toBe('11:45 PM')
    expect(formatTime('00:00')).toBe('12:00 AM')
  })
})

describe('sortSlotsByTime', () => {
  it('sorts slots by start_time and does not mutate the input', () => {
    const slots = [
      { id: 'a', start_time: '11:00', end_time: '11:50' },
      { id: 'b', start_time: '09:00', end_time: '09:50' },
      { id: 'c', start_time: '14:00', end_time: '14:50' },
    ]
    expect(sortSlotsByTime(slots).map((s) => s.id)).toEqual(['b', 'a', 'c'])
    expect(slots.map((s) => s.id)).toEqual(['a', 'b', 'c']) // untouched
  })
})

describe('isTimeInRange', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('is true while the current time is inside the range (inclusive)', () => {
    vi.setSystemTime(new Date('2026-08-17T10:30:00'))
    expect(isTimeInRange('09:00', '10:50')).toBe(true)
    expect(isTimeInRange('10:00', '10:30')).toBe(true) // exactly at end
  })

  it('is false before start and after end', () => {
    vi.setSystemTime(new Date('2026-08-17T08:59:00'))
    expect(isTimeInRange('09:00', '10:00')).toBe(false)

    vi.setSystemTime(new Date('2026-08-17T10:51:00'))
    expect(isTimeInRange('09:00', '10:50')).toBe(false)
  })
})
