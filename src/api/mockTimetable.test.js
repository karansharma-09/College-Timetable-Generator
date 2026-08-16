import { describe, expect, it } from 'vitest'
import { fetchMockTimetable } from './mockTimetable'

describe('fetchMockTimetable', () => {
  it('returns contract-compliant slot objects for a weekday', async () => {
    const slots = await fetchMockTimetable('BCA-1-A', 'Monday')

    expect(Array.isArray(slots)).toBe(true)
    expect(slots.length).toBeGreaterThan(0)

    for (const slot of slots) {
      expect(slot).toMatchObject({
        id: expect.any(String),
        day: 'Monday',
        start_time: expect.stringMatching(/^\d{2}:\d{2}$/),
        end_time: expect.stringMatching(/^\d{2}:\d{2}$/),
        batch: 'BCA-1-A',
        subject: {
          id: expect.any(String),
          name: expect.any(String),
          code: expect.stringMatching(/^BCA-\d{3}$/),
          is_lab: expect.any(Boolean),
        },
        faculty: { id: expect.any(String), name: expect.any(String) },
        room: expect.any(String),
      })
      // override is either null or the documented override shape
      if (slot.override !== null) {
        expect(slot.override).toMatchObject({
          type: expect.any(String),
          message: expect.any(String),
          created_at: expect.stringMatching(/^\d{4}-\d{2}-\d{2}T/),
        })
      }
    }
  })

  it('is deterministic — same request returns identical data', async () => {
    const first = await fetchMockTimetable('BCA-1-A', 'Monday')
    const second = await fetchMockTimetable('BCA-1-A', 'Monday')
    expect(first).toEqual(second)
  })

  it('returns an empty list for Sundays', async () => {
    expect(await fetchMockTimetable('BCA-1-A', 'Sunday')).toEqual([])
  })

  it('returns slots sorted by start time', async () => {
    const slots = await fetchMockTimetable('BCA-1-A', 'Monday')
    const times = slots.map((s) => s.start_time)
    expect([...times].sort()).toEqual(times)
  })

  it('stays within the period count for a day', async () => {
    const slots = await fetchMockTimetable('BCA-1-A', 'Monday')
    expect(slots.length).toBeLessThanOrEqual(7)
  })

  it('gives different batches different timetables', async () => {
    const year1 = await fetchMockTimetable('BCA-1-A', 'Monday')
    const year2 = await fetchMockTimetable('BCA-2-A', 'Monday')
    expect(year1.map((s) => s.subject.id)).not.toEqual(year2.map((s) => s.subject.id))
  })

  describe('seeded overrides', () => {
    it('applies the room-change override on BCA-1-A Monday 09:00', async () => {
      const slots = await fetchMockTimetable('BCA-1-A', 'Monday')
      const slot = slots.find((s) => s.start_time === '09:00')
      expect(slot?.override?.type).toBe('room')
    })

    it('applies the cancellation override on BCA-1-A Monday 12:00', async () => {
      const slots = await fetchMockTimetable('BCA-1-A', 'Monday')
      const slot = slots.find((s) => s.start_time === '12:00')
      expect(slot?.override?.type).toBe('cancelled')
    })

    it('applies the faculty-swap override on BCA-2-A Tuesday 10:00', async () => {
      const slots = await fetchMockTimetable('BCA-2-A', 'Tuesday')
      const slot = slots.find((s) => s.start_time === '10:00')
      expect(slot?.override?.type).toBe('faculty')
    })

    it('applies the time-change override on BCA-3-B Wednesday 15:00', async () => {
      const slots = await fetchMockTimetable('BCA-3-B', 'Wednesday')
      const slot = slots.find((s) => s.start_time === '15:00')
      expect(slot?.override?.type).toBe('time')
    })

    it('leaves other slots with a null override', async () => {
      const slots = await fetchMockTimetable('BCA-1-A', 'Monday')
      const plain = slots.find((s) => s.start_time === '11:00')
      expect(plain?.override).toBeNull()
    })
  })

  describe('seeded parallel electives', () => {
    it('returns 4 simultaneous classes for BCA-1-A Tuesday 09:00', async () => {
      const slots = await fetchMockTimetable('BCA-1-A', 'Tuesday')
      const atNine = slots.filter((s) => s.start_time === '09:00')

      expect(atNine).toHaveLength(4)
      expect(new Set(atNine.map((s) => s.batch))).toEqual(
        new Set(['FE (Batch 1)', 'FE (Batch 2)', 'BDA (Batch 1)', 'BDA (Batch 2)']),
      )
      // All 4 share the same time window
      expect(new Set(atNine.map((s) => `${s.start_time}|${s.end_time}`))).toEqual(
        new Set(['09:00|10:00']),
      )
    })

    it('parallel slots group into 2 subjects × 2 batches each', async () => {
      const slots = await fetchMockTimetable('BCA-1-A', 'Tuesday')
      const byName = {}
      for (const s of slots.filter((x) => x.start_time === '09:00')) {
        ;(byName[s.subject.name] ??= []).push(s)
      }
      expect(Object.keys(byName).sort()).toEqual(['Big Data Analytics', 'Functional English'])
      expect(Object.values(byName).map((g) => g.length)).toEqual([2, 2])
    })

    it('leaves other batches/days with normal single slots', async () => {
      const slots = await fetchMockTimetable('BCA-1-A', 'Monday')
      // Non-parallel slots keep the full subject shape (id + code)
      expect(slots.every((s) => s.subject.code)).toBe(true)
    })
  })
})
