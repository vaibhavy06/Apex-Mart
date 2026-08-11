import React from 'react';
import { Link } from 'react-router-dom';
import { Laptop, Smartphone, Headphones, Shirt, Footprints, Home, Sparkles, Flame } from 'lucide-react';
import { Category } from '../../types';

interface CategoryBarProps {
  categories?: Category[];
  selectedCategory?: string;
  onSelectCategory?: (slug: string) => void;
}

export function CategoryBar({ categories, selectedCategory, onSelectCategory }: CategoryBarProps) {
  const getIcon = (slug: string) => {
    switch (slug) {
      case 'electronics':
      case 'laptops':
        return <Laptop className="w-4 h-4" />;
      case 'smartphones':
        return <Smartphone className="w-4 h-4" />;
      case 'audio':
        return <Headphones className="w-4 h-4" />;
      case 'fashion':
        return <Shirt className="w-4 h-4" />;
      case 'footwear':
        return <Footprints className="w-4 h-4" />;
      case 'home-kitchen':
        return <Home className="w-4 h-4" />;
      default:
        return <Sparkles className="w-4 h-4" />;
    }
  };

  return (
    <div className="w-full bg-white border-b border-slate-200/80 py-3 shadow-2xs overflow-x-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center gap-2 min-w-max">
        <button
          onClick={() => onSelectCategory?.('')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            !selectedCategory
              ? 'bg-primary-600 text-white shadow-sm shadow-primary-500/20'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200/80'
          }`}
        >
          <Flame className="w-4 h-4 text-amber-400" />
          <span>All Categories</span>
        </button>

        {categories?.map((cat) => (
          <button
            key={cat.id}
            onClick={() => onSelectCategory?.(cat.slug)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              selectedCategory === cat.slug
                ? 'bg-primary-600 text-white shadow-sm shadow-primary-500/20'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200/80'
            }`}
          >
            {getIcon(cat.slug)}
            <span>{cat.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
