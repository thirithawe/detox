import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Eye, Package, X, Clock } from 'lucide-react';
import { orderService } from '../../services/orderService';
import { useSettings } from '../../hooks/useSettings';
import { formatCurrency, formatDateTime, formatStatusLabel } from '../../utils/formatters';
import { StatusBadge } from '../../components/common/StatusBadge';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { EmptyState } from '../../components/common/EmptyState';
import type { OrderDto } from '../../types';

interface OrdersLocationState {
  newOrder?: OrderDto;
}

export function OrdersPage() {
  const { t } = useSettings();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const newOrder = (location.state as OrdersLocationState | null)?.newOrder ?? null;

  const [orders, setOrders] = useState<OrderDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<OrderDto | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const loadOrders = useCallback(() => {
    setLoading(true);
    return orderService
      .getMyOrders()
      .then(setOrders)
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const openOrderDetail = useCallback(async (id: number) => {
    setDetailLoading(true);
    try {
      const detail = await orderService.getOrderDetail(id);
      setSelectedOrder(detail);
    } finally {
      setDetailLoading(false);
    }
  }, []);

  useEffect(() => {
    const targetOrder = searchParams.get('order');
    if (!targetOrder || loading) return;

    const matched = orders.find((o) => o.orderNumber === targetOrder);
    if (matched) {
      openOrderDetail(matched.id);
      setSearchParams({}, { replace: true });
    } else {
      orderService.getMyOrders().then((fresh) => {
        setOrders(fresh);
        const found = fresh.find((o) => o.orderNumber === targetOrder);
        if (found) openOrderDetail(found.id);
        setSearchParams({}, { replace: true });
      });
    }
  }, [searchParams, orders, loading, openOrderDetail, setSearchParams]);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-serif font-bold text-[#183B2B] mb-6">{t('myOrdersTitle')}</h1>

      {newOrder && (
        <div className="mb-6 p-5 rounded-2xl bg-[#78B96D]/20 border border-[#1B5E3B]/25 flex items-start gap-3">
          <CheckCircle2 className="w-6 h-6 text-[#1B5E3B] shrink-0 mt-0.5" />
          <div>
            <h2 className="font-bold text-sm text-[#183B2B]">
              {t('orderConfirmed')} (#{newOrder.orderNumber})
            </h2>
            <p className="text-xs text-[#183B2B]/80 mt-0.5">
              {t('totalLabel')}: {formatCurrency(newOrder.totalAmount)} ({t('codLabel')}).
            </p>
          </div>
        </div>
      )}

      {orders.length === 0 ? (
        <EmptyState
          icon={Package}
          title={t('noOrdersTitle')}
          description={t('noOrdersDesc')}
          action={
            <Link
              to="/products"
              className="inline-block px-5 py-2.5 rounded-xl bg-[#1B5E3B] text-white text-sm font-semibold"
            >
              {t('shopNow')}
            </Link>
          }
        />
      ) : (
        <div className="bg-white rounded-2xl border border-[#1B5E3B]/10 shadow-sm overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F8F7EF] border-b border-[#1B5E3B]/10 text-xs font-bold text-[#183B2B]/75">
                <th className="py-3.5 px-4">{t('orderNumber')}</th>
                <th className="py-3.5 px-4">{t('orderDate')}</th>
                <th className="py-3.5 px-4">{t('totalLabel')}</th>
                <th className="py-3.5 px-4">{t('orderStatus')}</th>
                <th className="py-3.5 px-4">{t('payment')}</th>
                <th className="py-3.5 px-4 text-right">{t('details')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1B5E3B]/10 text-sm">
              {orders.map((order) => (
                <tr key={order.id} className="hover:bg-[#F8F7EF]/50 transition">
                  <td className="py-3.5 px-4 font-bold text-[#1B5E3B]">{order.orderNumber}</td>
                  <td className="py-3.5 px-4 text-xs text-[#183B2B]/75">{formatDateTime(order.orderDate)}</td>
                  <td className="py-3.5 px-4 font-bold">{formatCurrency(order.totalAmount)}</td>
                  <td className="py-3.5 px-4">
                    <StatusBadge status={order.status} />
                  </td>
                  <td className="py-3.5 px-4">
                    <StatusBadge status={order.paymentStatus} type="payment" />
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => openOrderDetail(order.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1B5E3B]/10 text-[#1B5E3B] text-xs font-bold hover:bg-[#1B5E3B] hover:text-white transition"
                    >
                      <Eye className="w-3.5 h-3.5" /> {t('trackBtn')}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {(selectedOrder || detailLoading) && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl p-6">
            {detailLoading || !selectedOrder ? (
              <LoadingSpinner />
            ) : (
              <>
                <div className="flex items-start justify-between pb-4 border-b border-[#1B5E3B]/10">
                  <div>
                    <h2 className="text-xl font-bold text-[#183B2B]">
                      {t('orderNumber')} {selectedOrder.orderNumber}
                    </h2>
                    <p className="text-xs text-[#183B2B]/65 mt-0.5">
                      {formatDateTime(selectedOrder.orderDate)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedOrder(null)}
                    className="p-1.5 rounded-lg hover:bg-slate-100"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="grid sm:grid-cols-2 gap-4 my-4 text-xs bg-[#F8F7EF] p-4 rounded-2xl">
                  <div>
                    <p className="font-bold text-[#183B2B]">{t('receiverName')}</p>
                    <p className="text-[#183B2B]/80 mt-0.5">
                      {selectedOrder.receiverName} ({selectedOrder.receiverPhone})
                    </p>
                    <p className="text-[#183B2B]/70 mt-1">{selectedOrder.shippingAddress}</p>
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="font-bold">{t('orderStatus')}:</span>
                      <StatusBadge status={selectedOrder.status} />
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="font-bold">
                        {t('payment')} ({selectedOrder.paymentMethod}):
                      </span>
                      <StatusBadge status={selectedOrder.paymentStatus} type="payment" />
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="font-bold">{t('totalLabel')}:</span>
                      <span className="text-sm font-bold text-[#1B5E3B]">
                        {formatCurrency(selectedOrder.totalAmount)}
                      </span>
                    </div>
                  </div>
                </div>

                <h3 className="text-sm font-bold text-[#183B2B] mb-2">{t('orderItems')}</h3>
                <div className="border border-[#1B5E3B]/10 rounded-xl divide-y divide-[#1B5E3B]/10 mb-5">
                  {selectedOrder.items.map((item) => (
                    <div key={item.id} className="px-4 py-2.5 flex justify-between text-xs">
                      <span>
                        <strong className="text-[#183B2B]">{item.productName}</strong> × {item.quantity}
                      </span>
                      <span className="font-bold">{formatCurrency(item.subtotal)}</span>
                    </div>
                  ))}
                </div>

                <h3 className="text-sm font-bold text-[#183B2B] mb-3 flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-[#1B5E3B]" /> {t('statusTimeline')}
                </h3>
                <div className="space-y-3 border-l-2 border-[#78B96D] pl-4 ml-2">
                  {selectedOrder.statusHistory.map((h) => (
                    <div key={h.id} className="relative text-xs">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#1B5E3B] absolute -left-[21px] top-1" />
                      <p className="font-bold text-[#183B2B]">
                        {formatStatusLabel(h.newStatus)}
                        {h.oldStatus && (
                          <span className="font-normal text-[#183B2B]/60">
                            {' '}
                            (from {formatStatusLabel(h.oldStatus)})
                          </span>
                        )}
                      </p>
                      {h.remarks && <p className="text-[#183B2B]/75 mt-0.5">{h.remarks}</p>}
                      <p className="text-[11px] text-[#183B2B]/50 mt-0.5">
                        {formatDateTime(h.createdAt)} · by {h.updatedByName}
                      </p>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
