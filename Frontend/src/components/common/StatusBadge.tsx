import { ORDER_STATUS_STYLES, PAYMENT_STATUS_STYLES } from '../../utils/constants';
import { formatStatusLabel } from '../../utils/formatters';
import type { OrderStatus, PaymentStatus } from '../../types';

interface StatusBadgeProps {
  status?: OrderStatus | PaymentStatus | string | null;
  type?: 'order' | 'payment';
}

export function StatusBadge({ status, type = 'order' }: StatusBadgeProps) {
  const styles =
    type === 'payment'
      ? (status && PAYMENT_STATUS_STYLES[status as PaymentStatus]) ||
        'bg-slate-100 text-slate-700 border-slate-200'
      : (status && ORDER_STATUS_STYLES[status as OrderStatus]) ||
        'bg-slate-100 text-slate-700 border-slate-200';

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${styles}`}
    >
      {formatStatusLabel(status)}
    </span>
  );
}
