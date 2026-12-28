import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ShoppingCart, Check } from 'lucide-react';
import { productService } from '../../services/productService';
import { useAuth } from '../../hooks/useAuth';
import { useCart } from '../../hooks/useCart';
import { useSettings } from '../../hooks/useSettings';
import { formatCurrency, extractErrorMessage } from '../../utils/formatters';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { ProductThumbnail } from '../../components/common/ProductThumbnail';
import type { ProductDto } from '../../types';

export function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { isAuthenticated, isCustomer } = useAuth();
  const { addToCart } = useCart();
  const { t } = useSettings();

  const [product, setProduct] = useState<ProductDto | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    productService
      .getProductById(id)
      .then(setProduct)
      .catch((err) => setError(extractErrorMessage(err, 'Product not found.')))
      .finally(() => setLoading(false));
  }, [id]);

  const handleAdd = async () => {
    if (!product) return;
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    if (!isCustomer) return;

    setAdding(true);
    setError('');
    try {
      await addToCart(product.id, quantity);
      setAdded(true);
      setTimeout(() => setAdded(false), 1800);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setAdding(false);
    }
  };

  if (loading) return <LoadingSpinner />;
  if (!product) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 text-center">
        <p className="text-rose-600 font-semibold">{error || 'Product not found.'}</p>
        <Link to="/products" className="inline-block mt-4 text-sm font-bold text-[#1B5E3B] underline">
          {t('backToMenu')}
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Link
        to="/products"
        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1B5E3B] hover:underline mb-6"
      >
        <ArrowLeft className="w-4 h-4" /> {t('backToMenu')}
      </Link>

      <div className="bg-white rounded-3xl border border-[#1B5E3B]/10 shadow-sm overflow-hidden grid md:grid-cols-2">
        <div className="bg-gradient-to-br from-[#F8F7EF] to-[#78B96D]/25 h-80 md:h-full md:min-h-[360px] md:max-h-[440px] flex items-center justify-center overflow-hidden">
          <ProductThumbnail src={product.imageUrl} alt={product.name} variant="detail" />
        </div>

        <div className="p-8 flex flex-col justify-between">
          <div>
            <span className="inline-block px-3 py-1 rounded-full bg-[#78B96D]/20 text-[#1B5E3B] text-xs font-bold">
              {product.categoryName}
            </span>
            <h1 className="text-3xl font-serif font-bold text-[#183B2B] mt-3">{product.name}</h1>
            <p className="text-2xl font-bold text-[#1B5E3B] mt-3">{formatCurrency(product.price)}</p>
            <p className="text-sm text-[#183B2B]/80 mt-4 leading-relaxed">
              {product.description || 'Crafted with pure spring water and fresh botanical infusions.'}
            </p>
            <p className="text-xs font-semibold text-[#183B2B]/70 mt-4">
              {t('availability')}:{' '}
              <span className={product.stock > 0 ? 'text-[#1B5E3B]' : 'text-rose-600'}>
                {product.stock > 0 ? `${product.stock} ${t('bottlesInStock')}` : t('outOfStock')}
              </span>
            </p>
          </div>

          <div className="mt-8 pt-6 border-t border-[#1B5E3B]/10 space-y-4">
            {error && <p className="text-xs text-rose-600 font-medium">{error}</p>}

            <div className="flex items-center gap-4">
              <div className="flex items-center border border-[#1B5E3B]/20 rounded-xl bg-[#F8F7EF]/50">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="px-3.5 py-2 text-sm font-bold text-[#183B2B]"
                >
                  -
                </button>
                <span className="px-4 py-2 text-sm font-bold">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(Math.max(1, product.stock), q + 1))}
                  className="px-3.5 py-2 text-sm font-bold text-[#183B2B]"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                disabled={product.stock <= 0 || adding || (isAuthenticated && !isCustomer)}
                onClick={handleAdd}
                className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-6 rounded-xl bg-[#1B5E3B] text-white font-bold text-sm hover:opacity-90 transition disabled:opacity-50"
              >
                {added ? (
                  <>
                    <Check className="w-4 h-4" /> {t('addedToCart')}
                  </>
                ) : (
                  <>
                    <ShoppingCart className="w-4 h-4" /> {adding ? t('adding') : t('addToCart')}
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
