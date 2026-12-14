import { LayoutGrid } from 'lucide-react';
import { Category } from '../types';
import { ResilientImage } from './ResilientImage';

interface CategoryFilterBarProps {
  categories: Category[];
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
}

export function CategoryFilterBar({
  categories,
  selectedCategory,
  onSelectCategory,
}: CategoryFilterBarProps) {
  const isAll = selectedCategory.toLowerCase() === 'all';

  return (
    <nav
      aria-label="Dress categories"
      className="bg-white border-b border-gray-200"
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-3">
        <div className="flex items-start gap-4 sm:gap-6 overflow-x-auto no-scrollbar">
          {/* All Collections */}
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onSelectCategory('all');
            }}
            className="flex flex-col items-center gap-1.5 min-w-[72px] shrink-0 group cursor-pointer focus-visible:outline-none"
          >
            <span
              className={`w-13 h-13 sm:w-14 sm:h-14 rounded-full flex items-center justify-center transition-all ${
                isAll
                  ? 'bg-[#fdf2fa] text-[#9f2089] ring-2 ring-[#9f2089] ring-offset-2'
                  : 'bg-[#F5F5F7] text-gray-600 border border-gray-200 group-hover:border-[#9f2089]/50'
              }`}
            >
              <LayoutGrid className="w-6 h-6" aria-hidden="true" />
            </span>
            <span
              className={`text-xs text-center leading-tight whitespace-nowrap ${
                isAll
                  ? 'font-bold text-[#9f2089]'
                  : 'font-medium text-gray-700 group-hover:text-[#9f2089]'
              }`}
            >
              All Collections
            </span>
          </a>

          {/* Firestore Categories */}
          {categories.map((cat) => {
            const active =
              selectedCategory.trim().toLowerCase() ===
              cat.name.trim().toLowerCase();

            return (
              <a
                key={cat.id}
                href={`/?category=${encodeURIComponent(cat.name)}`}
                onClick={(e) => {
                  e.preventDefault();
                  onSelectCategory(cat.name);
                }}
                className="flex flex-col items-center gap-1.5 min-w-[72px] max-w-[92px] shrink-0 group cursor-pointer focus-visible:outline-none"
              >
                <span
                  className={`w-13 h-13 sm:w-14 sm:h-14 rounded-full overflow-hidden bg-[#F5F5F7] transition-all ${
                    active
                      ? 'ring-2 ring-[#9f2089] ring-offset-2'
                      : 'border border-gray-200 group-hover:border-[#9f2089]/50'
                  }`}
                >
                  <ResilientImage
                    src={cat.imageUrl}
                    alt={`${cat.name} women's dress collection`}
                    fallbackLabel={cat.name}
                    className="w-full h-full object-cover"
                  />
                </span>
                <span
                  className={`text-xs text-center leading-tight line-clamp-1 max-w-[88px] ${
                    active
                      ? 'font-bold text-[#9f2089]'
                      : 'font-medium text-gray-700 group-hover:text-[#9f2089]'
                  }`}
                >
                  {cat.name}
                </span>
              </a>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
