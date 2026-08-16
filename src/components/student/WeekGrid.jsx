import { Fragment, useState } from 'react'
import { AlertTriangle, ChevronDown } from 'lucide-react'
import { useWeekSchedule } from '../../hooks/useTimetable'
import { DAYS, formatTime, getTodayKey } from '../../utils/date'
import { getPeriodRows, summarizeCell } from '../../utils/slots'
import { subjectAccent } from '../../utils/accent'
import ErrorState from '../ui/ErrorState'
import BatchRow from './BatchRow'

/** 60px time rail + 7 scrollable day columns (grid scrolls on phones). */
const GRID_COLS = { gridTemplateColumns: '60px repeat(7, minmax(104px, 1fr))' }

const isCancelled = (slot) => slot.override?.type === 'cancelled'

/** "9:00 AM" → "9 AM"; "10:50 AM" stays — fits the narrow time rail. */
const shortTime = (time) => formatTime(time).replace(':00', '')

/**
 * Compact week-at-a-glance grid: days as columns, periods as rows.
 * Parallel electives collapse into ONE cell — a line per subject group with
 * its batch count (×2), mirroring the SlotGroupCard grouping — instead of a
 * wall of near-identical cells. Clicking any populated cell expands its full
 * batch details inline (single-open accordion). Horizontally scrollable on
 * narrow screens.
 */
