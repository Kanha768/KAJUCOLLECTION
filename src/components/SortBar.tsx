import { ArrowUpDown } from 'lucide-react';
import { SortOption } from '../types';

interface SortBarProps {
  selectedCategory: string;
  searchQuery: string;
  sortBy: SortOption;
  onSortChange: (sort: SortOption) => void;
  resultCount: number;
  onResetFilters: () => void;
}

const SORT_OPTIONS: { id: SortOption; label: string }[] = [
  { id: 'relevance', label: 'Relevance' },
  { id: 'price_asc', label: 'Price: Low to High' },
  { id: 'price_desc', label: 'Price: High to Low' },
  { id: 'top_rated', label: 'Top Rated (4.0★ & above)' },
];

export function SortBar({
  selectedCategory,
  searchQuery,
  sortBy,
  onSortChange,
  resultCount,
  onResetFilters,
}: SortBarProps) {
  const hasFilter =
    selectedCategory.toLowerCase() !== 'all' || searchQuery.trim().length > 0;

  return (
    <section
      aria-label="Sort and filter dresses"
      className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-5 pb-3"
    >
      <div className="bg-white border border-gray-200 rounded-xl p-3.5 sm:px-5 sm:py-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <h2 className="text-base sm:text-lg font-bold text-gray-900">
            {selectedCategory.toLowerCase() === 'all'
              ? 'All Collections'
              : selectedCategory}
          </h2>
          <span className="text-xs sm:text-sm text-gray-500 tabular-nums">
            · {resultCount} {resultCount === 1 ? 'Product' : 'Products'}
          </span>
          {searchQuery.trim() && (
            <span className="text-xs font-medium text-[#9f2089]">
              for &ldquo;{searchQuery.trim()}&rdquo;
            </span>
          )}
          {hasFilter && (
            <button
              type="button"
              onClick={onResetFilters}
              className="text-xs font-semibold text-[#9f2089] hover:underline cursor-pointer ml-1"
            >
              Reset
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-gray-500 whitespace-nowrap shrink-0 mr-1">
            <ArrowUpDown className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Sort by:</span>
          </span>
          {SORT_OPTIONS.map((opt) => {
            const active = sortBy === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onSortChange(opt.id)}
                className={`px-3 py-1.5 min-h-[34px] text-xs font-semibold rounded-full border whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#fdf2fa] text-[#9f2089] border-[#9f2089]'
                    : 'bg-white text-gray-700 border-gray-300 hover:border-gray-400'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
