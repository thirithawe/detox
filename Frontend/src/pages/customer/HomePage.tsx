import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Leaf, ShieldCheck, Truck, Sparkles } from 'lucide-react';
import { productService } from '../../services/productService';
import { categoryService } from '../../services/categoryService';
import { ProductCard } from '../../components/common/ProductCard';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { useSettings } from '../../hooks/useSettings';
import type { CategoryDto, ProductDto } from '../../types';

export function HomePage() {
  const { t } = useSettings();
  const [products, setProducts] = useState<ProductDto[]>([]);
  const [categories, setCategories] = useState<CategoryDto[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      productService.getActiveProducts(),
      categoryService.getActiveCategories(),
    ])
      .then(([prodList, catList]) => {
        setProducts(prodList.slice(0, 4));
        setCategories(catList);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <section className="ab-hero-gradient text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-22 grid md:grid-cols-2 gap-10 items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E9D85A] text-[#183B2B] text-xs font-bold mb-4">
              <Sparkles className="w-3.5 h-3.5" /> {t('heroBadge')}
            </span>
            <h1 className="text-4xl sm:text-5xl font-serif font-bold leading-tight">
              {t('heroTitle1')} <span className="text-[#E9D85A]">{t('heroTitle2')}</span>
            </h1>
            <p className="text-white/85 mt-4 text-sm sm:text-base leading-relaxed max-w-lg">
              {t('heroDesc')}
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                to="/products"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#E9D85A] text-[#183B2B] font-bold text-sm hover:brightness-95 transition shadow-md"
              >
                {t('shopMenuBtn')} <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/orders"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/10 text-white font-semibold text-sm hover:bg-white/20 transition border border-white/20"
              >
                {t('trackOrdersBtn')}
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white/10 backdrop-blur border border-white/15 rounded-2xl p-5">
              <Leaf className="w-7 h-7 text-[#E9D85A] mb-2" />
              <h3 className="font-bold text-sm">{t('featPureTitle')}</h3>
              <p className="text-xs text-white/75 mt-1">{t('featPureDesc')}</p>
            </div>
            <div className="bg-white/10 backdrop-blur border border-white/15 rounded-2xl p-5">
              <Truck className="w-7 h-7 text-[#78B96D] mb-2" />
              <h3 className="font-bold text-sm">{t('featCodTitle')}</h3>
              <p className="text-xs text-white/75 mt-1">{t('featCodDesc')}</p>
            </div>
            <div className="col-span-2 bg-[#78B96D]/20 border border-[#78B96D]/30 rounded-2xl p-5 flex items-center gap-4">
              <ShieldCheck className="w-8 h-8 text-[#E9D85A] shrink-0" />
              <div>
                <h3 className="font-bold text-sm">{t('featRealtimeTitle')}</h3>
                <p className="text-xs text-white/80 mt-0.5">{t('featRealtimeDesc')}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {categories.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-[#183B2B]">{t('exploreCategories')}</h2>
            <Link to="/products" className="text-xs font-bold text-[#1B5E3B] hover:underline">
              {t('browseAll')}
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                to={`/products?categoryId=${cat.id}`}
                className="bg-white border border-[#1B5E3B]/10 rounded-2xl p-4 hover:border-[#1B5E3B] hover:shadow-sm transition"
              >
                <p className="font-bold text-sm text-[#1B5E3B]">{cat.name}</p>
                <p className="text-xs text-[#183B2B]/65 mt-1 line-clamp-2">{cat.description}</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-serif font-bold text-[#183B2B]">{t('freshDetoxBlends')}</h2>
            <p className="text-xs text-[#183B2B]/70 mt-0.5">{t('freshDetoxSubtitle')}</p>
          </div>
          <Link
            to="/products"
            className="px-4 py-2 rounded-xl bg-[#1B5E3B]/10 text-[#1B5E3B] text-xs font-bold hover:bg-[#1B5E3B] hover:text-white transition"
          >
            {t('viewAllProducts')}
          </Link>
        </div>

        {loading ? (
          <LoadingSpinner />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