export default function WeekGrid({ batch }) {
  const { days, isPending, allError, refetch, isFetching } = useWeekSchedule(batch)
  const [expanded, setExpanded] = useState(null)

  if (isPending) return <WeekGridSkeleton />

  if (allError) {
    return (
      <ErrorState
        title="Couldn't load the week"
        description="The weekly overview needs every day of the week to render."
        onRetry={refetch}
      />
    )
  }

  const byDay = new Map(days.map((d) => [d.day, d]))
  const periodRows = getPeriodRows(days)
  const today = getTodayKey()
  const toggleCell = (key) => setExpanded((current) => (current === key ? null : key))

  return (
    <section aria-label="Weekly overview">
      <div className="mb-3 flex items-baseline justify-between">
        <h2 className="text-sm font-bold text-slate-900">Week at a glance</h2>
        <span className="text-[11px] font-medium text-slate-400">
          {periodRows.length} periods · 7 days
        </span>
      </div>

      <div
        className={`overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm transition-opacity duration-200 ${
          isFetching ? 'opacity-70' : 'opacity-100'
        }`}
      >
        <div className="min-w-[820px]">
          <div className="grid gap-px bg-slate-100" style={GRID_COLS}>
            {/* Corner cell */}
            <div className="sticky left-0 z-10 rounded-tl-2xl bg-slate-50" aria-hidden />

            {/* Day headers */}
            {DAYS.map((day) => {
              const dayData = byDay.get(day)
              const isToday = day === today
              return (
                <div
                  key={day}
                  className={`flex items-center justify-between gap-1 px-2 py-2 ${
                    isToday ? 'bg-indigo-50' : 'bg-slate-50'
                  }`}
                >
                  <p
                    className={`text-[11px] font-bold ${
                      isToday ? 'text-indigo-700' : 'text-slate-600'
                    }`}
                  >
                    {day.slice(0, 3)}
                    {isToday && (
                      <span className="ml-1 text-[9px] font-semibold uppercase text-indigo-400">
                        today
                      </span>
                    )}
                  </p>
                  {dayData?.isError && (
                    <button
                      type="button"
                      onClick={() => dayData.refetch()}
                      title={`Retry ${day}`}
                      aria-label={`Retry loading ${day}`}
                      className="rounded-full p-0.5 text-amber-500 transition hover:bg-amber-100 active:scale-95"
                    >
                      <AlertTriangle className="size-3" />
                    </button>
                  )}
                </div>
              )
            })}

            {/* Period rows */}
            {periodRows.map((time) => (
              <Fragment key={time}>
                <div className="sticky left-0 z-10 flex items-center bg-white px-1.5 text-[10px] font-medium tabular-nums text-slate-400">
                  {shortTime(time)}
                </div>
                {DAYS.map((day) => {
                  const dayData = byDay.get(day)
                  const slots = dayData?.slots?.filter((s) => s.start_time === time) ?? []
                  return (
                    <PeriodCell
                      key={day}
                      day={day}
                      time={time}
                      cell={summarizeCell(slots)}
                      loading={dayData?.isPending}
                      expanded={expanded}
                      onToggle={toggleCell}
                    />
                  )
                })}
              </Fragment>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

/**
 * One (day, period) cell: empty, single class, or collapsed parallel group.
 * Populated cells are buttons — tapping expands the full batch details inline
 * (accordion: one cell open at a time, tap again to close).
 */
function PeriodCell({ day, time, cell, loading, expanded, onToggle }) {
  if (loading) {
    return (
      <div className="animate-pulse bg-white p-1">
        <div className="h-9 rounded-md bg-slate-100" />
      </div>
    )
  }

  if (cell.kind === 'empty') {
    return <div className="bg-white" aria-hidden />
  }

  const cellKey = `${day}|${time}`
  const isOpen = expanded === cellKey
  const panelId = `week-cell-${day}-${time.replace(':', '')}`

  return (
    <div className="bg-white">
      <button
        type="button"
        onClick={() => onToggle(cellKey)}
        aria-expanded={isOpen}
        aria-controls={panelId}
        title={cellTitle(time, cell.slots)}
        className="relative block w-full text-left"
      >
        {cell.kind === 'single' ? (
          <SingleSummary cell={cell} />
        ) : (
          <ParallelSummary cell={cell} />
        )}
        <ChevronDown
          aria-hidden
          className={`absolute right-1 top-1.5 size-3 text-slate-400 transition-transform duration-200 ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      {isOpen && (
        <div
          id={panelId}
          role="region"
          aria-label={`Details for ${formatTime(time)}`}
          className="border-t border-slate-100"
        >
          {cell.kind === 'single' ? (
            <SingleDetails cell={cell} />
          ) : (
            <ParallelDetails cell={cell} />
          )}
        </div>
      )}
    </div>
  )
}

/** Collapsed single-class cell: accent rail + subject name. */
function SingleSummary({ cell }) {
  const slot = cell.slots[0]
  const cancelled = isCancelled(slot)
  return (
    <div
      className={`relative m-px flex min-h-10 items-center overflow-hidden rounded-lg border px-1.5 py-1 pr-4 ${
        cancelled ? 'border-red-200 bg-red-50' : 'border-slate-100 bg-white'
      }`}
    >
      <span
        aria-hidden
        className={`absolute inset-y-0 left-0 w-0.5 ${
          cancelled ? 'bg-slate-300' : subjectAccent(slot.subject)
        }`}
      />
      <p
        className={`min-w-0 flex-1 truncate pl-1.5 text-[10px] font-semibold leading-tight ${
          cancelled ? 'text-slate-400 line-through' : 'text-slate-700'
        }`}
      >
        {slot.subject?.name ?? 'Unassigned'}
      </p>
    </div>
  )
}

/** Collapsed parallel cell: one line per subject group with its batch count. */
function ParallelSummary({ cell }) {
  return (
    <div className="m-px space-y-1 rounded-lg border border-indigo-100 bg-indigo-50/70 px-1.5 py-1 pr-4">
      {cell.groups.map((group) => {
        const subject = group[0].subject
        const cancelled = group.some(isCancelled)
        return (
          <div key={subject?.name ?? 'unassigned'} className="flex min-w-0 items-center gap-1">
            <span
              aria-hidden
              className={`size-1.5 shrink-0 rounded-full ${subjectAccent(subject)}`}
            />
            <span
              className={`min-w-0 flex-1 truncate text-[10px] font-medium leading-tight ${
                cancelled ? 'text-slate-400 line-through' : 'text-slate-700'
              }`}
            >
              {subject?.name ?? 'Unassigned'}
            </span>
            <span className="shrink-0 text-[9px] font-semibold text-indigo-400">
              ×{group.length}
            </span>
          </div>
        )
      })}
    </div>
  )
}

/** Expanded single class: subject name + full batch row (with override note). */
function SingleDetails({ cell }) {
  const slot = cell.slots[0]
  return (
    <div className="space-y-2 p-2">
      <p className="text-[11px] font-semibold text-slate-700">
        {slot.subject?.name ?? 'Unassigned'}
      </p>
      <ul className="space-y-1.5">
        <BatchRow slot={slot} showMessage />
      </ul>
    </div>
  )
}

/** Expanded parallel cell: every batch of every subject, fully detailed. */
function ParallelDetails({ cell }) {
  return (
    <div className="space-y-2.5 p-2">
      {cell.groups.map((group) => (
        <div key={group[0].subject?.name ?? 'unassigned'}>
          <p className="mb-1 text-[11px] font-semibold text-slate-700">
            {group[0].subject?.name ?? 'Unassigned'}
          </p>
          <ul className="space-y-1.5">
            {group.map((slot) => (
              <BatchRow
                key={slot.id ?? `${slot.start_time}-${slot.batch}`}
                slot={slot}
                showMessage
              />
            ))}
          </ul>
        </div>
      ))}
    </div>
  )
}

/** Full batch details for a cell's hover tooltip (never shows "undefined"). */
function cellTitle(time, slots) {
  const lines = slots.map((slot) => {
    const faculty = slot.faculty?.name ?? 'TBA'
    const room = slot.room ?? 'Room TBA'
    const flag = isCancelled(slot) ? ' · cancelled' : ''
    return `${slot.batch ?? 'Class'}: ${slot.subject?.name ?? 'Unassigned'} — ${faculty} · ${room}${flag}`
  })
  return `${formatTime(time)} — ${lines.join('\n')}`
}

/** Loading placeholders that mirror the grid's proportions. */
function WeekGridSkeleton() {
  return (
    <div
      className="animate-pulse overflow-hidden rounded-2xl border border-slate-200 bg-white"
      aria-busy="true"
      aria-label="Loading weekly overview"
    >
      <div className="grid gap-px bg-slate-100" style={GRID_COLS}>
        {Array.from({ length: 8 * 8 }).map((_, i) => (
          <div key={i} className={`bg-white ${i < 8 ? 'h-9' : 'h-11'}`} />
        ))}
      </div>
    </div>
  )
}
