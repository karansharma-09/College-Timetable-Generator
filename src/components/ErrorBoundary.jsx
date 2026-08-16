import { Component } from 'react'
import { AlertTriangle, RefreshCw } from 'lucide-react'

/**
 * Last-line-of-defence error boundary.
 * Catches unexpected render errors anywhere below it and offers a reset
 * instead of a blank white screen. Data-level errors (API failures) are
 * handled per-screen by ErrorState + React Query retry.
 */
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  componentDidCatch(error, info) {
    // Report to your error tracker here (Sentry, LogRocket, …).
    console.error('[ErrorBoundary] Uncaught UI error:', error, info)
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null })
  }

  render() {
    if (!this.state.hasError) return this.props.children

    return (
      <div className="flex min-h-dvh items-center justify-center bg-slate-100 p-6">
        <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
          <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-red-50 text-red-500">
            <AlertTriangle className="size-6" />
          </div>
          <h2 className="mt-3 text-sm font-semibold text-slate-900">Something went wrong</h2>
          <p className="mt-1 text-xs leading-relaxed text-slate-500">
            {this.state.error?.message ?? 'An unexpected error occurred while rendering this screen.'}
          </p>
          <button
            type="button"
            onClick={this.handleReset}
            className="mt-4 inline-flex items-center gap-2 rounded-full bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-500 active:scale-95"
          >
            <RefreshCw className="size-4" /> Try again
          </button>
        </div>
      </div>
    )
  }
}
