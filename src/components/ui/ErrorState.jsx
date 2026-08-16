import { RefreshCw, WifiOff } from 'lucide-react'

/**
 * Error state for failed queries, with a one-tap retry.
 * `description` surfaces the underlying error message (Axios / mock error).
 */
export default function ErrorState({ title, description, onRetry }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
      <div className="flex size-12 items-center justify-center rounded-full bg-red-50 text-red-500">
        <WifiOff className="size-6" />
      </div>
      <div>
        <h3 className="text-sm font-semibold text-slate-700">{title}</h3>
        {description && <p className="mt-1 text-xs leading-relaxed text-slate-500">{description}</p>}
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-2 rounded-full bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-500 active:scale-95"
        >
          <RefreshCw className="size-4" /> Retry
        </button>
      )}
    </div>
  )
}
