import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { axiosInstance } from '@/api';
import type { Queue, Status, Thread } from '../types';
import type { SupportRequest } from './use-support-socket';

const base = '/support/tickets';

export const useQueue = (page: number, status: string, complaints: boolean) =>
  useQuery({
    queryKey: ['support-queue', page, status, complaints],
    queryFn: async ({ signal }) =>
      (
        await axiosInstance.get<Queue>(base, {
          params: { page, status: status || undefined, complaints: complaints || undefined },
          signal,
        })
      ).data,
    refetchOnWindowFocus: true,
    staleTime: 0,
  });

export const useThread = (id: number, request: SupportRequest) =>
  useInfiniteQuery({
    queryKey: ['support-thread', id],
    initialPageParam: null as number | null,
    queryFn: ({ pageParam, signal }) =>
      request(
        { action: 'thread', ticketId: id, before: pageParam },
        async () =>
          (
            await axiosInstance.get<Thread>(`${base}/${id}`, {
              params: { before: pageParam },
              signal,
            })
          ).data,
      ),
    getNextPageParam: (page) => page.nextBefore,
    refetchOnWindowFocus: true,
    staleTime: 0,
  });

type Change = { version: number } & ({ text: string } | { status: Status });

export const useChangeTicket = (id: number, request: SupportRequest) => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (change: Change) =>
      request(
        'text' in change
          ? { action: 'reply', ticketId: id, ...change }
          : { action: 'status', ticketId: id, ...change },
        async () => {
          if ('text' in change) await axiosInstance.post(`${base}/${id}/messages`, change);
          else await axiosInstance.patch(`${base}/${id}/status`, change);
        },
      ),
    onSettled: async () => {
      await Promise.all([
        client.invalidateQueries({ queryKey: ['support-queue'] }),
        client.invalidateQueries({ queryKey: ['support-thread', id] }),
      ]);
    },
  });
};
