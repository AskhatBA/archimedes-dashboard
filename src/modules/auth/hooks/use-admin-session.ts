import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { axiosInstance } from '@/api';
import { firstPage, useAuthStore } from '@/shared/lib';
import type { AdminMeResponse } from '../types';

export const ADMIN_SESSION_QUERY_KEY = ['auth', 'admin-me'] as const;

/** Verifies the stored token and reads the current module permissions from the backend. */
export const useAdminSession = () => {
  const token = useAuthStore((s) => s.token);
  const logout = useAuthStore((s) => s.logout);

  const query = useQuery({
    queryKey: ADMIN_SESSION_QUERY_KEY,
    queryFn: async () => {
      const { data } = await axiosInstance.get<AdminMeResponse>('/auth/admin/me');

      return data.user;
    },
    enabled: !!token,
    refetchOnWindowFocus: 'always',
    refetchInterval: (query) => (query.state.data?.role === 'ADMIN' ? false : 60_000),
    // A 401/403 is a verdict, not a hiccup — retrying only delays the redirect.
    retry: false,
  });

  // Drop a token the backend has rejected, otherwise every reload retries it.
  useEffect(() => {
    if (query.isLoadingError) {
      logout();
    }
  }, [query.isLoadingError, logout]);

  return {
    user: query.data ?? null,
    isChecking: !!token && query.isPending,
    isAuthenticated: !!token && !!query.data && !!firstPage(query.data),
  };
};
