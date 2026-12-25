import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { axiosInstance } from '@/api';
import type { Account, Credentials } from '../types';

const path = '/admin/accounts';
const queryKey = ['dashboard-accounts'];

export const useAccounts = () =>
  useQuery({
    queryKey,
    queryFn: async ({ signal }) => {
      const { data } = await axiosInstance.get<{ accounts: Account[] }>(path, { signal });
      return data.accounts;
    },
  });

export const useSaveAccount = () => {
  const client = useQueryClient();
  return useMutation({
    gcTime: 0,
    mutationFn: async ({ id, login, modules, enabled }: Omit<Account, 'id'> & { id?: string }) => {
      if (id) {
        await axiosInstance.patch(`${path}/${id}`, { modules, enabled });
        return null;
      }
      const { data } = await axiosInstance.post<Credentials>(path, { login, modules });
      return data;
    },
    onSuccess: () => {
      void client.invalidateQueries({ queryKey });
    },
  });
};

export const useResetPassword = () =>
  useMutation({
    gcTime: 0,
    mutationFn: async (id: string) => {
      const { data } = await axiosInstance.post<Credentials>(`${path}/${id}/reset-password`);
      return data;
    },
  });
