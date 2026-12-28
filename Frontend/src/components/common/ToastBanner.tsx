import { useNavigate } from 'react-router-dom';
import { Bell, X } from 'lucide-react';
import { useNotifications } from '../../hooks/useNotifications';
import { useAuth } from '../../hooks/useAuth';
import { resolveNotificationTarget } from '../../utils/notificationNav';

export function ToastBanner() {
  const { toast, dismissToast, markAsRead } = useNotifications();
  const { user } = useAuth();
  const navigate = useNavigate();

  if (!toast) return null;

  const handleToastClick = () => {
    if (!toast.isRead && toast.id) {
      markAsRead(toast.id).catch(() => {});
    }
    dismissToast();
    navigate(resolveNotificationTarget(toast, user?.role));
  };

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={handleToastClick}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') handleToastClick();
      }}
      className="fixed bottom-5 right-5 z-50 max-w-sm w-full bg-[#1B5E3B] text-white rounded-2xl shadow-2xl border border-[#78B96D]/40 p-4 flex items-start gap-3 cursor-pointer hover:brightness-105 transition"
    >
      <div className="w-9 h-9 rounded-xl bg-[#E9D85A] text-[#183B2B] flex items-center justify-center shrink-0">
        <Bell className="w-5 h-5" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-bold">{toast.title}</p>
        <p className="text-xs text-white/90 mt-0.5 leading-relaxed">{toast.message}</p>
        <p className="text-[11px] font-semibold text-[#E9D85A] mt-1">Click to open →</p>
      </div>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          dismissToast();
        }}
        className="p-1 rounded-lg hover:bg-white/10 text-white/80"
        aria-label="Dismiss notification"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
