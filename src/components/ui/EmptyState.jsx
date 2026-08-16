import { CalendarX2 } from 'lucide-react'

/**
 * Friendly empty state — shown when a query succeeds but returns no slots
 * (e.g. Sundays or free days). Optionally accepts an action (e.g. a CTA).
 */
export default function EmptyState({ icon: Icon = CalendarX2, title, description, action }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
      <div className="flex size-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
        <Icon className="size-6" />
      </div>
      <div>
        <h3 className="text-sm font-semibold text-slate-700">{title}</h3>
        {description && <p className="mt-1 text-sm leading-relaxed text-slate-500">{description}</p>}
      </div>
      {action}
    </div>
  )
}
