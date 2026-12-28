import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Banknote, CheckCircle2, MapPin, Phone, User } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useCart } from '../../hooks/useCart';
import { useSettings } from '../../hooks/useSettings';
import { orderService } from '../../services/orderService';
import { formatCurrency, extractErrorMessage } from '../../utils/formatters';

export function CheckoutPage() {
  const { user } = useAuth();
  const { cart, resetLocalCart } = useCart();
  const { t } = useSettings();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    receiverName: user?.name || '',
    receiverPhone: user?.phone || '',
    shippingAddress: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (cart.items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-14 text-center">
        <h2 className="text-xl font-bold text-[#183B2B]">{t('emptyCartTitle')}</h2>
        <Link
          to="/products"
          className="inline-block mt-4 px-5 py-2.5 rounded-xl bg-[#1B5E3B] text-white text-sm font-semibold"
        >
          {t('browseProducts')}
        </Link>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const createdOrder = await orderService.checkout(form);
      resetLocalCart();
      navigate('/orders', { state: { newOrder: createdOrder } });
    } catch (err) {
      setError(extractErrorMessage(err, 'Checkout failed.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-serif font-bold text-[#183B2B] mb-6">{t('checkoutTitle')}</h1>

      {error && (
        <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-medium text-rose-700">
          {error}
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-6">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-2 bg-white rounded-2xl border border-[#1B5E3B]/10 shadow-sm p-6 space-y-4"
        >
          <h2 className="text-lg font-bold text-[#183B2B]">{t('deliveryDetails')}</h2>

          <div>
            <label className="block text-xs font-semibold text-[#183B2B] mb-1.5">{t('receiverName')}</label>
            <div className="relative">
              <User className="w-4 h-4 text-[#1B5E3B]/60 absolute left-3.5 top-3" />
              <input
                type="text"
                required
                value={form.receiverName}
                onChange={(e) => setForm({ ...form, receiverName: e.target.value })}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#1B5E3B]/20 text-sm focus:outline-none focus:ring-2 focus:ring-[#1B5E3B]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#183B2B] mb-1.5">{t('receiverPhone')}</label>
            <div className="relative">
              <Phone className="w-4 h-4 text-[#1B5E3B]/60 absolute left-3.5 top-3" />
              <input
                type="text"
                required
                value={form.receiverPhone}
                onChange={(e) => setForm({ ...form, receiverPhone: e.target.value })}
                placeholder="09-xxx-xxx-xxx"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#1B5E3B]/20 text-sm focus:outline-none focus:ring-2 focus:ring-[#1B5E3B]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#183B2B] mb-1.5">{t('shippingAddress')}</label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-[#1B5E3B]/60 absolute left-3.5 top-3" />
              <textarea
                rows={3}
                required
                value={form.shippingAddress}
                onChange={(e) => setForm({ ...form, shippingAddress: e.target.value })}
                placeholder="Street, Township, City..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#1B5E3B]/20 text-sm focus:outline-none focus:ring-2 focus:ring-[#1B5E3B]"
              />
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#F8F7EF] border border-[#1B5E3B]/15 flex items-center gap-3">
            <Banknote className="w-5 h-5 text-[#1B5E3B] shrink-0" />
            <div className="text-xs">
              <p className="font-bold text-[#183B2B]">{t('codLabel')}</p>
              <p className="text-[#183B2B]/70">{t('codNote')}</p>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-xl bg-[#1B5E3B] text-white font-bold text-sm hover:opacity-90 transition flex items-center justify-center gap-2 shadow-sm disabled:opacity-60"
          >
            <CheckCircle2 className="w-4 h-4" />
            {submitting ? t('placingOrder') : `${t('placeOrder')} (${formatCurrency(cart.totalAmount)})`}
          </button>
        </form>

        <div className="bg-white rounded-2xl border border-[#1B5E3B]/10 shadow-sm p-6 h-fit">
          <h2 className="text-lg font-bold text-[#183B2B] mb-4">{t('orderItems')}</h2>
          <div className="space-y-3 divide-y divide-[#1B5E3B]/10">
            {cart.items.map((item) => (
              <div key={item.id} className="pt-3 first:pt-0 flex justify-between text-xs">
                <div>
                  <p className="font-bold text-[#183B2B]">{item.productName}</p>
                  <p className="text-[#183B2B]/65">
                    {item.quantity} × {formatCurrency(item.unitPrice)}
                  </p>
                </div>
                <p className="font-bold text-[#1B5E3B]">{formatCurrency(item.subtotal)}</p>
              </div>
            ))}
          </div>
          <div className="mt-4 pt-4 border-t border-[#1B5E3B]/15 flex justify-between text-base font-bold">
            <span>{t('totalLabel')}</span>
            <span className="text-[#1B5E3B]">{formatCurrency(cart.totalAmount)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
