import React, { useEffect, useState } from 'react';
import { Product, Category } from '../types';
import { api } from '../services/api';
import { ProductCard } from '../components/ProductCard';
import { Button } from '../components/Button';
import { LoadingState } from '../components/LoadingState';
import { ErrorMessage } from '../components/ErrorMessage';
import { ArrowRight, ShieldCheck, Truck, RefreshCw } from 'lucide-react';

interface HomeProps {
  onNavigate: (path: string) => void;
  onViewDetails: (productId: string | number) => void;
}

export const Home: React.FC<HomeProps> = ({ onNavigate, onViewDetails }) => {
  const [recentProducts, setRecentProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const catRes = await api.getCategories();
      setCategories(catRes);

      const savedIds: (string | number)[] = JSON.parse(
        localStorage.getItem('smartcart_recently_viewed') || '[]'
      );

      const products = await Promise.all(
        savedIds.map(async (id) => {
          try {
            return await api.getProductById(id);
          } catch {
            return null;
          }
        })
      );

      setRecentProducts(
        products.filter((product): product is Product => product !== null)
      );

    } catch (err: any) {
      setError(err.message || 'Failed to retrieve catalog data from Go REST API.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  return (
    <div className="w-full">
      {/* 1. Minimal Clean Hero Section */}
      <section className="border-b border-[#E5E7EB] bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
          <div className="max-w-2xl">
            <span className="text-xs uppercase tracking-widest text-[#6B7280] font-semibold">
              Essential Objects & Hardware
            </span>
            <h1 className="mt-3 text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#171717] leading-[1.15] text-balance">
              Designed for daily focus and quiet performance.
            </h1>
            <p className="mt-4 text-base text-[#525252] leading-relaxed">
              SmartCart curates tactile workspace pieces, analog instruments, and acoustic studio equipment crafted from solid materials.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button
                variant="primary"
                size="lg"
                onClick={() => onNavigate('/products')}
                rightIcon={<ArrowRight className="w-4 h-4" />}
              >
                Explore Products
              </Button>
              <Button
                variant="outline"
                size="lg"
                onClick={() => onNavigate('/products?category=Workspaces')}
              >
                Workspace Collection
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Featured Categories Section */}
      <section className="py-12 border-b border-[#E5E7EB]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-base font-semibold text-[#171717]">Browse by Collection</h2>
            <button
              onClick={() => onNavigate('/products')}
              className="text-xs font-medium text-slate-600 hover:text-slate-900 transition-colors inline-flex items-center gap-1"
            >
              View full catalog
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {categories.map((cat) => (
              <div
                key={cat.id}
                onClick={() => onNavigate(`/products?category=${encodeURIComponent(cat.name)}`)}
                className="group p-5 bg-white border border-[#E5E7EB] rounded-xl hover:border-slate-300 hover:shadow-sm transition-all duration-150 cursor-pointer"
              >
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm font-semibold text-[#171717] group-hover:text-slate-800 transition-colors">
                    {cat.name}
                  </h3>
                  <span className="text-[11px] text-[#6B7280] font-mono tabular-nums">
                    {cat.itemCount} items
                  </span>
                </div>
                <p className="text-xs text-[#6B7280] line-clamp-2 leading-relaxed">
                  {cat.description || 'Precision crafted objects for your collection.'}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Recently Viewed Products Section */}
      <section className="py-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-8">
          <div>
            <span className="text-xs uppercase tracking-wider text-[#6B7280] font-semibold">
              Your Browsing History
            </span>
            <h2 className="text-2xl font-bold tracking-tight text-[#171717] mt-1">
              Recently Viewed Products
            </h2>
          </div>

          <button
            onClick={() => onNavigate('/products')}
            className="text-xs font-semibold text-slate-900 hover:text-slate-600 transition-colors hidden sm:inline-flex items-center gap-1.5"
          >
            All Products
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {isLoading ? (
          <LoadingState count={4} />
        ) : error ? (
          <ErrorMessage
            message={error}
            onRetry={loadData}
          />
        ) : recentProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {recentProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onViewDetails={onViewDetails}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 border border-dashed border-[#E5E7EB] rounded-xl">
            <h3 className="text-base font-semibold text-[#171717]">
              No recently viewed products
            </h3>
            <p className="text-sm text-[#6B7280] mt-2">
              Explore our collection and the products you view will appear here.
            </p>
            <Button
              variant="primary"
              size="md"
              onClick={() => onNavigate('/products')}
              rightIcon={<ArrowRight className="w-4 h-4" />}
            >
              Explore Products
            </Button>
          </div>
        )}
      </section>

      {/* 4. Small Minimal Promotional / Craftsmanship Section */}
      <section className="border-t border-[#E5E7EB] bg-white py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="flex items-start gap-4">
              <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-700 shrink-0">
                <ShieldCheck className="w-5 h-5 stroke-[1.75]" />
              </div>
              <div>
                <h4 className="text-sm font-semibold text-[#171717]">Architectural Integrity</h4>
                <p className="text-xs text-[#6B7280] mt-1 leading-relaxed">
                  Every product is evaluated for material longevity, serviceability, and tactile feedback.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-700 shrink-0">
                <Truck className="w-5 h-5 stroke-[1.75]" />
              </div>
              <div>
                <h4 className="text-sm font-semibold text-[#171717]">Careful Logistics</h4>
                <p className="text-xs text-[#6B7280] mt-1 leading-relaxed">
                  Plastic-free unbleached cardboard packaging with molded pulp protection and carbon-neutral transit.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-700 shrink-0">
                <RefreshCw className="w-5 h-5 stroke-[1.75]" />
              </div>
              <div>
                <h4 className="text-sm font-semibold text-[#171717]">30-Day Evaluation</h4>
                <p className="text-xs text-[#6B7280] mt-1 leading-relaxed">
                  Experience our objects in your workspace. Hassle-free returns with prepaid return shipping labels.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};