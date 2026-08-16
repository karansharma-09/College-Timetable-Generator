import { useState } from 'react'
import { CalendarDays, CalendarRange } from 'lucide-react'
import { SECTIONS, YEARS, batchLabel } from '../../constants/batches'
import { useTodaySchedule } from '../../hooks/useTimetable'
import { formatDayLabel, getTodayKey } from '../../utils/date'
import BatchFilters from './BatchFilters'
import DayPicker from './DayPicker'
import ScheduleHeader from './ScheduleHeader'
import TodaySchedule from './TodaySchedule'
import WeekGrid from './WeekGrid'

const VIEWS = [
  { id: 'day', label: 'Day', icon: CalendarDays },
  { id: 'week', label: 'Week', icon: CalendarRange },
]

/**
 * Student Viewer page (mobile-first).
 * Owns filter state (year + section + dev day preview) and view state
 * (Day feed vs Week-at-a-glance grid), and composes the header, filters and
 * active view. The header reads the same day query via useTodaySchedule —
 * React Query dedupes both consumers into a single request and shares the
 * cached result (the week view reuses those exact query keys).
 */
export default function StudentViewer() {
  const [year, setYear] = useState(YEARS[0])
  const [section, setSection] = useState(SECTIONS[0])
  const [previewDay, setPreviewDay] = useState('today') // dev-only, see DayPicker
  const [view, setView] = useState('day')

  const batch = `BCA-${year}-${section}`
  const day = previewDay === 'today' ? getTodayKey() : previewDay

  const { data: slots, isFetching, refetch } = useTodaySchedule(batch, day)
  const overrideCount = slots?.filter((s) => s.override != null).length ?? 0

  return (
    <div className="min-h-dvh bg-slate-100">
      {/* Phone-width column on desktop; full-width on mobile (mobile-first) */}
      <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col shadow-2xl shadow-slate-200">
        <ScheduleHeader
          batch={batchLabel(batch)}
          dateLabel={formatDayLabel(day)}
          overrideCount={overrideCount}
          isFetching={isFetching}
          onRefresh={() => refetch()}
          dayKey={day}
          slots={slots}
        />

        <main className="flex-1 space-y-4 px-4 pb-10 pt-4">
          <BatchFilters
            year={year}
            section={section}
            onYearChange={setYear}
            onSectionChange={setSection}
          />

          {/* Day / Week toggle */}
          <div
            role="group"
            aria-label="View"
            className="flex rounded-full bg-white p-1 ring-1 ring-inset ring-slate-200"
          >
            {VIEWS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setView(id)}
                aria-pressed={view === id}
                className={`flex flex-1 items-center justify-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium transition active:scale-95 ${
                  view === id
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Icon className="size-4" aria-hidden />
                {label}
              </button>
            ))}
          </div>

          {view === 'day' ? (
            <>
              <DayPicker value={previewDay} onChange={setPreviewDay} />
              <TodaySchedule batch={batch} day={day} />
            </>
          ) : (
            <WeekGrid batch={batch} />
          )}
        </main>

        <footer className="border-t border-slate-200 bg-white/70 px-4 py-3 text-center text-[11px] text-slate-400 print:hidden">
          Wireframe v0.1 · Mock API · data cached & auto-refreshed with React Query
        </footer>
      </div>
    </div>
  )
}
