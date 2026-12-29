import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { axiosInstance } from '@/api';
import type { OverviewPeriod, OverviewStatsResponse } from '../types';

/**
 * Figures behind the overview. Switching the period keeps the previous one on screen until
 * the new one arrives, and the page refreshes itself: it is often left open as a monitor.
 */
export const useDashboard = (days: OverviewPeriod) =>
  useQuery({
    queryKey: ['dashboard', 'overview', days],
    queryFn: async ({ signal }) => {
      const { data } = await axiosInstance.get<OverviewStatsResponse>('/stats/overview', {
        params: { days },
        signal,
      });

      return data;
    },
    placeholderData: keepPreviousData,
    refetchInterval: 60_000,
  });
