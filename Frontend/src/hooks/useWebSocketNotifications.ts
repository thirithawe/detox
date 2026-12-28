import { useEffect } from 'react';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import type { NotificationDto } from '../types';

interface UseWebSocketOptions {
  enabled: boolean;
  token: string | null;
  onNotification: (notification: NotificationDto) => void;
}

export function useWebSocketNotifications({
  enabled,
  token,
  onNotification,
}: UseWebSocketOptions): void {
  useEffect(() => {
    if (!enabled || !token) return;

    const wsEndpoint = import.meta.env.VITE_WS_URL || '/ws';

    const client = new Client({
      webSocketFactory: () => new SockJS(wsEndpoint),
      connectHeaders: {
        Authorization: `Bearer ${token}`,
      },
      reconnectDelay: 5000,
      onConnect: () => {
        client.subscribe('/user/queue/notifications', (frame) => {
          try {
            const payload = JSON.parse(frame.body) as NotificationDto;
            onNotification(payload);
          } catch {
            // ignore malformed frame
          }
        });
      },
    });

    client.activate();

    return () => {
      client.deactivate();
    };
  }, [enabled, token, onNotification]);
}
