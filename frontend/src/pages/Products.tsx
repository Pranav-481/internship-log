import React, { useEffect, useState } from 'react';
import { Product, Category } from '../types';
import { api, ProductQueryParams } from '../services/api';
import { SearchBar } from '../components/SearchBar';
import { CategoryFilter } from '../components/CategoryFilter';
import { ProductGrid } from '../components/ProductGrid';
import { LoadingState } from '../components/LoadingState';
import { ErrorMessage } from '../components/ErrorMessage';
import {
  SlidersHorizontal,
  ChevronDown,
  X,
  ArrowUpDown,
  Check,
} from 'lucide-react';

interface ProductsPageProps {
  initialCategory?: string;
  initialSearch?: string;
  onViewDetails: (productId: string | number) => void;
}

type SortOption =
  | 'featured'
  | 'price_asc'
  | 'price_desc'
  | 'name'
  | 'newest';

export const Products: React.FC<ProductsPageProps> = ({
  initialCategory = 'all',
  initialSearch = '',
  onViewDetails,
}) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);

  const [selectedCategory, setSelectedCategory] =
    useState<string>(initialCategory);

  const [searchTerm, setSearchTerm] =
    useState<string>(initialSearch);

  const [minPrice, setMinPrice] = useState<string>('');
  const [maxPrice, setMaxPrice] = useState<string>('');

  const [draftCategory, setDraftCategory] =
    useState<string>(initialCategory);

  const [draftMinPrice, setDraftMinPrice] =
    useState<string>('');

  const [draftMaxPrice, setDraftMaxPrice] =
    useState<string>('');

  const [sortOption, setSortOption] =
    useState<SortOption>('featured');

  const [isFilterOpen, setIsFilterOpen] =
    useState<boolean>(false);

  const [isLoading, setIsLoading] =
    useState<boolean>(true);

  const [error, setError] =
    useState<string | null>(null);

  const [filterError, setFilterError] =
    useState<string | null>(null);

  // Load Categories
  useEffect(() => {
    api.getCategories()
      .then(setCategories)
      .catch((e) =>
        console.warn('Categories API fetch failed', e)
      );
  }, []);

  // Fetch Products
  const fetchProducts = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const params: ProductQueryParams = {
        category: selectedCategory,
        search: searchTerm,
        sort: sortOption,
        minPrice: minPrice ? Number(minPrice) : undefined,
        maxPrice: maxPrice ? Number(maxPrice) : undefined,
      };

      const res = await api.getProducts(params);
      setProducts(res.products);
    } catch (err: any) {
      setError(
        err.message || 'Failed to fetch products from backend API.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [
    selectedCategory,
    searchTerm,
    minPrice,
    maxPrice,
    sortOption,
  ]);

  // Open Filter Panel
  const handleOpenFilter = () => {
    setDraftCategory(selectedCategory);
    setDraftMinPrice(minPrice);
    setDraftMaxPrice(maxPrice);
    setFilterError(null);
    setIsFilterOpen(!isFilterOpen);
  };

  // Apply Filters
  const handleApplyFilters = () => {
    if (
      draftMinPrice !== '' &&
      Number(draftMinPrice) < 0
    ) {
      setFilterError('Minimum price cannot be negative.');
      return;
    }

    if (
      draftMaxPrice !== '' &&
      Number(draftMaxPrice) < 0
    ) {
      setFilterError('Maximum price cannot be negative.');
      return;
    }

    if (
      draftMinPrice !== '' &&
      draftMaxPrice !== '' &&
      Number(draftMinPrice) > Number(draftMaxPrice)
    ) {
      setFilterError(
        'Minimum price cannot be greater than maximum price.'
      );
      return;
    }

    setSelectedCategory(draftCategory);
    setMinPrice(draftMinPrice);
    setMaxPrice(draftMaxPrice);

    setFilterError(null);
    setIsFilterOpen(false);
  };

  // Clear All Filters
  const handleResetFilters = () => {
    setSelectedCategory('all');
    setDraftCategory('all');

    setMinPrice('');
    setMaxPrice('');

    setDraftMinPrice('');
    setDraftMaxPrice('');

    setFilterError(null);
    setIsFilterOpen(false);
  };

  // Remove Individual Category Filter
  const removeCategoryFilter = () => {
    setSelectedCategory('all');
    setDraftCategory('all');
  };

  // Remove Individual Price Filter
  const removePriceFilter = () => {
    setMinPrice('');
    setMaxPrice('');

    setDraftMinPrice('');
    setDraftMaxPrice('');
  };

  const activeFilterCount = [
    selectedCategory !== 'all',
    minPrice !== '',
    maxPrice !== '',
  ].filter(Boolean).length;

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

      {/* Professional Product Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-5 border-b border-[#E5E7EB]">

        {/* Product Count */}
        <div>
          <p className="text-xs text-slate-500 mt-1">
            Explore our collection
          </p>
        </div>

        {/* Filter and Sort Controls */}
        <div className="flex items-center gap-2">

          {/* Filter Button */}
          <button
            type="button"
            onClick={handleOpenFilter}
            className={`relative flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl border text-sm font-medium shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md active:scale-95 ${isFilterOpen
              ? 'bg-slate-900 text-white border-slate-900'
              : 'bg-white text-slate-700 border-[#E5E7EB] hover:border-slate-400'
              }`}
          >
            <SlidersHorizontal className="w-4 h-4" />

            Filter

            {activeFilterCount > 0 && (
              <span className="flex items-center justify-center w-5 h-5 rounded-full bg-slate-900 text-white text-xs font-bold">
                {activeFilterCount}
              </span>
            )}

          </button>

          {/* Sort Dropdown */}
          <div className="relative flex items-center border border-[#E5E7EB] rounded-xl bg-white shadow-sm hover:border-slate-400 hover:-translate-y-0.5 hover:shadow-md transition-all duration-200">
            <ArrowUpDown className="w-4 h-4 text-slate-500 ml-3 shrink-0" />

            <select
              aria-label="Sort products"
              value={sortOption}
              onChange={(e) =>
                setSortOption(e.target.value as SortOption)
              }
              className="appearance-none bg-transparent text-xs font-medium text-slate-700 pl-2 pr-8 py-2 focus:outline-none cursor-pointer"
            >
              <option value="featured">Featured</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="name">Name: A–Z</option>
              <option value="newest">Newest Arrivals</option>
            </select>

            <ChevronDown className="w-3.5 h-3.5 text-slate-500 absolute right-2.5 pointer-events-none" />

          </div>

        </div>
      </div>

      {/* Active Filter Chips */}
      {
        activeFilterCount > 0 && (
          <div className="flex flex-wrap items-center gap-2 py-4">

            <span className="text-xs font-semibold text-slate-500 mr-1">
              Active Filters:
            </span>

            {selectedCategory !== 'all' && (
              <button
                type="button"
                onClick={removeCategoryFilter}
                className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-100 border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-200 transition-colors"
              >
                {selectedCategory}
                <X className="w-3 h-3" />
              </button>
            )}

            {(minPrice !== '' || maxPrice !== '') && (
              <button
                type="button"
                onClick={removePriceFilter}
                className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-100 border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-200 transition-colors"
              >
                ₹{minPrice || '0'} – ₹{maxPrice || 'Any'}
                <X className="w-3 h-3" />
              </button>
            )}

            <button
              type="button"
              onClick={handleResetFilters}
              className="text-xs font-semibold text-slate-600 hover:text-black underline underline-offset-4 ml-1"
            >
              Clear All
            </button>

          </div>
        )
      }

      {/* Filter Dropdown Panel */}
      {
        isFilterOpen && (
          <div className="mt-5 mb-6 bg-white border border-[#E5E7EB] rounded-xl shadow-lg overflow-hidden">

            {/* Panel Header */}
            <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-[#E5E7EB]">

              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Filter Products
                </h2>

                <p className="text-xs text-slate-500 mt-1">
                  Refine your product search
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsFilterOpen(false)}
                className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 transition-colors"
                aria-label="Close filters"
              >
                <X className="w-5 h-5" />
              </button>

            </div>

            <div className="p-5 sm:p-6">

              {/* Category Filter */}
              <div className="mb-7">

                <h3 className="text-sm font-semibold text-slate-800 mb-3">
                  Category
                </h3>

                <CategoryFilter
                  categories={categories}
                  selectedCategory={draftCategory}
                  onSelectCategory={setDraftCategory}
                />

              </div>

              <div className="border-t border-[#E5E7EB] my-6" />

              {/* Price Range */}
              <div>

                <h3 className="text-sm font-semibold text-slate-800 mb-4">
                  Price Range
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                  {/* Minimum Price */}
                  <div className="flex flex-col gap-1.5">

                    <label
                      htmlFor="min-price"
                      className="text-xs font-medium text-slate-500"
                    >
                      Minimum Price (₹)
                    </label>

                    <input
                      id="min-price"
                      type="number"
                      min="0"
                      placeholder="Enter minimum price"
                      value={draftMinPrice}
                      onChange={(e) => setDraftMinPrice(e.target.value)}
                      className="w-full text-sm bg-white border border-[#E5E7EB] rounded-lg px-3 py-2.5 text-slate-800 focus:outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-100 transition-all"
                    />

                  </div>

                  {/* Maximum Price */}
                  <div className="flex flex-col gap-1.5">

                    <label
                      htmlFor="max-price"
                      className="text-xs font-medium text-slate-500"
                    >
                      Maximum Price (₹)
                    </label>

                    <input
                      id="max-price"
                      type="number"
                      min="0"
                      placeholder="Enter maximum price"
                      value={draftMaxPrice}
                      onChange={(e) => setDraftMaxPrice(e.target.value)}
                      className="w-full text-sm bg-white border border-[#E5E7EB] rounded-lg px-3 py-2.5 text-slate-800 focus:outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-100 transition-all"
                    />

                  </div>

                </div>

              </div>

              {/* Validation Error */}
              {filterError && (
                <p className="text-sm text-red-600 mt-4">
                  {filterError}
                </p>
              )}

            </div>

            {/* Filter Footer */}
            <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3 px-5 sm:px-6 py-4 bg-slate-50 border-t border-[#E5E7EB]">

              <button
                type="button"
                onClick={handleResetFilters}
                className="text-sm font-medium text-slate-600 hover:text-black transition-colors"
              >
                Clear All Filters
              </button>

              <button
                type="button"
                onClick={handleApplyFilters}
                className="flex items-center justify-center gap-2 px-6 py-2.5 bg-slate-900 text-white text-sm font-semibold rounded-lg hover:bg-slate-700 transition-colors"
              >
                <Check className="w-4 h-4" />
                Apply Filters
              </button>

            </div>

          </div>
        )
      }

      {/* Main Content Area */}
      <div className="mt-6">

        {isLoading ? (
          <LoadingState
            count={8}
            message="Fetching catalog from REST API..."
          />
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

    </div >
  );
};
