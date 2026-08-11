import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { catalogService, ProductQueryParams } from '../services/catalog.service';
import { Product, Category } from '../types';
import { ProductCard } from '../components/catalog/ProductCard';
import { CategoryBar } from '../components/catalog/CategoryBar';
import { FilterSidebar } from '../components/catalog/FilterSidebar';
import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';
import { Search, SlidersHorizontal, X, ArrowUpDown, ChevronLeft, ChevronRight, PackageSearch } from 'lucide-react';

export function ProductListPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  // Filter states
  const categoryParam = searchParams.get('category') || '';
  const searchParam = searchParams.get('search') || '';
  const brandParam = searchParams.get('brand') || '';
  const minPriceParam = searchParams.get('minPrice') || '';
  const maxPriceParam = searchParams.get('maxPrice') || '';
  const ratingParam = searchParams.get('minRating') || '';
  const inStockParam = searchParams.get('inStock') === 'true';
  const sortByParam = (searchParams.get('sortBy') as any) || 'featured';
  const pageParam = parseInt(searchParams.get('page') || '1', 10);

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [filterOptions, setFilterOptions] = useState<{ brands: string[]; minPrice: number; maxPrice: number }>({
    brands: [],
    minPrice: 0,
    maxPrice: 200000,
  });
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 12, totalPages: 1 });
  const [isLoading, setIsLoading] = useState(true);
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

  // Fetch Categories & Filter Options once
  useEffect(() => {
    catalogService.getCategories().then((res) => {
      if (res.success) setCategories(res.data);
    });
    catalogService.getFilterOptions(categoryParam).then((res) => {
      if (res.success) setFilterOptions(res.data);
    });
  }, [categoryParam]);

  // Fetch Products whenever search params change
  useEffect(() => {
    setIsLoading(true);
    const query: ProductQueryParams = {
      page: pageParam,
      limit: 12,
      category: categoryParam || undefined,
      search: searchParam || undefined,
      brand: brandParam || undefined,
      minPrice: minPriceParam ? parseFloat(minPriceParam) : undefined,
      maxPrice: maxPriceParam ? parseFloat(maxPriceParam) : undefined,
      minRating: ratingParam ? parseFloat(ratingParam) : undefined,
      inStock: inStockParam || undefined,
      sortBy: sortByParam,
    };

    catalogService.getProducts(query).then((res) => {
      if (res.success) {
        setProducts(res.data);
        if (res.pagination) setPagination(res.pagination);
      }
    }).finally(() => {
      setIsLoading(false);
    });
  }, [searchParams]);

  const updateParam = (key: string, value: string | null) => {
    const newParams = new URLSearchParams(searchParams);
    if (value === null || value === '') {
      newParams.delete(key);
    } else {
      newParams.set(key, value);
    }
    newParams.set('page', '1'); // reset to page 1 on filter change
    setSearchParams(newParams);
  };

  const handleToggleBrand = (brand: string) => {
    const currentBrands = brandParam ? brandParam.split(',') : [];
    let updated: string[];
    if (currentBrands.includes(brand)) {
      updated = currentBrands.filter((b) => b !== brand);
    } else {
      updated = [...currentBrands, brand];
    }
    updateParam('brand', updated.length > 0 ? updated.join(',') : null);
  };

  const handleResetFilters = () => {
    setSearchParams(new URLSearchParams());
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      {/* Category Pills Bar */}
      <CategoryBar
        categories={categories}
        selectedCategory={categoryParam}
        onSelectCategory={(slug) => updateParam('category', slug || null)}
      />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Top Header & Sort Bar */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-white rounded-3xl p-5 border border-slate-200 shadow-sm">
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 flex items-center gap-2">
              {searchParam ? (
                <>Search Results for <span className="text-primary-600">"{searchParam}"</span></>
              ) : categoryParam ? (
                <span className="capitalize">{categoryParam.replace('-', ' ')} Catalog</span>
              ) : (
                'All Flagship Products'
              )}
            </h1>
            <p className="text-xs text-slate-500 font-semibold mt-0.5">
              Showing {products.length} of {pagination.total} products available
            </p>
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-end">
            {/* Mobile Filter Trigger */}
            <button
              onClick={() => setIsMobileFilterOpen(!isMobileFilterOpen)}
              className="lg:hidden flex items-center gap-2 px-4 py-2.5 bg-slate-100 rounded-xl text-xs font-bold text-slate-800"
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span>Filters</span>
            </button>

            {/* Sort Dropdown */}
            <div className="flex items-center gap-2">
              <ArrowUpDown className="w-4 h-4 text-slate-400 hidden sm:block" />
              <span className="text-xs font-bold text-slate-500 hidden sm:inline">Sort:</span>
              <select
                value={sortByParam}
                onChange={(e) => updateParam('sortBy', e.target.value)}
                className="px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="featured">Featured & Recommended</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating">Highest Rated</option>
                <option value="newest">Newest Arrivals</option>
              </select>
            </div>
          </div>
        </div>

        {/* Active Filter Pills */}
        {(categoryParam || searchParam || brandParam || minPriceParam || maxPriceParam || ratingParam || inStockParam) && (
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="text-xs font-bold text-slate-400">Active Filters:</span>
            {categoryParam && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-50 text-primary-700 text-xs font-bold border border-primary-200">
                Category: {categoryParam}
                <button onClick={() => updateParam('category', null)}><X className="w-3.5 h-3.5" /></button>
              </span>
            )}
            {searchParam && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-50 text-primary-700 text-xs font-bold border border-primary-200">
                Search: {searchParam}
                <button onClick={() => updateParam('search', null)}><X className="w-3.5 h-3.5" /></button>
              </span>
            )}
            {brandParam && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-50 text-primary-700 text-xs font-bold border border-primary-200">
                Brand: {brandParam}
                <button onClick={() => updateParam('brand', null)}><X className="w-3.5 h-3.5" /></button>
              </span>
            )}
            {(minPriceParam || maxPriceParam) && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-50 text-primary-700 text-xs font-bold border border-primary-200">
                Price: ₹{minPriceParam || 0} - ₹{maxPriceParam || 'Max'}
                <button onClick={() => { updateParam('minPrice', null); updateParam('maxPrice', null); }}><X className="w-3.5 h-3.5" /></button>
              </span>
            )}
            {ratingParam && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 text-amber-800 text-xs font-bold border border-amber-200">
                {ratingParam}★ & Above
                <button onClick={() => updateParam('minRating', null)}><X className="w-3.5 h-3.5" /></button>
              </span>
            )}
            {inStockParam && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-bold border border-emerald-200">
                In Stock Only
                <button onClick={() => updateParam('inStock', null)}><X className="w-3.5 h-3.5" /></button>
              </span>
            )}
            <button
              onClick={handleResetFilters}
              className="text-xs font-bold text-red-600 hover:underline ml-2"
            >
              Clear All
            </button>
          </div>
        )}

        {/* 2-Column Catalog Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
          {/* Left Facet Filter Sidebar (Desktop) */}
          <div className="hidden lg:block lg:col-span-1 sticky top-28">
            <FilterSidebar
              categories={categories}
              brands={filterOptions.brands}
              selectedCategory={categoryParam}
              selectedBrands={brandParam ? brandParam.split(',') : []}
              minPrice={minPriceParam}
              maxPrice={maxPriceParam}
              minRating={ratingParam ? parseFloat(ratingParam) : null}
              inStockOnly={inStockParam}
              onSelectCategory={(slug) => updateParam('category', slug || null)}
              onToggleBrand={handleToggleBrand}
              onChangePrice={(min, max) => {
                updateParam('minPrice', min || null);
                updateParam('maxPrice', max || null);
              }}
              onSelectRating={(r) => updateParam('minRating', r ? r.toString() : null)}
              onToggleInStock={() => updateParam('inStock', inStockParam ? null : 'true')}
              onResetFilters={handleResetFilters}
            />
          </div>

          {/* Right Products Grid */}
          <div className="lg:col-span-3 space-y-6">
            {isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="bg-white rounded-3xl p-4 border border-slate-200 space-y-4 animate-pulse">
                    <div className="aspect-square bg-slate-200 rounded-2xl"></div>
                    <div className="h-4 bg-slate-200 rounded w-3/4"></div>
                    <div className="h-4 bg-slate-200 rounded w-1/2"></div>
                  </div>
                ))}
              </div>
            ) : products.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            ) : (
              /* Empty Search / Filter State */
              <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 space-y-4">
                <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400 mx-auto">
                  <PackageSearch className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold text-slate-900">No matching products found</h3>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  Try clearing some of your active filters or searching with different keywords.
                </p>
                <button
                  onClick={handleResetFilters}
                  className="btn-primary py-2.5 px-6 text-xs font-bold"
                >
                  Reset All Filters
                </button>
              </div>
            )}

            {/* Pagination Controls */}
            {pagination.totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 pt-6">
                <button
                  disabled={pagination.page <= 1}
                  onClick={() => updateParam('page', (pagination.page - 1).toString())}
                  className="p-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                {[...Array(pagination.totalPages)].map((_, i) => {
                  const pageNum = i + 1;
                  return (
                    <button
                      key={pageNum}
                      onClick={() => updateParam('page', pageNum.toString())}
                      className={`w-9 h-9 rounded-xl text-xs font-bold transition-all ${
                        pagination.page === pageNum
                          ? 'bg-primary-600 text-white shadow-sm'
                          : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}

                <button
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() => updateParam('page', (pagination.page + 1).toString())}
                  className="p-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
