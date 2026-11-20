import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { axiosInstance } from "@/api";
import type {
  EventPage,
  Filters,
  Issue,
  Overview,
  Selection,
  MobileAnalyticsData,
} from "../types";

const paramsOf = (filters: Filters) => ({
  hours: filters.hours,
  to: filters.to,
  ...(filters.flow && { flow: filters.flow }),
  ...(filters.userId && { userId: filters.userId }),
});

export const useMonitoring = (filters: Filters, enabled: boolean) =>
  useQuery({
    queryKey: ["monitoring", filters],
    enabled,
    queryFn: async () => {
      const params = paramsOf(filters);
      const [overview, issues] = await Promise.all([
        axiosInstance.get<Overview>("/monitoring/admin/overview", { params }),
        axiosInstance.get<{ items: Issue[] }>("/monitoring/admin/issues", {
          params,
        }),
      ]);
      return { ...overview.data, issues: issues.data.items };
    },
    staleTime: 15_000,
  });

export const useMonitoringEvents = (
  filters: Filters,
  selection: Selection | null,
) =>
  useInfiniteQuery({
    queryKey: ["monitoring-events", filters, selection],
    enabled: !!selection,
    queryFn: async ({ pageParam }) => {
      const { data } = await axiosInstance.get<EventPage>(
        selection?.mobile
          ? "/monitoring/admin/mobile/events"
          : "/monitoring/admin/events",
        {
          params: {
            ...paramsOf(filters),
            ...selection,
            title: undefined,
            mobile: undefined,
            before: pageParam ?? undefined,
          },
        },
      );
      return data;
    },
    initialPageParam: null as string | null,
    getNextPageParam: (page) => page.nextCursor,
  });

export const useMobileAnalytics = (
  filters: Filters,
  platform: string | null,
  appVersion: string | null,
) =>
  useQuery({
    queryKey: ["mobile-analytics", filters, platform, appVersion],
    queryFn: async () => {
      const { data } = await axiosInstance.get<MobileAnalyticsData>(
        "/monitoring/admin/mobile",
        {
          params: {
            ...paramsOf(filters),
            ...(platform && { platform }),
            ...(appVersion && { appVersion }),
          },
        },
      );
      return data;
    },
    staleTime: 15_000,
  });
