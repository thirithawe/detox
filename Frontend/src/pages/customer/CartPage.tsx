import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, Trash2, ArrowRight } from 'lucide-react';
import { useCart } from '../../hooks/useCart';
import { useSettings } from '../../hooks/useSettings';
import { formatCurrency, extractErrorMessage } from '../../utils/formatters';
import { EmptyState } from '../../components/common/EmptyState';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { ProductThumbnail } from '../../components/common/ProductThumbnail';

export function CartPage() {
  const { cart, cartLoading, updateQuantity, removeItem } = useCart();
  const { t } = useSettings();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState<number | null>(null);

  const handleQtyChange = async (itemId: number, nextQty: number) => {
    if (nextQty < 1) return;
    setBusyId(itemId);
    setError('');
    try {
      await updateQuantity(itemId, nextQty);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  const handleRemove = async (itemId: number) => {
    setBusyId(itemId);
    setError('');
    try {
      await removeItem(itemId);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  if (cartLoading) return <LoadingSpinner />;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-serif font-bold text-[#183B2B] mb-6">{t('yourCart')}</h1>

      {error && (
        <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-medium text-rose-700">
          {error}
        </div>
      )}

      {cart.items.length === 0 ? (
        <EmptyState
          icon={ShoppingBag}
          title={t('emptyCartTitle')}
          description={t('emptyCartDesc')}
          action={
            <Link
              to="/products"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1B5E3B] text-white text-sm font-semibold hover:opacity-90 transition"
            >
              {t('browseProducts')}
            </Link>
          }
        />
      ) : (
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-2xl border border-[#1B5E3B]/10 shadow-sm divide-y divide-[#1B5E3B]/10">
            {cart.items.map((item) => (
              <div key={item.id} className="p-4 sm:p-5 flex items-center justify-between gap-4">
                <div className="flex items-center gap-4 min-w-0">
                  <div className="w-14 h-16 rounded-xl bg-[#F8F7EF] border border-[#1B5E3B]/15 overflow-hidden flex items-center justify-center shrink-0">
                    <ProductThumbnail src={item.imageUrl} alt={item.productName} variant="table" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-sm text-[#183B2B] truncate">{item.productName}</p>
                    <p className="text-xs text-[#183B2B]/65">{item.categoryName}</p>
                    <p className="text-xs font-semibold text-[#1B5E3B] mt-1">
                      {formatCurrency(item.unitPrice)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 sm:gap-5">
                  <div className="flex items-center border border-[#1B5E3B]/20 rounded-xl bg-[#F8F7EF]/50">
                    <button
                      type="button"
                      disabled={busyId === item.id || item.quantity <= 1}
                      onClick={() => handleQtyChange(item.id, item.quantity - 1)}
                      className="px-2.5 py-1 text-sm font-bold disabled:opacity-40"
                    >
                      -
                    </button>
                    <span className="px-3 py-1 text-xs font-bold">{item.quantity}</span>
                    <button
                      type="button"
                      disabled={busyId === item.id || item.quantity >= item.availableStock}
                      onClick={() => handleQtyChange(item.id, item.quantity + 1)}
                      className="px-2.5 py-1 text-sm font-bold disabled:opacity-40"
                    >
                      +
                    </button>
                  </div>

                  <p className="font-bold text-sm text-[#183B2B] w-16 text-right">
                    {formatCurrency(item.subtotal)}
                  </p>

                  <button
                    type="button"
                    disabled={busyId === item.id}
                    onClick={() => handleRemove(item.id)}
                    className="p-2 rounded-lg text-rose-600 hover:bg-rose-50 transition"
                    title="Remove item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-white rounded-2xl border border-[#1B5E3B]/10 shadow-sm p-6 h-fit">
            <h2 className="text-lg font-bold text-[#183B2B]">{t('orderSummary')}</h2>
            <div className="mt-4 space-y-2.5 text-sm">
              <div className="flex justify-between text-[#183B2B]/75">
                <span>
                  {t('itemsCount')} ({cart.totalQuantity})
                </span>
                <span>{formatCurrency(cart.totalAmount)}</span>
              </div>
              <div className="flex justify-between text-[#183B2B]/75">
                <span>{t('paymentMethod')}</span>
                <span className="font-semibold text-[#1B5E3B]">{t('codLabel')}</span>
              </div>
              <div className="pt-3 border-t border-[#1B5E3B]/10 flex justify-between text-base font-bold text-[#183B2B]">
                <span>{t('totalLabel')}</span>
                <span className="text-[#1B5E3B]">{formatCurrency(cart.totalAmount)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigate('/checkout')}
              className="mt-6 w-full py-3 rounded-xl bg-[#1B5E3B] text-white font-bold text-sm hover:opacity-90 transition flex items-center justify-center gap-2 shadow-sm"
            >
              {t('proceedCheckout')} <ArrowRight className="w-4 h-4" />
            </button>
            <Link
              to="/products"
              className="mt-3 block text-center text-xs font-semibold text-[#1B5E3B] hover:underline"
            >
              {t('continueShopping')}
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
