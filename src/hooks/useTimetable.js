import { keepPreviousData, useQueries, useQuery } from '@tanstack/react-query'
import { timetableApi } from '../api/timetableApi'
import { DAYS } from '../utils/date'

/**
 * React Query hook for a batch's schedule on a given day.
 *
 * - keepPreviousData: while switching filters, the previous list stays visible
 *   (with a subtle fade) instead of flashing back to skeletons.
 * - queryKey includes batch + day, so every combination is cached separately
 *   and flipping back between filters is instant.
 */
export function useTodaySchedule(batch, day) {
  return useQuery({
    queryKey: ['timetable', 'slots', batch, day],
    queryFn: () => timetableApi.getTimetable(batch, day),
    placeholderData: keepPreviousData,
    enabled: Boolean(batch && day),
    staleTime: 5 * 60 * 1000, // 5 min — timetables rarely change mid-day
  })
}

/**
 * Week view: one query per weekday, sharing the exact same queryKey as
 * useTodaySchedule — so switching between the Day and Week views never
 * refetches, and data loaded in one view is instantly available in the other.
 */
export function useWeekSchedule(batch) {
  const results = useQueries({
    queries: DAYS.map((day) => ({
      queryKey: ['timetable', 'slots', batch, day],
      queryFn: () => timetableApi.getTimetable(batch, day),
      placeholderData: keepPreviousData,
      enabled: Boolean(batch),
      staleTime: 5 * 60 * 1000,
    })),
  })

  const days = results.map((result, i) => ({
    day: DAYS[i],
    slots: result.data ?? [],
    isPending: result.isPending,
    isError: result.isError,
    refetch: result.refetch,
  }))

  return {
    days,
    isPending: results.every((r) => r.isPending),
    isFetching: results.some((r) => r.isFetching),
    allError: results.every((r) => r.isError),
    refetch: () => results.forEach((r) => r.refetch()),
  }
}
