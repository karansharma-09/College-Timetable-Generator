import { apiClient } from './client'
import { fetchMockTimetable } from './mockTimetable'

/**
 * Single seam between the UI and the data source.
 * Flip VITE_USE_MOCK=false once the Rust/Axum backend is ready — every
 * consumer (components/hooks) keeps working unchanged.
 */
const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false'

export const timetableApi = {
  /**
   * Fetch a day's timetable for a batch.
   *
   * Real endpoint (to confirm with backend):
   *   GET /slots?batch=BCA-1-A&day=Monday  →  Slot[]
   * or
   *   GET /timetable/:batch/:day          →  { slots: Slot[] }
   *
   * The mock path bypasses Axios entirely (no network), which keeps the
   * wireframe runnable offline.
   */
  async getTimetable(batch, day) {
    if (USE_MOCK) return fetchMockTimetable(batch, day)
    const { data } = await apiClient.get('/slots', { params: { batch, day } })
    return Array.isArray(data) ? data : data.slots
  },
}
