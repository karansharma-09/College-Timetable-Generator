import { DoorOpen, GraduationCap } from 'lucide-react'
import OverrideBadge from './OverrideBadge'

const isCancelled = (slot) => slot.override?.type === 'cancelled'

/**
 * One batch row within a subject group — teacher + room, with TBA fallbacks.
 * Shared by the parallel-classes card and the expanded week-grid cells.
 *
 * `showMessage` surfaces the override message as a footnote (used where space
 * allows, e.g. expanded cells) instead of just the badge.
 */
export default function BatchRow({ slot, showMessage = false }) {
  const cancelled = isCancelled(slot)
  const faculty = slot.faculty?.name
  const room = slot.room
  const override = slot.override

  return (
    <li>
      <div
        className={`rounded-lg border px-3 py-2 ${
          cancelled ? 'border-red-200 bg-red-50/50' : 'border-slate-100 bg-slate-50'
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <span
            className={`text-xs font-semibold ${
              cancelled ? 'text-slate-400 line-through' : 'text-slate-700'
            }`}
          >
            {slot.batch ?? 'Batch'}
          </span>
          {override && <OverrideBadge type={override.type} />}
        </div>
        <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-0.5 text-[11px] text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <GraduationCap className="size-3.5 text-slate-400" aria-hidden />
            {faculty ?? <span className="italic text-slate-400">TBA</span>}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <DoorOpen className="size-3.5 text-slate-400" aria-hidden />
            {room ?? <span className="italic text-slate-400">Room TBA</span>}
          </span>
        </div>
        {showMessage && override && (
          <p
            className={`mt-1.5 rounded-md px-2 py-1 text-[10px] leading-relaxed ${
              cancelled ? 'bg-red-50 text-red-700' : 'bg-amber-50 text-amber-800'
            }`}
          >
            {override.message}
          </p>
        )}
      </div>
    </li>
  )
}
