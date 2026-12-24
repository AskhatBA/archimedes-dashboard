import { useCallback, useEffect, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { io, type Socket } from 'socket.io-client';
import { axiosInstance } from '@/api';
import { useAuthStore } from '@/shared/lib';
import type { Status } from '../types';

type Command = { ticketId: number } & (
  | { action: 'thread'; before: number | null }
  | { action: 'reply'; version: number; text: string }
  | { action: 'status'; version: number; status: Status }
);

type Response<T> = { ok: true; data: T } | { ok: false; status: number };

export class SupportError extends Error {
  status: number;

  constructor(status: number) {
    super('Support request failed');
    this.status = status;
  }
}

// One connection per inbox, regardless of the selected ticket, filter or page.
export const useSupportSocket = () => {
  const token = useAuthStore((state) => state.token);
  const client = useQueryClient();
  const socketRef = useRef<Socket | null>(null);
  const [reconnecting, setReconnecting] = useState(false);

  useEffect(() => {
    if (!token) return;
    const api = new URL(axiosInstance.defaults.baseURL!, window.location.origin);
    const socket = io(api.origin, {
      path: api.pathname.replace(/\/$/, '') + '/support/socket.io',
      transports: ['websocket'],
      forceNew: true,
      autoConnect: false,
      auth: { token },
    });
    socketRef.current = socket;
    const sync = (ticketId?: number) => {
      const refresh = (queryKey: unknown[]) => {
        // An initial read started before the event may still be in flight.
        void client.cancelQueries({ queryKey });
        void client.invalidateQueries({ queryKey });
      };
      refresh(['support-queue']);
      refresh(ticketId ? ['support-thread', ticketId] : ['support-thread']);
    };
    let retry: ReturnType<typeof setTimeout> | undefined;
    const disconnected = () => {
      setReconnecting(true);
      if (!socket.active) {
        // The HTTP interceptor handles a revoked or expired dashboard session.
        sync();
        clearTimeout(retry);
        retry = setTimeout(() => socket.connect(), 5000);
      }
    };
    socket.on('connect', () => {
      setReconnecting(false);
      sync();
    });
    socket.on('support:changed', sync);
    socket.on('disconnect', disconnected);
    socket.on('connect_error', disconnected);
    socket.connect();
    return () => {
      clearTimeout(retry);
      socketRef.current = null;
      socket.removeAllListeners();
      socket.disconnect();
    };
  }, [client, token]);

  const request = useCallback(async <T>(command: Command, fallback: () => Promise<T>) => {
    const socket = socketRef.current;
    if (!socket?.connected) return fallback();
    // A lost acknowledgement does not mean the write failed. Never replay it.
    const response: Response<T> = await socket.timeout(12000).emitWithAck('support:request', command);
    if (!response.ok) throw new SupportError(response.status);
    return response.data;
  }, []);

  return { request, reconnecting };
};

export type SupportRequest = ReturnType<typeof useSupportSocket>['request'];
