import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, BellOff, Check, CheckCheck } from 'lucide-react';
import { useNotifications } from '../../hooks/useNotifications';
import { useSettings } from '../../hooks/useSettings';
import { useAuth } from '../../hooks/useAuth';
import { formatDateTime } from '../../utils/formatters';
import { resolveNotificationTarget } from '../../utils/notificationNav';
import type { NotificationDto } from '../../types';

interface NotificationBellProps {
  dark?: boolean;
}

export function NotificationBell({ dark = false }: NotificationBellProps) {
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
  const { settings, t } = useSettings();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const enabled = settings?.notificationsEnabled !== false;

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const handleItemClick = (n: NotificationDto) => {
    if (!n.isRead) {
      markAsRead(n.id).catch(() => {});
    }
    setOpen(false);
    navigate(resolveNotificationTarget(n, user?.role));
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className={`relative p-2 rounded-xl transition ${
          dark
            ? 'text-white hover:bg-white/10'
            : 'text-[#183B2B] hover:bg-[#1B5E3B]/10'
        }`}
        aria-label="Notifications"
      >
        {enabled ? <Bell className="w-5 h-5" /> : <BellOff className="w-5 h-5 opacity-60" />}
        {enabled && unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#E9D85A] text-[#183B2B] text-[10px] font-bold flex items-center justify-center shadow-sm">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-2xl shadow-xl border border-[#1B5E3B]/15 z-50 overflow-hidden">
          <div className="px-4 py-3 bg-[#F8F7EF] border-b border-[#1B5E3B]/10 flex items-center justify-between">
            <div>
              <h4 className="text-sm font-bold text-[#183B2B]">{t('notificationsTitle')}</h4>
              <p className="text-xs text-[#183B2B]/60">
                {enabled ? `${unreadCount} ${t('unreadLabel')}` : t('mutedNotice')}
              </p>
            </div>
            {enabled && unreadCount > 0 && (
              <button
                type="button"
                onClick={() => markAllAsRead()}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#1B5E3B] hover:underline"
              >
                <CheckCheck className="w-3.5 h-3.5" /> {t('markAllRead')}
              </button>
            )}
          </div>

          <div className="max-h-80 overflow-y-auto divide-y divide-[#1B5E3B]/10">
            {notifications.length === 0 ? (
              <div className="p-6 text-center text-sm text-[#183B2B]/60">
                {t('noNotifications')}
              </div>
            ) : (
              notifications.slice(0, 12).map((n) => (
                <div
                  key={n.id}
                  onClick={() => handleItemClick(n)}
                  className={`px-4 py-3 transition flex items-start gap-3 cursor-pointer hover:bg-[#F8F7EF]/80 ${
                    n.isRead ? 'bg-white' : 'bg-[#78B96D]/10'
                  }`}
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-[#183B2B]">{n.title}</p>
                    <p className="text-xs text-[#183B2B]/80 mt-0.5 leading-relaxed">{n.message}</p>
                    <p className="text-[11px] text-[#183B2B]/50 mt-1">{formatDateTime(n.createdAt)}</p>
                  </div>
                  {!n.isRead && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        markAsRead(n.id);
                      }}
                      title="Mark as read"
                      className="p-1 rounded-lg text-[#1B5E3B] hover:bg-[#1B5E3B]/10"
                    >
                      <Check className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
