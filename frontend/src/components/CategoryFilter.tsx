import React from 'react';
import { Category } from '../types';

interface CategoryFilterProps {
  categories: Category[];
  selectedCategory: string;
  onSelectCategory: (categorySlug: string) => void;
  className?: string;
}

export const CategoryFilter: React.FC<CategoryFilterProps> = ({
  categories,
  selectedCategory,
  onSelectCategory,
  className = '',
}) => {
  return (
    <div className={`flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none ${className}`}>
      <button
        type="button"
        onClick={() => onSelectCategory('all')}
        className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-all whitespace-nowrap shrink-0 ${
          selectedCategory === 'all'
            ? 'bg-[#171717] text-white shadow-xs'
            : 'bg-white border border-[#E5E7EB] text-[#525252] hover:text-[#171717] hover:border-slate-300'
        }`}
      >
        All Products
      </button>

      {categories.map((cat) => {
        const isSelected = selectedCategory.toLowerCase() === cat.name.toLowerCase() || selectedCategory.toLowerCase() === cat.slug.toLowerCase();
        return (
          <button
            key={cat.id}
            type="button"
            onClick={() => onSelectCategory(cat.name)}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-all whitespace-nowrap shrink-0 ${
              isSelected
                ? 'bg-[#171717] text-white shadow-xs'
                : 'bg-white border border-[#E5E7EB] text-[#525252] hover:text-[#171717] hover:border-slate-300'
            }`}
          >
            {cat.name}
          </button>
        );
      })}
    </div>
  );
};
