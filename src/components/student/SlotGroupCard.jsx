import { Layers } from 'lucide-react'
import { formatTime, isTimeInRange } from '../../utils/date'
import { subjectAccent } from '../../utils/accent'
import { groupSlotsBySubject } from '../../utils/slots'
import Badge from '../ui/Badge'
import BatchRow from './BatchRow'
import LiveNowBadge from './LiveNowBadge'

const isCancelled = (slot) => slot.override?.type === 'cancelled'
const isLive = (slot, dayIsToday) =>
  dayIsToday && !isCancelled(slot) && isTimeInRange(slot.start_time, slot.end_time)

/**
 * One card for a period where SEVERAL classes run simultaneously (parallel
 * electives — e.g. FE + BDA, each split into 2 batches). Slots are grouped by
 * subject.name first, and each subject header is followed by its batch rows
 * (teacher + room), so the split is easy to parse at a glance.
 *
 * Edge cases covered:
 *   - missing subject name → grouped under "Unassigned"
 *   - missing faculty/room → shown as muted "TBA"
 *   - cancelled batch      → red badge + strikethrough on that row only
 *   - live now             → one "Live" pulse in the card header
 */
export default function SlotGroupCard({ slots, dayIsToday }) {
  if (!slots?.length) return null

  const [first] = slots
  const subjectGroups = groupSlotsBySubject(slots)
  const live = slots.some((slot) => isLive(slot, dayIsToday))

  return (
    <li>
      <article
        aria-label={`${slots.length} parallel classes at ${formatTime(first.start_time)}`}
        className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm print:shadow-none"
      >
        {/* Time + parallel badge */}
        <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
          <div className="shrink-0">
            <p className="text-sm font-semibold tabular-nums text-slate-900">
              {formatTime(first.start_time)}
            </p>
            <p className="text-[11px] text-slate-400">– {formatTime(first.end_time)}</p>
          </div>
          <div className="flex items-center gap-2">
            {live && <LiveNowBadge />}
            <Badge tone="indigo" icon={<Layers className="size-3" aria-hidden />}>
              {slots.length} parallel classes
            </Badge>
          </div>
        </div>

        {/* Subject groups → batch rows */}
        <div className="mt-3.5 space-y-4">
          {subjectGroups.map((group) => (
            <SubjectGroup key={group[0].subject?.name ?? 'unassigned'} group={group} />
          ))}
        </div>
      </article>
    </li>
  )
}

/** One subject's header + its batch rows. */
function SubjectGroup({ group }) {
  const subject = group[0].subject
  const accent = subjectAccent(subject)

  return (
    <section aria-label={subject?.name ?? 'Unassigned'}>
      <div className="flex items-center gap-2">
        <span aria-hidden className={`h-3.5 w-1 shrink-0 rounded-full ${accent}`} />
        <h4 className="text-sm font-bold text-slate-900">{subject?.name ?? 'Unassigned'}</h4>
        {subject?.is_lab && (
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
            Lab
          </span>
        )}
        <span className="ml-auto shrink-0 text-[11px] font-medium text-slate-400">
          {group.length} batch{group.length === 1 ? '' : 'es'}
        </span>
      </div>

      <ul className="mt-2 space-y-1.5">
        {group.map((slot) => (
          <BatchRow key={slot.id ?? `${slot.start_time}-${slot.batch}`} slot={slot} />
        ))}
      </ul>
    </section>
  )
}
