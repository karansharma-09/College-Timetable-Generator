import { hashString } from './hash'

/** Subject accent rail — chosen deterministically from the subject id. */
const ACCENTS = [
  'bg-indigo-500',
  'bg-sky-500',
  'bg-emerald-500',
  'bg-amber-500',
  'bg-rose-500',
  'bg-violet-500',
]

/**
 * Deterministic accent class for a subject.
 * Prefers `subject.id` when present (stable across renames) and falls back to
 * `subject.name`, so slots without an id — e.g. the parallel-electives shape
 * from the backend — still get a stable, distinct color.
 */
export function subjectAccent(subject) {
  const seed = subject?.id ?? subject?.name ?? 'unassigned'
  return ACCENTS[hashString(String(seed)) % ACCENTS.length]
}
