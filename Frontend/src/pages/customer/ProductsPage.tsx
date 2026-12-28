import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Droplets } from 'lucide-react';
import { productService, type ProductSearchParams } from '../../services/productService';
import { categoryService } from '../../services/categoryService';
import { ProductCard } from '../../components/common/ProductCard';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { EmptyState } from '../../components/common/EmptyState';
import { useSettings } from '../../hooks/useSettings';
import type { CategoryDto, ProductDto } from '../../types';

export function ProductsPage() {
  const { t } = useSettings();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategory = searchParams.get('categoryId') || '';

  const [keyword, setKeyword] = useState('');
  const [categoryId, setCategoryId] = useState(initialCategory);
  const [categories, setCategories] = useState<CategoryDto[]>([]);
  const [products, setProducts] = useState<ProductDto[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    categoryService.getActiveCategories().then(setCategories).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const params: ProductSearchParams = {};
    if (keyword.trim()) params.keyword = keyword.trim();
    if (categoryId) params.categoryId = Number(categoryId);

    productService
      .getActiveProducts(params)
      .then(setProducts)
      .finally(() => setLoading(false));
  }, [keyword, categoryId]);

  const handleCategorySelect = (nextId: string) => {
    setCategoryId(nextId);
    if (nextId) {
      setSearchParams({ categoryId: nextId });
    } else {
      setSearchParams({});
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-serif font-bold text-[#183B2B]">{t('menuTitle')}</h1>
          <p className="text-sm text-[#183B2B]/70 mt-1">{t('menuSubtitle')}</p>
        </div>

        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-[#1B5E3B]/60 absolute left-3.5 top-3" />
          <input
            type="text"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder={t('searchPlaceholder')}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#1B5E3B]/20 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#1B5E3B]"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-8">
        <button
          type="button"
          onClick={() => handleCategorySelect('')}
          className={`px-4 py-2 rounded-full text-xs font-bold transition ${
            !categoryId
              ? 'bg-[#1B5E3B] text-white shadow-sm'
              : 'bg-white text-[#183B2B] border border-[#1B5E3B]/15 hover:border-[#1B5E3B]'
          }`}
        >
          {t('allBlends')}
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => handleCategorySelect(String(cat.id))}
            className={`px-4 py-2 rounded-full text-xs font-bold transition ${
              String(categoryId) === String(cat.id)
                ? 'bg-[#1B5E3B] text-white shadow-sm'
                : 'bg-white text-[#183B2B] border border-[#1B5E3B]/15 hover:border-[#1B5E3B]'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : products.length === 0 ? (
        <EmptyState
          icon={Droplets}
          title={t('noMatchingProducts')}
          description={t('noMatchingProductsDesc')}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
