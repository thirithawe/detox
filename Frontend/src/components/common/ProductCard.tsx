import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, Check } from 'lucide-react';
import { extractErrorMessage, formatCurrency } from '../../utils/formatters';
import { useAuth } from '../../hooks/useAuth';
import { useCart } from '../../hooks/useCart';
import { useSettings } from '../../hooks/useSettings';
import { ProductThumbnail } from './ProductThumbnail';
import type { ProductDto } from '../../types';

interface ProductCardProps {
  product: ProductDto;
}

export function ProductCard({ product }: ProductCardProps) {
  const { isAuthenticated, isCustomer } = useAuth();
  const { addToCart } = useCart();
  const { t } = useSettings();
  const navigate = useNavigate();
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);
  const [error, setError] = useState('');

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    if (!isCustomer) return;

    setAdding(true);
    setError('');
    try {
      await addToCart(product.id, 1);
      setAdded(true);
      setTimeout(() => setAdded(false), 1600);
    } catch (err) {
      setError(extractErrorMessage(err, 'Unable to add item'));
    } finally {
      setAdding(false);
    }
  };

  const outOfStock = product.stock <= 0;

  return (
    <div className="bg-white rounded-2xl border border-[#1B5E3B]/10 shadow-sm hover:shadow-md transition overflow-hidden flex flex-col">
      <Link
        to={`/products/${product.id}`}
        className="block relative h-48 bg-gradient-to-br from-[#F8F7EF] to-[#78B96D]/20 flex items-center justify-center group overflow-hidden"
      >
        <ProductThumbnail src={product.imageUrl} alt={product.name} variant="card" />
        <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-white/90 text-[#1B5E3B] border border-[#1B5E3B]/15">
          {product.categoryName}
        </span>
        {outOfStock && (
          <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-rose-100 text-rose-700">
            {t('outOfStock')}
          </span>
        )}
      </Link>

      <div className="p-4 flex-1 flex flex-col">
        <Link to={`/products/${product.id}`} className="hover:text-[#1B5E3B] transition">
          <h3 className="font-bold text-base text-[#183B2B] line-clamp-1">{product.name}</h3>
        </Link>
        <p className="text-xs text-[#183B2B]/70 mt-1 line-clamp-2 flex-1">
          {product.description || 'Freshly cold-infused natural detox water.'}
        </p>

        <div className="mt-4 pt-3 border-t border-[#1B5E3B]/10 flex items-center justify-between gap-2">
          <div>
            <span className="text-lg font-bold text-[#1B5E3B]">{formatCurrency(product.price)}</span>
            <p className="text-[11px] text-[#183B2B]/60">
              {t('stockLabel')}: {product.stock}
            </p>
          </div>

          <button
            type="button"
            disabled={outOfStock || adding || (isAuthenticated && !isCustomer)}
            onClick={handleAddToCart}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition shadow-sm ${
              added
                ? 'bg-[#78B96D] text-[#183B2B]'
                : outOfStock
                ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                : 'bg-[#1B5E3B] text-white hover:opacity-90'
            }`}
          >
            {added ? (
              <>
                <Check className="w-4 h-4" /> {t('added')}
              </>
            ) : (
              <>
                <ShoppingCart className="w-4 h-4" /> {adding ? t('adding') : t('addToCart')}
              </>
            )}
          </button>
        </div>

        {error && <p className="text-xs text-rose-600 mt-2">{error}</p>}
      </div>
    </div>
  );
}
