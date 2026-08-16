import { describe, expect, it } from 'vitest'
import { subjectAccent } from './accent'

const ACCENTS = [
  'bg-indigo-500',
  'bg-sky-500',
  'bg-emerald-500',
  'bg-amber-500',
  'bg-rose-500',
  'bg-violet-500',
]

describe('subjectAccent', () => {
  it('is deterministic for the same subject', () => {
    expect(subjectAccent({ id: 'sub-101', name: 'C Programming' })).toBe(
      subjectAccent({ id: 'sub-101', name: 'C Programming' }),
    )
    expect(subjectAccent({ name: 'Functional English' })).toBe(
      subjectAccent({ name: 'Functional English' }),
    )
  })

  it('prefers subject.id but falls back to the name when id is missing', () => {
    expect(subjectAccent({ id: 'sub-101', name: 'C Programming' })).toBe(
      subjectAccent({ id: 'sub-101' }),
    )
    // Name-only slots (parallel electives) still resolve deterministically
    expect(subjectAccent({ name: 'Functional English' })).toBe(
      subjectAccent({ name: 'Functional English' }),
    )
    expect(subjectAccent({ name: 'Functional English' })).not.toBe(
      subjectAccent({ name: 'Big Data Analytics' }),
    )
  })

  it('always returns one of the known accent classes', () => {
    for (let i = 0; i < 50; i += 1) {
      expect(ACCENTS).toContain(subjectAccent({ id: `sub-${i}`, name: `Subject ${i}` }))
    }
  })

  it('handles missing subjects gracefully', () => {
    expect(ACCENTS).toContain(subjectAccent(undefined))
    expect(ACCENTS).toContain(subjectAccent({}))
  })
})
