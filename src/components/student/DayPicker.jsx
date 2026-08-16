import { FlaskConical } from 'lucide-react'
import { DAYS, getTodayKey } from '../../utils/date'

/**
 * DEV-ONLY control (renders nothing in production builds).
 * Lets the team preview any weekday — handy for wireframing the feed, empty
 * state and overrides regardless of which day the demo runs on. Delete this
 * component when the API is live (the real app always shows today).
 */
export default function DayPicker({ value, onChange }) {
  if (!import.meta.env.DEV) return null

  return (
    <label className="flex items-center justify-between gap-3 rounded-xl border border-dashed border-slate-300 bg-white/60 px-3 py-2 text-[11px] text-slate-500">
      <span className="inline-flex items-center gap-1.5">
        <FlaskConical className="size-3.5 shrink-0" />
        <span>
          Preview day <span className="text-slate-400">(dev only)</span>
        </span>
      </span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-700"
      >
        <option value="today">Today ({getTodayKey()})</option>
        {DAYS.map((d) => (
          <option key={d} value={d}>
            {d}
          </option>
        ))}
      </select>
    </label>
  )
}
