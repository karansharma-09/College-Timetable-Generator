import { SECTIONS, YEARS } from '../../constants/batches'

const YEAR_LABELS = { 1: '1st Year', 2: '2nd Year', 3: '3rd Year' }

/**
 * Year + Section filters. Both are required before a batch exists, so they
 * always have a selected value (defaults handled by StudentViewer).
 */
export default function BatchFilters({ year, section, onYearChange, onSectionChange }) {
  return (
    <div className="space-y-3 print:hidden">
      <div>
        <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
          Year
        </p>
        <div className="flex gap-2">
          {YEARS.map((y) => (
            <button
              key={y}
              type="button"
              onClick={() => onYearChange(y)}
              aria-pressed={year === y}
              className={`flex-1 rounded-full px-3 py-2 text-sm font-medium transition active:scale-95 ${
                year === y
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-white text-slate-600 ring-1 ring-inset ring-slate-200 hover:bg-slate-50'
              }`}
            >
              {YEAR_LABELS[y]}
            </button>
          ))}
        </div>
      </div>

      <div>
        <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
          Section
        </p>
        <div className="flex gap-2">
          {SECTIONS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => onSectionChange(s)}
              aria-pressed={section === s}
              className={`flex-1 rounded-full px-3 py-2 text-sm font-medium transition active:scale-95 ${
                section === s
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-white text-slate-600 ring-1 ring-inset ring-slate-200 hover:bg-slate-50'
              }`}
            >
              Section {s}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
