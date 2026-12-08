import { useEffect, useState } from 'react';
import { Heart, ShoppingCart, Trash2, X } from 'lucide-react';
import { DRESS_SIZES, DressSize, Product } from '../types';
import {
  calculateDiscountPercent,
  formatINR,
  isProductOutOfStock,
} from '../utils/format';
import { ResilientImage } from './ResilientImage';

interface WishlistDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: Product[];
  onRemoveFromWishlist: (productId: string) => void;
  onMoveToBag: (product: Product, size: DressSize) => void;
  onRequestSize: (product: Product) => void;
}

export function WishlistDrawer({
  isOpen,
  onClose,
  items,
  onRemoveFromWishlist,
  onMoveToBag,
  onRequestSize,
}: WishlistDrawerProps) {
  const [selectedSizes, setSelectedSizes] = useState<
    Record<string, DressSize | undefined>
  >({});

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="wishlist-drawer-title"
    >
      <div
        className="w-full max-w-md bg-[#F5F5F7] h-full flex flex-col shadow-2xl border-l border-gray-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 bg-white border-b border-gray-200 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Heart className="w-5 h-5 text-[#9f2089] fill-[#9f2089]" aria-hidden="true" />
            <h2
              id="wishlist-drawer-title"
              className="text-lg font-bold text-gray-900"
            >
              Wishlist ({items.length})
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close wishlist"
            className="p-2 -mr-2 text-gray-500 hover:text-gray-900 rounded-md cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9f2089]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
          {items.length === 0 ? (
            <div className="bg-white border border-gray-200 rounded-xl p-8 text-center space-y-3 mt-4">
              <Heart
                className="w-10 h-10 text-gray-300 mx-auto"
                aria-hidden="true"
              />
              <h3 className="text-lg font-bold text-gray-900">
                Your wishlist is empty
              </h3>
              <p className="text-sm text-gray-500">
                Tap the heart icon on any dress to save your favorite styles for
                later.
              </p>
            </div>
          ) : (
            items.map((product) => {
              const size = selectedSizes[product.id];
              const outOfStock = isProductOutOfStock(product);
              const discount = calculateDiscountPercent(
                product.originalPrice,
                product.offerPrice
              );

              return (
                <div
                  key={product.id}
                  className="bg-white border border-gray-200 rounded-xl p-3.5 flex gap-3.5"
                >
                  <div className="w-20 h-28 rounded-lg overflow-hidden bg-[#F5F5F7] shrink-0">
                    <ResilientImage
                      src={product.imageUrl}
                      alt={product.title}
                      fallbackLabel={product.title}
                      className="w-full h-full object-cover object-top"
                    />
                  </div>

                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-sm font-semibold text-gray-900 line-clamp-2">
                          {product.title}
                        </h3>
                        <button
                          type="button"
                          onClick={() => onRemoveFromWishlist(product.id)}
                          aria-label={`Remove ${product.title} from wishlist`}
                          className="p-1 text-gray-400 hover:text-red-600 cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="flex items-baseline gap-2 tabular-nums mt-1">
                        <span className="text-sm font-bold text-gray-900">
                          {formatINR(product.offerPrice)}
                        </span>
                        {product.originalPrice > product.offerPrice && (
                          <span className="text-xs text-gray-400 line-through">
                            {formatINR(product.originalPrice)}
                          </span>
                        )}
                        {discount > 0 && (
                          <span className="text-xs font-bold text-[#038D63]">
                            {discount}% off
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="mt-2.5 space-y-2">
                      <div className="grid grid-cols-4 gap-1">
                        {DRESS_SIZES.map((s) => (
                          <button
                            key={s}
                            type="button"
                            onClick={() =>
                              setSelectedSizes((prev) => ({
                                ...prev,
                                [product.id]: s,
                              }))
                            }
                            className={`h-6 text-[11px] font-semibold rounded-full border cursor-pointer ${
                              size === s
                                ? 'bg-[#fdf2fa] text-[#9f2089] border-[#9f2089]'
                                : 'bg-white text-gray-700 border-gray-300'
                            }`}
                          >
                            {s}
                          </button>
                        ))}
                      </div>

                      <button
                        type="button"
                        disabled={outOfStock}
                        onClick={() => {
                          if (outOfStock) return;
                          if (!size) {
                            onRequestSize(product);
                            return;
                          }
                          onMoveToBag(product, size);
                        }}
                        className={`w-full py-2 px-3 min-h-[36px] inline-flex items-center justify-center gap-1.5 text-xs font-semibold rounded-md transition-colors ${
                          outOfStock
                            ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                            : 'text-white bg-[#9f2089] hover:bg-[#821970] cursor-pointer'
                        }`}
                      >
                        <ShoppingCart className="w-3.5 h-3.5" />
                        <span>
                          {outOfStock
                            ? 'Out of Stock'
                            : size
                              ? `Move to Cart (${size})`
                              : 'Move to Cart'}
                        </span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
