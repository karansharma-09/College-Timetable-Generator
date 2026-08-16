import { AlertTriangle, RefreshCw } from 'lucide-react'
import ExportMenu from './ExportMenu'

/**
 * Sticky header: batch + date, refresh button, export menu, and a live
 * "schedule changes" alert banner when any overrides exist for the day.
 */
export default function ScheduleHeader({
  batch,
  dateLabel,
  overrideCount,
  isFetching,
  onRefresh,
  dayKey,
  slots,
}) {
  return (
    <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="flex items-center justify-between gap-3 px-4 pb-2 pt-3">
        <div className="min-w-0">
          <h1 className="truncate text-base font-bold text-slate-900">Student Timetable</h1>
          <p className="truncate text-xs text-slate-500">
            {batch} · {dateLabel}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={onRefresh}
            aria-label="Refresh schedule"
            title="Refresh schedule"
            className="flex size-9 items-center justify-center rounded-full text-slate-500 transition hover:bg-slate-100 active:scale-95 print:hidden"
          >
            <RefreshCw className={`size-4 ${isFetching ? 'animate-spin' : ''}`} />
          </button>
          <ExportMenu batch={batch} dayKey={dayKey} slots={slots} />
        </div>
      </div>

      {/* Live override alert — appears only when the day has changes */}
      {overrideCount > 0 && (
        <button
          type="button"
          className="mx-4 mb-3 flex w-[calc(100%-2rem)] items-center gap-2 rounded-xl bg-amber-50 px-3 py-2 text-left text-xs font-medium text-amber-800 ring-1 ring-inset ring-amber-600/20 print:hidden"
        >
          <AlertTriangle className="size-4 shrink-0" aria-hidden />
          <span>
            {overrideCount} schedule change{overrideCount === 1 ? '' : 's'} today — review your
            classes below
          </span>
        </button>
      )}
    </header>
  )
}
