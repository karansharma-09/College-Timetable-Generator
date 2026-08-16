import { useEffect, useRef, useState } from 'react'
import { CalendarPlus, Download, FileText } from 'lucide-react'
import { buildDayCalendarUrl } from '../../utils/calendar'

/**
 * Export utilities:
 *   - PDF        → triggers window.print() (print stylesheet hides chrome)
 *   - Calendar   → opens a Google Calendar "add event" URL for the day
 */
export default function ExportMenu({ batch, dayKey, slots }) {
  const [open, setOpen] = useState(false)
  const menuRef = useRef(null)

  // Close the menu when tapping outside of it.
  useEffect(() => {
    if (!open) return undefined
    const onPointerDown = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', onPointerDown)
    return () => document.removeEventListener('mousedown', onPointerDown)
  }, [open])

  const handlePdf = () => {
    setOpen(false)
    window.print()
  }

  const handleCalendar = () => {
    setOpen(false)
    const url = buildDayCalendarUrl({ batch, dayKey, slots })
    if (url) window.open(url, '_blank', 'noopener,noreferrer')
  }

  return (
    <div className="relative print:hidden" ref={menuRef}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label="Export schedule"
        className="flex size-9 items-center justify-center rounded-full text-slate-500 transition hover:bg-slate-100 active:scale-95"
      >
        <Download className="size-4" />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-full z-20 mt-2 w-64 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg"
        >
          <button
            type="button"
            role="menuitem"
            onClick={handlePdf}
            className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm text-slate-700 transition hover:bg-slate-50"
          >
            <FileText className="size-4 shrink-0 text-slate-400" aria-hidden />
            <span>
              Export as PDF
              <span className="block text-[11px] text-slate-400">Print-friendly view</span>
            </span>
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={handleCalendar}
            disabled={!slots?.length}
            title={slots?.length ? undefined : 'Nothing to export — no classes this day'}
            className="flex w-full items-center gap-3 border-t border-slate-100 px-4 py-3 text-left text-sm text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
          >
            <CalendarPlus className="size-4 shrink-0 text-slate-400" aria-hidden />
            <span>
              Add to Google Calendar
              <span className="block text-[11px] text-slate-400">All classes as one event</span>
            </span>
          </button>
        </div>
      )}
    </div>
  )
}
