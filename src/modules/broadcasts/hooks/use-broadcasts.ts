import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { axiosInstance } from '@/api';
import { BROADCAST_PAGE_SIZE, isActive } from '../constants';
import type {
  Broadcast,
  BroadcastAudience,
  BroadcastListResponse,
  BroadcastText,
} from '../types';

const path = '/broadcasts/admin';
const queryKey = ['broadcasts'];

export const useBroadcasts = (page: number) =>
  useQuery({
    queryKey: [...queryKey, 'list', page],
    queryFn: async ({ signal }) => {
      const { data } = await axiosInstance.get<BroadcastListResponse>(path, {
        signal,
        params: { page, limit: BROADCAST_PAGE_SIZE },
      });
      return data;
    },
    placeholderData: keepPreviousData,
    // Sending goes on in a queue on the server, so the counters are followed until it ends.
    refetchInterval: ({ state }) =>
      state.data?.items.some(({ status }) => isActive(status)) ? 2000 : false,
  });

export const useBroadcastAudience = () =>
  useQuery({
    queryKey: [...queryKey, 'audience'],
    queryFn: async ({ signal }) => {
      const { data } = await axiosInstance.get<{ audience: BroadcastAudience }>(
        `${path}/audience`,
        { signal },
      );
      return data.audience;
    },
  });

export const useSendBroadcast = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (payload: BroadcastText & { id: string }) => {
      const { data } = await axiosInstance.post<{ broadcast: Broadcast }>(path, payload);
      return data.broadcast;
    },
    // On an error too: a request that timed out may still have been accepted.
    onSettled: () => client.invalidateQueries({ queryKey }),
  });
};
