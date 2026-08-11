import React from 'react';
import { Star, RotateCcw, Filter, Check } from 'lucide-react';
import { Category } from '../../types';

interface FilterSidebarProps {
  categories: Category[];
  brands: string[];
  selectedCategory: string;
  selectedBrands: string[];
  minPrice: string;
  maxPrice: string;
  minRating: number | null;
  inStockOnly: boolean;
  onSelectCategory: (slug: string) => void;
  onToggleBrand: (brand: string) => void;
  onChangePrice: (min: string, max: string) => void;
  onSelectRating: (rating: number | null) => void;
  onToggleInStock: () => void;
  onResetFilters: () => void;
}

export function FilterSidebar({
  categories,
  brands,
  selectedCategory,
  selectedBrands,
  minPrice,
  maxPrice,
  minRating,
  inStockOnly,
  onSelectCategory,
  onToggleBrand,
  onChangePrice,
  onSelectRating,
  onToggleInStock,
  onResetFilters,
}: FilterSidebarProps) {
  const [localMin, setLocalMin] = React.useState(minPrice);
  const [localMax, setLocalMax] = React.useState(maxPrice);

  React.useEffect(() => {
    setLocalMin(minPrice);
    setLocalMax(maxPrice);
  }, [minPrice, maxPrice]);

  const handleApplyPrice = (e: React.FormEvent) => {
    e.preventDefault();
    onChangePrice(localMin, localMax);
  };

  return (
    <aside className="w-full bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-100">
        <div className="flex items-center gap-2 text-sm font-black text-slate-900">
          <Filter className="w-4 h-4 text-primary-600" />
          <span>Filter Products</span>
        </div>
        <button
          onClick={onResetFilters}
          className="text-xs font-bold text-slate-400 hover:text-primary-600 flex items-center gap-1 transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset</span>
        </button>
      </div>

      {/* Category Filter */}
      <div className="space-y-3">
        <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider">
          Categories
        </h4>
        <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
          <button
            onClick={() => onSelectCategory('')}
            className={`w-full text-left px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              !selectedCategory
                ? 'bg-primary-50 text-primary-700 font-extrabold'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            All Categories
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => onSelectCategory(cat.slug)}
              className={`w-full text-left px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                selectedCategory === cat.slug
                  ? 'bg-primary-50 text-primary-700 font-extrabold'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Price Range Filter */}
      <div className="space-y-3 pt-4 border-t border-slate-100">
        <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider">
          Price Range (₹)
        </h4>
        <form onSubmit={handleApplyPrice} className="space-y-2">
          <div className="flex items-center gap-2">
            <input
              type="number"
              placeholder="Min"
              value={localMin}
              onChange={(e) => setLocalMin(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold focus:ring-2 focus:ring-primary-500 focus:bg-white"
            />
            <span className="text-slate-400 text-xs font-bold">-</span>
            <input
              type="number"
              placeholder="Max"
              value={localMax}
              onChange={(e) => setLocalMax(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold focus:ring-2 focus:ring-primary-500 focus:bg-white"
            />
          </div>
          <button
            type="submit"
            className="w-full py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-all"
          >
            Apply Price
          </button>
        </form>
      </div>

      {/* Brands Multi-Select */}
      {brands.length > 0 && (
        <div className="space-y-3 pt-4 border-t border-slate-100">
          <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider">
            Brand
          </h4>
          <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
            {brands.map((brand) => {
              const isChecked = selectedBrands.includes(brand);
              return (
                <label
                  key={brand}
                  onClick={() => onToggleBrand(brand)}
                  className="flex items-center gap-2.5 cursor-pointer text-xs font-semibold text-slate-700 hover:text-slate-900 select-none"
                >
                  <div
                    className={`w-4 h-4 rounded-md border flex items-center justify-center transition-all ${
                      isChecked
                        ? 'bg-primary-600 border-primary-600 text-white'
                        : 'border-slate-300 bg-white'
                    }`}
                  >
                    {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                  </div>
                  <span>{brand}</span>
                </label>
              );
            })}
          </div>
        </div>
      )}

      {/* Customer Rating Filter */}
      <div className="space-y-3 pt-4 border-t border-slate-100">
        <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider">
          Customer Rating
        </h4>
        <div className="space-y-1.5">
          {[4, 3, 2].map((stars) => (
            <button
              key={stars}
              onClick={() => onSelectRating(minRating === stars ? null : stars)}
              className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                minRating === stars
                  ? 'bg-amber-50 text-amber-900 font-extrabold ring-1 ring-amber-400'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center gap-1.5">
                <span className="text-amber-500 font-black">{stars}★</span>
                <span>& Above</span>
              </div>
              <div className="flex gap-0.5">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`w-3 h-3 ${
                      i < stars ? 'fill-amber-400 text-amber-400' : 'text-slate-200'
                    }`}
                  />
                ))}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* In-Stock Toggle */}
      <div className="pt-4 border-t border-slate-100">
        <label
          onClick={onToggleInStock}
          className="flex items-center justify-between cursor-pointer select-none"
        >
          <span className="text-xs font-black text-slate-800">In-Stock Items Only</span>
          <div
            className={`w-10 h-6 flex items-center rounded-full p-1 transition-colors ${
              inStockOnly ? 'bg-primary-600' : 'bg-slate-200'
            }`}
          >
            <div
              className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                inStockOnly ? 'translate-x-4' : 'translate-x-0'
              }`}
            />
          </div>
        </label>
      </div>
    </aside>
  );
}
