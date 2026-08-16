import { CalendarX2 } from 'lucide-react'
import { useTodaySchedule } from '../../hooks/useTimetable'
import { getTodayKey } from '../../utils/date'
import { groupSlotsByPeriod } from '../../utils/slots'
import EmptyState from '../ui/EmptyState'
import ErrorState from '../ui/ErrorState'
import ScheduleCard from './ScheduleCard'
import SlotGroupCard from './SlotGroupCard'

/**
 * "Today's Schedule" — the mobile-first vertical feed.
 * Owns the query lifecycle and renders one of four states:
 *   pending → skeleton placeholders
 *   error   → ErrorState with retry
 *   empty   → EmptyState (weekends / free days)
 *   success → period groups: a single-slot period renders a ScheduleCard, a
 *             period with several simultaneous classes (parallel electives)
 *             renders one SlotGroupCard grouped by subject
 */
export default function TodaySchedule({ batch, day }) {
  const {
    data: slots,
    isPending,
    isError,
    error,
    refetch,
    isPlaceholderData,
  } = useTodaySchedule(batch, day)

  if (isPending) return <ScheduleSkeleton />

  if (isError) {
    return <ErrorState title="Couldn't load your schedule" description={error?.message} onRetry={() => refetch()} />
  }

  if (!slots?.length) {
    return (
      <EmptyState
        icon={CalendarX2}
        title="No classes today"
        description={
          day === 'Sunday'
            ? "It's Sunday — enjoy the break! 🎉"
            : 'Looks like a free day. No scheduled classes.'
        }
      />
    )
  }

  return (
    <section aria-label="Today's schedule">
      <div className="mb-3 flex items-baseline justify-between">
        <h2 className="text-sm font-bold text-slate-900">Today's Schedule</h2>
        <span className="text-[11px] font-medium text-slate-400">
          {slots.length} class{slots.length === 1 ? '' : 'es'}
        </span>
      </div>
      {/* Fade while switching filters — previous data stays visible (React Query keepPreviousData) */}
      <ol className={`space-y-3 transition-opacity duration-200 ${isPlaceholderData ? 'opacity-60' : 'opacity-100'}`}>
        {groupSlotsByPeriod(slots).map((group) =>
          group.length === 1 ? (
            <ScheduleCard key={group[0].id} slot={group[0]} dayIsToday={day === getTodayKey()} />
          ) : (
            <SlotGroupCard
              key={group[0].start_time}
              slots={group}
              dayIsToday={day === getTodayKey()}
            />
          ),
        )}
      </ol>
    </section>
  )
}

/** Loading placeholders that mirror the card layout. */
function ScheduleSkeleton() {
  return (
    <div className="animate-pulse space-y-3" aria-busy="true" aria-label="Loading schedule">
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="flex items-start gap-3">
            <div className="h-10 w-14 rounded-md bg-slate-200" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-2/3 rounded bg-slate-200" />
              <div className="h-3 w-1/2 rounded bg-slate-200" />
              <div className="h-3 w-2/5 rounded bg-slate-200" />
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
