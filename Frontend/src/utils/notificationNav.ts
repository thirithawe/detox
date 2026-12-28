import type { NotificationDto, Role } from '../types';

export function extractOrderNumber(message?: string | null): string | null {
  if (!message) return null;
  const match = String(message).match(/#(ORD-[A-Z0-9-]+)/i);
  return match ? match[1] : null;
}

export function resolveNotificationTarget(
  notification?: Partial<NotificationDto> | null,
  userRole?: Role | null
): string {
  const orderNumber = extractOrderNumber(notification?.message);
  const query = orderNumber ? `?order=${encodeURIComponent(orderNumber)}` : '';

  if (userRole === 'ADMIN') {
    return `/admin/orders${query}`;
  }
  return `/orders${query}`;
}
