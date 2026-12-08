import { useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Heart,
  ShoppingCart,
  Star,
} from 'lucide-react';
import { DRESS_SIZES, DressSize, Product } from '../types';
import {
  calculateDiscountPercent,
  formatINR,
  getProductImages,
  getProductReviewCount,
  isProductOutOfStock,
} from '../utils/format';
import { ResilientImage } from './ResilientImage';

interface ProductCardProps {
  product: Product;
  isWishlisted: boolean;
  onToggleWishlist: (product: Product) => void;
  onAddToBag: (product: Product, size: DressSize) => void;
  onRequestSize: (product: Product) => void;
  onQuickView: (product: Product) => void;
}

export function ProductCard({
  product,
  isWishlisted,
  onToggleWishlist,
  onAddToBag,
  onRequestSize,
  onQuickView,
}: ProductCardProps) {
  const [selectedSize, setSelectedSize] = useState<DressSize | null>(null);
  const [justAdded, setJustAdded] = useState(false);
  const [imageIndex, setImageIndex] = useState(0);

  const images = getProductImages(product);
  const activeImage = images[imageIndex] || images[0] || product.imageUrl;

  const discountPercent = calculateDiscountPercent(
    product.originalPrice,
    product.offerPrice
  );
  const safeRating = Math.min(5, Math.max(0, Number(product.rating) || 4.2));
  const reviewCount = getProductReviewCount(product);
  const outOfStock = isProductOutOfStock(product);

  const handleAdd = () => {
    if (outOfStock) return;
    if (!selectedSize) {
      onRequestSize(product);
      return;
    }
    onAddToBag(product, selectedSize);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <article className="group bg-white border border-gray-200 rounded-xl overflow-hidden flex flex-col transition-shadow duration-200 hover:shadow-md">
      {/* Tall 3:4 Product Image */}
      <div className="relative aspect-[3/4] w-full bg-[#F5F5F7] overflow-hidden">
        <button
          type="button"
          onClick={() => onQuickView(product)}
          aria-label={`Quick view ${product.title}`}
          className="block w-full h-full text-left cursor-pointer focus-visible:outline-none"
        >
          <ResilientImage
            src={activeImage}
            alt={product.title}
            fallbackLabel={product.title}
            className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
          />
        </button>

        {/* Top-Left Discount / Out of Stock Badge */}
        {outOfStock ? (
          <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 text-[11px] font-bold bg-red-600 text-white rounded-sm shadow-xs pointer-events-none">
            Out of Stock
          </span>
        ) : (
          discountPercent > 0 && (
            <span className="absolute top-2.5 left-2.5 px-2 py-0.5 text-[11px] font-bold bg-[#9f2089] text-white rounded-sm tabular-nums shadow-xs pointer-events-none">
              {discountPercent}% OFF
            </span>
          )
        )}

        {/* Top-Right Wishlist Heart */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleWishlist(product);
          }}
          aria-label={
            isWishlisted
              ? `Remove ${product.title} from wishlist`
              : `Save ${product.title} to wishlist`
          }
          aria-pressed={isWishlisted}
          className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-white/95 hover:bg-white shadow-sm flex items-center justify-center transition-transform active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9f2089]"
        >
          <Heart
            className={`w-4 h-4 transition-colors ${
              isWishlisted
                ? 'fill-[#9f2089] text-[#9f2089]'
                : 'text-gray-600 hover:text-[#9f2089]'
            }`}
          />
        </button>

        {/* Multi-image controls when 2-4 images exist */}
        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setImageIndex(
                  (prev) => (prev - 1 + images.length) % images.length
                );
              }}
              aria-label="Previous dress photo"
              className="absolute left-1.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-white/85 hover:bg-white text-gray-800 shadow-sm flex items-center justify-center sm:opacity-0 sm:group-hover:opacity-100 transition-opacity cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setImageIndex((prev) => (prev + 1) % images.length);
              }}
              aria-label="Next dress photo"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-white/85 hover:bg-white text-gray-800 shadow-sm flex items-center justify-center sm:opacity-0 sm:group-hover:opacity-100 transition-opacity cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex items-center gap-1 px-2 py-1 rounded-full bg-black/35">
              {images.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setImageIndex(idx);
                  }}
                  aria-label={`View photo ${idx + 1}`}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    idx === imageIndex ? 'w-3.5 bg-white' : 'w-1.5 bg-white/60'
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {/* Product Details */}
      <div className="p-3 sm:p-3.5 flex-1 flex flex-col">
        {/* Product Title */}
        <button
          type="button"
          onClick={() => onQuickView(product)}
          className="text-left cursor-pointer focus-visible:outline-none"
        >
          <h3 className="text-xs sm:text-sm font-medium text-gray-700 hover:text-[#9f2089] leading-snug line-clamp-2 min-h-[2.35rem]">
            {product.title}
          </h3>
        </button>

        {/* Price Row */}
        <div className="flex flex-wrap items-baseline gap-1.5 tabular-nums mt-1.5">
          <span className="text-base sm:text-lg font-bold text-gray-900">
            {formatINR(product.offerPrice)}
          </span>
          {product.originalPrice > product.offerPrice && (
            <span className="text-xs text-gray-400 line-through">
              {formatINR(product.originalPrice)}
            </span>
          )}
          {discountPercent > 0 && (
            <span className="text-xs font-bold text-[#038D63]">
              {discountPercent}% off
            </span>
          )}
        </div>

        {/* Free Delivery & Stock Indicator */}
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <span className="inline-block px-2 py-0.5 text-[11px] font-medium bg-gray-100 text-gray-600 rounded-full">
            Free Delivery
          </span>
          {!outOfStock &&
            typeof product.stockQuantity === 'number' &&
            product.stockQuantity <= 5 && (
              <span className="inline-block px-2 py-0.5 text-[11px] font-bold bg-amber-50 text-amber-800 border border-amber-200 rounded-full tabular-nums">
                Only {product.stockQuantity} left
              </span>
            )}
        </div>

        {/* Green Star Rating Pill + Review Count */}
        <div className="flex items-center gap-1.5 mt-2">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#038D63] text-white text-xs font-bold tabular-nums">
            <span>{safeRating.toFixed(1)}</span>
            <Star className="w-3 h-3 fill-white text-white" aria-hidden="true" />
          </span>
          <span className="text-[11px] text-gray-500 tabular-nums">
            ({reviewCount})
          </span>
        </div>

        {/* Size Selector Pills + Add to Bag */}
        <div className="mt-auto pt-3 space-y-2.5">
          <div className="grid grid-cols-4 gap-1">
            {DRESS_SIZES.map((size) => {
              const isSelected = selectedSize === size;
              return (
                <button
                  key={size}
                  type="button"
                  disabled={outOfStock}
                  onClick={() =>
                    setSelectedSize((prev) => (prev === size ? null : size))
                  }
                  aria-pressed={isSelected}
                  className={`h-8 sm:h-7 text-[11px] font-semibold rounded-full border transition-colors ${
                    outOfStock
                      ? 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed'
                      : isSelected
                        ? 'bg-[#fdf2fa] text-[#9f2089] border-[#9f2089] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9f2089]'
                        : 'bg-white text-gray-700 border-gray-300 hover:border-gray-400 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9f2089]'
                  }`}
                >
                  {size}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            disabled={outOfStock}
            onClick={handleAdd}
            className={`w-full py-2 px-3 min-h-[40px] inline-flex items-center justify-center gap-1.5 text-xs sm:text-sm font-semibold rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9f2089] focus-visible:ring-offset-1 ${
              outOfStock
                ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                : justAdded
                  ? 'bg-[#038D63] text-white cursor-pointer'
                  : 'bg-[#9f2089] hover:bg-[#821970] text-white cursor-pointer'
            }`}
          >
            {outOfStock ? (
              <span>Out of Stock</span>
            ) : justAdded ? (
              <>
                <Check className="w-4 h-4" aria-hidden="true" />
                <span>Added ({selectedSize})</span>
              </>
            ) : (
              <>
                <ShoppingCart className="w-4 h-4" aria-hidden="true" />
                <span>Add to Cart</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
