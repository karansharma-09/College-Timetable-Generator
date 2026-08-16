import { describe, expect, it } from 'vitest'
import {
  getPeriodRows,
  groupSlotsByPeriod,
  groupSlotsBySubject,
  summarizeCell,
} from './slots'

describe('groupSlotsByPeriod', () => {
  it('groups slots sharing a start_time into one array per period', () => {
    const slots = [
      { id: 'a', start_time: '09:00' },
      { id: 'b', start_time: '10:00' },
      { id: 'c', start_time: '09:00' },
      { id: 'd', start_time: '09:00' },
    ]
    const groups = groupSlotsByPeriod(slots)
    expect(groups.map((g) => g.length)).toEqual([3, 1])
    expect(groups[0].map((s) => s.id)).toEqual(['a', 'c', 'd'])
  })

  it('preserves API order and handles an empty list', () => {
    expect(groupSlotsByPeriod([])).toEqual([])
    const slots = [{ id: 'z', start_time: '14:00' }, { id: 'a', start_time: '09:00' }]
    expect(groupSlotsByPeriod(slots).map((g) => g[0].start_time)).toEqual(['14:00', '09:00'])
  })
})

describe('groupSlotsBySubject', () => {
  it("groups one period's slots by subject name, keeping order", () => {
    const slots = [
      { id: 'u-1', subject: { name: 'Functional English' } },
      { id: 'u-2', subject: { name: 'Functional English' } },
      { id: 'u-3', subject: { name: 'Big Data Analytics' } },
      { id: 'u-4', subject: { name: 'Big Data Analytics' } },
    ]
    const groups = groupSlotsBySubject(slots)
    expect(groups.map((g) => g[0].subject.name)).toEqual([
      'Functional English',
      'Big Data Analytics',
    ])
    expect(groups.map((g) => g.length)).toEqual([2, 2])
  })

  it('groups slots without a subject name under "Unassigned"', () => {
    const slots = [
      { id: 'x', subject: { name: 'Maths' } },
      { id: 'y' },
      { id: 'z', subject: {} },
    ]
    const groups = groupSlotsBySubject(slots)
    expect(groups.map((g) => g[0].subject?.name ?? 'Unassigned')).toEqual(['Maths', 'Unassigned'])
    expect(groups[1].map((s) => s.id)).toEqual(['y', 'z'])
  })
})

describe('summarizeCell', () => {
  it('classifies empty, single and parallel cells', () => {
    expect(summarizeCell([]).kind).toBe('empty')
    expect(summarizeCell(undefined).kind).toBe('empty')
    expect(summarizeCell([{ id: 'a', subject: { name: 'Maths' } }]).kind).toBe('single')

    const cell = summarizeCell([
      { id: 'u-1', subject: { name: 'Functional English' } },
      { id: 'u-2', subject: { name: 'Functional English' } },
      { id: 'u-3', subject: { name: 'Big Data Analytics' } },
    ])
    expect(cell.kind).toBe('parallel')
    // Groups are pre-built for the cell renderer (2 FE + 1 BDA)
    expect(cell.groups.map((g) => g.length)).toEqual([2, 1])
  })
})

describe('getPeriodRows', () => {
  it('returns the sorted union of start_times across days', () => {
    const days = [
      { slots: [{ start_time: '10:00' }, { start_time: '09:00' }] },
      { slots: [{ start_time: '10:00' }, { start_time: '14:00' }] },
      { slots: [] },
      { slots: undefined },
    ]
    expect(getPeriodRows(days)).toEqual(['09:00', '10:00', '14:00'])
  })
})
