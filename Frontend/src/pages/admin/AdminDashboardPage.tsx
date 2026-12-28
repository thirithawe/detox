import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { DollarSign, ShoppingBag, Clock, Users, Droplets, AlertTriangle, type LucideIcon } from 'lucide-react';
import { orderService } from '../../services/orderService';
import { useSettings } from '../../hooks/useSettings';
import { formatCurrency, formatDateTime } from '../../utils/formatters';
import { StatusBadge } from '../../components/common/StatusBadge';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import type { DashboardSummaryDto, OrderDto } from '../../types';

interface KpiCard {
  label: string;
  value: string | number;
  icon: LucideIcon;
  accent: string;
}

export function AdminDashboardPage() {
  const { t } = useSettings();
  const [summary, setSummary] = useState<DashboardSummaryDto | null>(null);
  const [recentOrders, setRecentOrders] = useState<OrderDto[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([orderService.getDashboardSummary(), orderService.getAllOrders()])
      .then(([sum, orders]) => {
        setSummary(sum);
        setRecentOrders(orders.slice(0, 6));
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner label="Loading dashboard metrics..." />;

  const kpis: KpiCard[] = [
    {
      label: t('kpiRevenue'),
      value: formatCurrency(summary?.totalRevenue),
      icon: DollarSign,
      accent: 'bg-[#1B5E3B] text-white',
    },
    {
      label: t('kpiActiveOrders'),
      value: summary?.totalActiveOrders ?? 0,
      icon: ShoppingBag,
      accent: 'bg-[#78B96D]/25 text-[#1B5E3B]',
    },
    {
      label: t('kpiPendingOrders'),
      value: summary?.pendingOrders ?? 0,
      icon: Clock,
      accent: 'bg-[#E9D85A]/60 text-[#183B2B]',
    },
    {
      label: t('kpiCustomers'),
      value: summary?.totalCustomers ?? 0,
      icon: Users,
      accent: 'bg-sky-100 text-sky-800',
    },
    {
      label: t('kpiActiveProducts'),
      value: summary?.totalActiveProducts ?? 0,
      icon: Droplets,
      accent: 'bg-emerald-100 text-emerald-800',
    },
    {
      label: t('kpiLowStock'),
      value: summary?.lowStockProducts ?? 0,
      icon: AlertTriangle,
      accent: 'bg-amber-100 text-amber-800',
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-serif font-bold text-[#183B2B]">{t('overviewTitle')}</h2>
        <p className="text-xs text-[#183B2B]/70 mt-0.5">{t('overviewSubtitle')}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {kpis.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className="bg-white rounded-2xl border border-[#1B5E3B]/10 p-5 shadow-sm flex items-center justify-between"
            >
              <div>
                <p className="text-xs font-semibold text-[#183B2B]/65">{item.label}</p>
                <p className="text-2xl font-bold text-[#183B2B] mt-1">{item.value}</p>
              </div>
              <div className={`w-11 h-11 rounded-2xl flex items-center justify-center ${item.accent}`}>
                <Icon className="w-5 h-5" />
              </div>
            </div>
          );
        })}
      </div>

      <div className="bg-white rounded-2xl border border-[#1B5E3B]/10 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-[#1B5E3B]/10 flex items-center justify-between">
          <h3 className="font-bold text-sm text-[#183B2B]">{t('recentOrders')}</h3>
          <Link to="/admin/orders" className="text-xs font-bold text-[#1B5E3B] hover:underline">
            {t('manageAllOrders')}
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F8F7EF] text-xs font-bold text-[#183B2B]/75 border-b border-[#1B5E3B]/10">
                <th className="py-3 px-4">Order #</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Total</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Payment</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1B5E3B]/10 text-xs">
              {recentOrders.map((order) => (
                <tr key={order.id} className="hover:bg-[#F8F7EF]/40">
                  <td className="py-3 px-4 font-bold text-[#1B5E3B]">{order.orderNumber}</td>
                  <td className="py-3 px-4 font-medium">{order.customerName}</td>
                  <td className="py-3 px-4 text-[#183B2B]/70">{formatDateTime(order.orderDate)}</td>
                  <td className="py-3 px-4 font-bold">{formatCurrency(order.totalAmount)}</td>
                  <td className="py-3 px-4">
                    <StatusBadge status={order.status} />
                  </td>
                  <td className="py-3 px-4">
                    <StatusBadge status={order.paymentStatus} type="payment" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
