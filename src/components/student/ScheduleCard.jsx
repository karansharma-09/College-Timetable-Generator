import { DoorOpen, GraduationCap } from 'lucide-react'
import { formatTime, isTimeInRange } from '../../utils/date'
import { subjectAccent } from '../../utils/accent'
import LiveNowBadge from './LiveNowBadge'
import OverrideBadge from './OverrideBadge'

/**
 * One timetable slot in the feed.
 * Handles three visual states:
 *   - normal           → white card, colored accent rail
 *   - live now         → pulsing emerald "Live" badge (only on today)
 *   - overridden       → amber badge + message footnote (yellow)
 *   - cancelled        → red badge, struck-through title, muted (red)
 */
export default function ScheduleCard({ slot, dayIsToday }) {
  const { subject, faculty, room, start_time: start, end_time: end, override } = slot
  const cancelled = override?.type === 'cancelled'
  const live = dayIsToday && !cancelled && isTimeInRange(start, end)
  const accent = subjectAccent(subject)

  return (
    <li>
      <article
        className={`relative overflow-hidden rounded-2xl border bg-white p-4 shadow-sm transition print:shadow-none ${
          cancelled ? 'border-red-200 bg-red-50/40' : 'border-slate-200'
        }`}
      >
        {/* Subject accent rail */}
        <span
          aria-hidden
          className={`absolute inset-y-0 left-0 w-1 ${cancelled ? 'bg-slate-300' : accent}`}
        />

        <div className="flex items-start gap-3">
          {/* Time column */}
          <div className="w-16 shrink-0 pt-0.5 text-right">
            <p
              className={`text-sm font-semibold tabular-nums ${
                cancelled ? 'text-slate-400' : 'text-slate-900'
              }`}
            >
              {formatTime(start)}
            </p>
            <p className="text-[11px] text-slate-400">– {formatTime(end)}</p>
          </div>

          {/* Slot body */}
          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <h3
                  className={`truncate text-sm font-semibold ${
                    cancelled ? 'text-slate-400 line-through' : 'text-slate-900'
                  }`}
                >
                  {subject.name}
                </h3>
                <p className="mt-0.5 text-[11px] text-slate-500">
                  {subject.code}
                  {subject.is_lab ? ' · Lab' : ''}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                {live && <LiveNowBadge />}
                {override && <OverrideBadge type={override.type} />}
              </div>
            </div>

            {/* Teacher + room */}
            <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <GraduationCap className="size-3.5 text-slate-400" aria-hidden />
                {faculty.name}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <DoorOpen className="size-3.5 text-slate-400" aria-hidden />
                {room}
              </span>
            </div>

            {/* Override message footnote */}
            {override && (
              <p
                className={`mt-2 rounded-lg px-2.5 py-1.5 text-[11px] leading-relaxed ${
                  cancelled ? 'bg-red-50 text-red-700' : 'bg-amber-50 text-amber-800'
                }`}
              >
                {override.message}
              </p>
            )}
          </div>
        </div>
      </article>
    </li>
  )
}

