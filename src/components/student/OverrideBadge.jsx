import { AlertTriangle, XCircle } from 'lucide-react'
import Badge from '../ui/Badge'

/**
 * Override semantics:
 *   yellow (amber) → minor change: room / faculty / time
 *   red            → critical change: class cancelled
 */
const OVERRIDE_META = {
  room: { label: 'Room change', icon: AlertTriangle },
  faculty: { label: 'Faculty swap', icon: AlertTriangle },
  time: { label: 'Time change', icon: AlertTriangle },
  cancelled: { label: 'Cancelled', icon: XCircle },
}

export default function OverrideBadge({ type }) {
  const meta = OVERRIDE_META[type] ?? { label: 'Updated', icon: AlertTriangle }
  const Icon = meta.icon
  const tone = type === 'cancelled' ? 'red' : 'amber'

  return (
    <Badge tone={tone} icon={<Icon className="size-3" aria-hidden />}>
      {meta.label}
    </Badge>
  )
}
