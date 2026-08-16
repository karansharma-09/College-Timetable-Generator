import ErrorBoundary from './components/ErrorBoundary'
import StudentViewer from './components/student/StudentViewer'

/**
 * App shell.
 * The ErrorBoundary is the last line of defence for unexpected render errors —
 * per-screen loading/error/empty states (via React Query) handle the happy path.
 */
export default function App() {
  return (
    <ErrorBoundary>
      <StudentViewer />
    </ErrorBoundary>
  )
}
