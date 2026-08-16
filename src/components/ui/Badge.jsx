/** Tones map to Tailwind classes (v4 ring-inset replaces ring-offset). */
const TONES = {
  indigo: 'bg-indigo-50 text-indigo-700 ring-indigo-600/20',
  amber: 'bg-amber-50 text-amber-800 ring-amber-600/20',
  red: 'bg-red-50 text-red-700 ring-red-600/20',
  emerald: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  slate: 'bg-slate-100 text-slate-600 ring-slate-500/20',
}

/**
 * Small pill badge. Used for subject codes, overrides and live status.
 * Optional `icon` node renders before the label.
 */
export default function Badge({ tone = 'slate', icon, children }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${TONES[tone] ?? TONES.slate}`}
    >
      {icon}
      {children}
    </span>
  )
}
