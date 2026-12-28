import React, { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Eye, X, Clock } from 'lucide-react';
import { orderService } from '../../services/orderService';
import { ORDER_STATUSES } from '../../utils/constants';
import { formatCurrency, formatDateTime, formatStatusLabel, extractErrorMessage } from '../../utils/formatters';
import { StatusBadge } from '../../components/common/StatusBadge';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import type { OrderDto, OrderStatus } from '../../types';

export function ManageOrdersPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [orders, setOrders] = useState<OrderDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<OrderDto | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [newStatus, setNewStatus] = useState<OrderStatus>('PENDING');
  const [remarks, setRemarks] = useState('');
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState('');

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      setOrders(await orderService.getAllOrders());
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const openOrder = useCallback(async (id: number) => {
    setDetailLoading(true);
    setError('');
    try {
      const detail = await orderService.getOrderDetail(id);
      setSelectedOrder(detail);
      setNewStatus(detail.status);
      setRemarks('');
    } finally {
      setDetailLoading(false);
    }
  }, []);

  useEffect(() => {
    const targetOrder = searchParams.get('order');
    if (!targetOrder || loading) return;

    const matched = orders.find((o) => o.orderNumber === targetOrder);
    if (matched) {
      openOrder(matched.id);
      setSearchParams({}, { replace: true });
    } else {
      orderService.getAllOrders().then((fresh) => {
        setOrders(fresh);
        const found = fresh.find((o) => o.orderNumber === targetOrder);
        if (found) openOrder(found.id);
        setSearchParams({}, { replace: true });
      });
    }
  }, [searchParams, orders, loading, openOrder, setSearchParams]);

  const handleUpdateStatus = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedOrder) return;
    setUpdating(true);
    setError('');
    try {
      const updated = await orderService.updateOrderStatus(selectedOrder.id, {
        status: newStatus,
        remarks,
      });
      setSelectedOrder(updated);
      setRemarks('');
      await loadOrders();
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setUpdating(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading orders..." />;

  const isTerminal =
    selectedOrder?.status === 'DELIVERED' || selectedOrder?.status === 'CANCELLED';

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-serif font-bold text-[#183B2B]">Manage Orders</h2>
        <p className="text-xs text-[#183B2B]/70 mt-0.5">
          Review customer orders, update fulfillment status, and trigger real-time updates.
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-[#1B5E3B]/10 shadow-sm overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-[#F8F7EF] text-xs font-bold text-[#183B2B]/75 border-b border-[#1B5E3B]/10">
              <th className="py-3.5 px-4">Order #</th>
              <th className="py-3.5 px-4">Customer</th>
              <th className="py-3.5 px-4">Order Date</th>
              <th className="py-3.5 px-4">Total</th>
              <th className="py-3.5 px-4">Status</th>
              <th className="py-3.5 px-4">Payment</th>
              <th className="py-3.5 px-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#1B5E3B]/10 text-xs">
            {orders.map((order) => (
              <tr key={order.id} className="hover:bg-[#F8F7EF]/40">
                <td className="py-3.5 px-4 font-bold text-[#1B5E3B]">{order.orderNumber}</td>
                <td className="py-3.5 px-4">
                  <p className="font-semibold text-[#183B2B]">{order.customerName}</p>
                  <p className="text-[11px] text-[#183B2B]/60">{order.customerEmail}</p>
                </td>
                <td className="py-3.5 px-4 text-[#183B2B]/75">{formatDateTime(order.orderDate)}</td>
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
                    onClick={() => openOrder(order.id)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#1B5E3B]/10 text-[#1B5E3B] font-bold hover:bg-[#1B5E3B] hover:text-white transition"
                  >
                    <Eye className="w-3.5 h-3.5" /> Manage
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {(selectedOrder || detailLoading) && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl p-6">
            {detailLoading || !selectedOrder ? (
              <LoadingSpinner label="Loading order details..." />
            ) : (
              <>
                <div className="flex items-start justify-between pb-3 border-b border-[#1B5E3B]/10">
                  <div>
                    <h3 className="text-xl font-bold text-[#183B2B]">
                      Order #{selectedOrder.orderNumber}
                    </h3>
                    <p className="text-xs text-[#183B2B]/65 mt-0.5">
                      Customer: {selectedOrder.customerName} ({selectedOrder.customerEmail})
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedOrder(null)}
                    className="p-1 rounded-lg hover:bg-slate-100"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="my-4 p-4 rounded-2xl bg-[#F8F7EF] text-xs space-y-1">
                  <p>
                    <strong>Receiver:</strong> {selectedOrder.receiverName} ({selectedOrder.receiverPhone})
                  </p>
                  <p>
                    <strong>Address:</strong> {selectedOrder.shippingAddress}
                  </p>
                  <p>
                    <strong>Total:</strong> {formatCurrency(selectedOrder.totalAmount)} ({selectedOrder.paymentMethod})
                  </p>
                </div>

                <div className="border border-[#1B5E3B]/10 rounded-xl divide-y divide-[#1B5E3B]/10 mb-5">
                  {selectedOrder.items.map((item) => (
                    <div key={item.id} className="px-4 py-2 flex justify-between text-xs">
                      <span>
                        <strong>{item.productName}</strong> × {item.quantity}
                      </span>
                      <span className="font-bold">{formatCurrency(item.subtotal)}</span>
                    </div>
                  ))}
                </div>

                {!isTerminal && (
                  <form
                    onSubmit={handleUpdateStatus}
                    className="p-4 rounded-2xl border border-[#1B5E3B]/15 bg-[#78B96D]/10 space-y-3 mb-5"
                  >
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[#1B5E3B]">
                      Update Order Status
                    </h4>
                    {error && <p className="text-xs text-rose-600 font-semibold">{error}</p>}
                    <div className="grid sm:grid-cols-2 gap-3">
                      <select
                        value={newStatus}
                        onChange={(e) => setNewStatus(e.target.value as OrderStatus)}
                        className="px-3 py-2 rounded-xl border border-[#1B5E3B]/20 bg-white text-xs font-semibold"
                      >
                        {ORDER_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {formatStatusLabel(st)}
                          </option>
                        ))}
                      </select>
                      <input
                        type="text"
                        value={remarks}
                        onChange={(e) => setRemarks(e.target.value)}
                        placeholder="Optional remarks..."
                        className="px-3 py-2 rounded-xl border border-[#1B5E3B]/20 bg-white text-xs"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={updating || newStatus === selectedOrder.status}
                      className="px-4 py-2 rounded-xl bg-[#1B5E3B] text-white text-xs font-bold hover:bg-[#183B2B] disabled:opacity-50"
                    >
                      {updating ? 'Updating...' : 'Save Status'}
                    </button>
                  </form>
                )}

                <h4 className="text-xs font-bold text-[#183B2B] mb-2 flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-[#1B5E3B]" /> Audit History
                </h4>
                <div className="space-y-2.5 border-l-2 border-[#78B96D] pl-4 ml-1.5">
                  {selectedOrder.statusHistory.map((h) => (
                    <div key={h.id} className="text-xs">
                      <p className="font-bold text-[#183B2B]">
                        {formatStatusLabel(h.newStatus)}
                        {h.oldStatus && (
                          <span className="font-normal text-[#183B2B]/60">
                            {' '}
                            (from {formatStatusLabel(h.oldStatus)})
                          </span>
                        )}
                      </p>
                      {h.remarks && <p className="text-[#183B2B]/75">{h.remarks}</p>}
                      <p className="text-[11px] text-[#183B2B]/50">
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
