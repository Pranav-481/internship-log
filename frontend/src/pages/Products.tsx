import React, { useEffect, useState } from 'react';
import { Product, Category } from '../types';
import { api, ProductQueryParams } from '../services/api';
import { SearchBar } from '../components/SearchBar';
import { CategoryFilter } from '../components/CategoryFilter';
import { ProductGrid } from '../components/ProductGrid';
import { LoadingState } from '../components/LoadingState';
import { ErrorMessage } from '../components/ErrorMessage';
import { ArrowUpDown } from 'lucide-react';

interface ProductsPageProps {
  initialCategory?: string;
  initialSearch?: string;
  onViewDetails: (productId: string | number) => void;
}

export const Products: React.FC<ProductsPageProps> = ({
  initialCategory = 'all',
  initialSearch = '',
  onViewDetails,
}) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory);
  const [searchTerm, setSearchTerm] = useState<string>(initialSearch);
  const [sortOption, setSortOption] = useState<'featured' | 'price_asc' | 'price_desc' | 'name'>('featured');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Load Categories once
  useEffect(() => {
    api.getCategories()
      .then(setCategories)
      .catch((e) => console.warn('Categories API fetch failed', e));
  }, []);

  // Fetch Products whenever filters change
  const fetchProducts = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const params: ProductQueryParams = {
        category: selectedCategory,
        search: searchTerm,
        sort: sortOption,
      };
      const res = await api.getProducts(params);
      setProducts(res.products);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch products from backend API.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [selectedCategory, searchTerm, sortOption]);

  const handleResetFilters = () => {
    setSelectedCategory('all');
    setSearchTerm('');
    setSortOption('featured');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-[#E5E7EB]">
        <div>
          <span className="text-xs font-semibold text-[#6B7280] uppercase tracking-wider">
            SmartCart Catalog
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#171717] mt-1">
            Browse Products
          </h1>
          <p className="text-xs sm:text-sm text-[#6B7280] mt-1">
            Showing precision objects and curated everyday tools.
          </p>
        </div>

        {/* Search Bar */}
        <SearchBar
          value={searchTerm}
          onChange={setSearchTerm}
          placeholder="Search products by name or category..."
          className="w-full md:w-80"
        />
      </div>

      {/* Filter and Sort Control Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-5 border-b border-[#E5E7EB] mb-8">
        <CategoryFilter
          categories={categories}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
        />

        {/* Sort Selector */}
        <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
          <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
          <label htmlFor="sort-select" className="text-xs font-medium text-slate-600">
            Sort:
          </label>
          <select
            id="sort-select"
            value={sortOption}
            onChange={(e) => setSortOption(e.target.value as any)}
            className="text-xs font-medium bg-white border border-[#E5E7EB] rounded-lg px-2.5 py-1.5 text-slate-800 focus:outline-none focus:border-slate-900 transition-colors cursor-pointer"
          >
            <option value="featured">Featured</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="name">Alphabetical</option>
          </select>
        </div>
      </div>

      {/* Main Content Area */}
      {isLoading ? (
        <LoadingState count={8} message="Fetching catalog from REST API..." />
      ) : error ? (
        <ErrorMessage
          title="Catalog Retrieval Error"
          message={error}
          onRetry={fetchProducts}
        />
      ) : (
        <ProductGrid
          products={products}
          onViewDetails={onViewDetails}
          onResetFilters={handleResetFilters}
        />
      )}
    </div>
  );
};
