import { memo, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Heart,
  ShoppingCart,
  Star,
} from 'lucide-react';
import { Coupon, DressSize, Product } from '../types';
import {
  calculateDiscountPercent,
  formatINR,
  getProductImages,
  getProductReviewCount,
  getProductSizes,
  isProductOutOfStock,
} from '../utils/format';
import { ResilientImage } from './ResilientImage';

interface ProductCardProps {
  product: Product;
  coupons?: Coupon[];
  isWishlisted: boolean;
  onToggleWishlist: (product: Product) => void;
  onAddToBag: (product: Product, size: DressSize) => void;
  onRequestSize: (product: Product) => void;
  onQuickView: (product: Product) => void;
}

export const ProductCard = memo(function ProductCard({
  product,
  coupons = [],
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
  const availableSizes = getProductSizes(product);
  const activeImage = images[imageIndex] || images[0] || product.imageUrl;

  const discountPercent = calculateDiscountPercent(
    product.originalPrice,
    product.offerPrice
  );
  const safeRating = Math.min(5, Math.max(0, Number(product.rating) || 4.2));
  const reviewCount = getProductReviewCount(product);
  const outOfStock = isProductOutOfStock(product);

  const matchingCoupons = coupons.filter(
    (c) =>
      c.applicableCategory.toLowerCase() === 'all' ||
      c.applicableCategory.toLowerCase() === product.category.toLowerCase()
  );
  const maxCouponPercent = matchingCoupons.reduce(
    (best, c) => Math.max(best, Number(c.discountPercent) || 0),
    0
  );
  const specialOfferPrice =
    maxCouponPercent > 0 && maxCouponPercent < 100
      ? Math.max(
          1,
          Math.round(product.offerPrice * (1 - maxCouponPercent / 100))
        )
      : null;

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
    <article className="kaju-product-tile group bg-white border-0 sm:border sm:border-gray-200 rounded-none sm:rounded-xl overflow-hidden flex flex-col transition-shadow duration-200 sm:hover:shadow-md">
      {/* Product Image */}
      <div className="relative aspect-[4/4.6] sm:aspect-[3/4] w-full bg-white sm:bg-[#F5F5F7] overflow-hidden">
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
            className="w-full h-full object-cover object-top sm:transition-transform sm:duration-300 sm:group-hover:scale-[1.03]"
          />
        </button>

        {/* Top-Left Out of Stock / Desktop Discount Tag */}
        {outOfStock ? (
          <span className="absolute top-2 left-2 sm:top-2.5 sm:left-2.5 px-2 py-0.5 text-[10px] sm:text-[11px] font-bold bg-red-600 text-white rounded-xs shadow-xs pointer-events-none">
            Out of Stock
          </span>
        ) : (
          discountPercent > 0 && (
            <span className="hidden sm:inline-block absolute top-2.5 left-2.5 px-2 py-0.5 text-[11px] font-bold bg-[#9f2089] text-white rounded-xs tabular-nums shadow-xs pointer-events-none">
              {discountPercent}% OFF
            </span>
          )
        )}

        {/* Top-Right Circular Wishlist Heart */}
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
          className="absolute top-1.5 right-1.5 sm:top-2.5 sm:right-2.5 w-10 h-10 sm:w-8 sm:h-8 flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9f2089] rounded-full"
        >
          <span className="w-8 h-8 rounded-full bg-white/85 hover:bg-white shadow-xs flex items-center justify-center transition-transform active:scale-95">
            <Heart
              className={`w-4 h-4 transition-colors ${
                isWishlisted
                  ? 'fill-[#9f2089] text-[#9f2089]'
                  : 'text-gray-600 hover:text-[#9f2089]'
              }`}
            />
          </span>
        </button>

        {/* Multi-image controls on Desktop */}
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
              className="hidden sm:flex absolute left-1.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-white/85 hover:bg-white text-gray-800 shadow-sm items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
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
              className="hidden sm:flex absolute right-1.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-white/85 hover:bg-white text-gray-800 shadow-sm items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <div className="hidden sm:flex absolute bottom-2 left-1/2 -translate-x-1/2 items-center gap-1 px-2 py-1 rounded-full bg-black/35">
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
      <div className="px-2.5 pt-2 pb-3 sm:p-3.5 flex-1 flex flex-col">
        <button
          type="button"
          onClick={() => onQuickView(product)}
          className="text-left w-full cursor-pointer focus-visible:outline-none"
        >
          {/* Title: clean single-line ellipsis on mobile, 2-line on desktop */}
          <h3 className="text-[13px] sm:text-sm font-normal sm:font-medium text-gray-600 sm:text-gray-700 hover:text-[#9f2089] leading-snug truncate sm:whitespace-normal sm:line-clamp-2 sm:min-h-[2.35rem]">
            {product.title}
          </h3>

          {/* Price Row */}
          <div className="flex flex-wrap items-baseline gap-1.5 tabular-nums mt-0.5 sm:mt-1.5">
            <span className="text-[17px] sm:text-lg font-extrabold sm:font-bold text-gray-900 leading-tight">
              {formatINR(product.offerPrice)}
            </span>
            {product.originalPrice > product.offerPrice && (
              <span className="hidden sm:inline text-xs text-gray-400 line-through">
                {formatINR(product.originalPrice)}
              </span>
            )}
            {discountPercent > 0 && (
              <span className="hidden sm:inline text-xs font-bold text-[#038D63]">
                {discountPercent}% off
              </span>
            )}
          </div>

          {/* Special Offer / Low Stock Line */}
          {specialOfferPrice !== null &&
          specialOfferPrice < product.offerPrice ? (
            <p className="text-[11px] font-medium text-[#038D63] truncate mt-0.5 tabular-nums">
              {formatINR(specialOfferPrice)} with {matchingCoupons.length} Special{' '}
              {matchingCoupons.length === 1 ? 'Offer' : 'Offers'}
            </p>
          ) : (
            outOfStock && (
              <p className="text-[11px] font-semibold text-red-600 truncate mt-0.5 sm:hidden">
                Out of Stock
              </p>
            )
          )}

          {/* Desktop Free Delivery & Low Stock Metadata */}
          <div className="hidden sm:flex mt-2 flex-wrap items-center gap-1.5 text-[11px] text-gray-500">
            <span>Free Delivery</span>
            {!outOfStock &&
              typeof product.stockQuantity === 'number' &&
              product.stockQuantity <= 5 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-semibold text-amber-700 tabular-nums">
                    Only {product.stockQuantity} left
                  </span>
                </>
              )}
          </div>

          {/* Green Rating Pill + Review Count */}
          <div className="flex items-center gap-1.5 mt-1.5 sm:mt-2">
            <span className="inline-flex items-center gap-0.5 sm:gap-1 px-2 py-0.5 rounded-full bg-[#038D63] text-white text-[11px] sm:text-xs font-bold tabular-nums">
              <span>{safeRating.toFixed(1)}</span>
              <Star
                className="w-2.5 h-2.5 sm:w-3 sm:h-3 fill-white text-white"
                aria-hidden="true"
              />
            </span>
            <span className="text-[11px] text-gray-500 tabular-nums">
              ({reviewCount})
            </span>
          </div>
        </button>

        {/* Desktop Inline Size Selector + Add to Cart (mobile opens Quick View on card tap) */}
        <div className="hidden sm:block mt-auto pt-3 space-y-2.5">
          <div className="grid grid-cols-4 gap-1">
            {availableSizes.map((size) => {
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
                  className={`h-7 text-[11px] font-semibold rounded-full border transition-colors ${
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
});
