import React, { createContext, useCallback, useEffect, useState } from 'react';
import { notificationService } from '../services/notificationService';
import { useAuth } from '../hooks/useAuth';
import { useSettings } from '../hooks/useSettings';
import { useWebSocketNotifications } from '../hooks/useWebSocketNotifications';
import { playNotificationChime, unlockNotificationAudio } from '../utils/sound';
import type { NotificationDto } from '../types';

export interface NotificationContextValue {
  notifications: NotificationDto[];
  unreadCount: number;
  toast: NotificationDto | null;
  dismissToast: () => void;
  fetchNotifications: () => Promise<void>;
  markAsRead: (id: number) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  pushIncomingNotification: (incoming: NotificationDto) => void;
}

export const NotificationContext = createContext<NotificationContextValue | null>(null);

export function NotificationProvider({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, token } = useAuth();
  const { settings } = useSettings();
  const notificationsEnabled = settings?.notificationsEnabled !== false;

  const [notifications, setNotifications] = useState<NotificationDto[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [toast, setToast] = useState<NotificationDto | null>(null);

  const fetchNotifications = useCallback(async () => {
    if (!isAuthenticated) {
      setNotifications([]);
      setUnreadCount(0);
      return;
    }
    try {
      const [list, count] = await Promise.all([
        notificationService.getNotifications(),
        notificationService.getUnreadCount(),
      ]);
      setNotifications(list);
      setUnreadCount(count);
    } catch {
      // ignore initial fetch failure if offline
    }
  }, [isAuthenticated]);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  useEffect(() => {
    const unlock = () => unlockNotificationAudio();
    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('keydown', unlock, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, []);

  const markAsRead = async (id: number): Promise<void> => {
    const updated = await notificationService.markAsRead(id);
    setNotifications((prev) => prev.map((n) => (n.id === id ? updated : n)));
    setUnreadCount((prev) => Math.max(0, prev - 1));
  };

  const markAllAsRead = async (): Promise<void> => {
    await notificationService.markAllAsRead();
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    setUnreadCount(0);
  };

  const pushIncomingNotification = useCallback(
    (incoming: NotificationDto) => {
      setNotifications((prev) => {
        if (prev.some((n) => n.id === incoming.id)) return prev;
        return [incoming, ...prev];
      });
      if (!incoming.isRead) {
        setUnreadCount((prev) => prev + 1);
      }
      if (notificationsEnabled) {
        playNotificationChime();
        setToast(incoming);
        setTimeout(() => {
          setToast((current) => (current?.id === incoming.id ? null : current));
        }, 6000);
      }
    },
    [notificationsEnabled]
  );

  useWebSocketNotifications({
    enabled: isAuthenticated && notificationsEnabled,
    token,
    onNotification: pushIncomingNotification,
  });

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        toast,
        dismissToast: () => setToast(null),
        fetchNotifications,
        markAsRead,
        markAllAsRead,
        pushIncomingNotification,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
}
