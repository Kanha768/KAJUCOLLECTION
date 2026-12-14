import { FormEvent, useEffect, useState } from 'react';
import {
  Check,
  Heart,
  MapPin,
  RotateCcw,
  Share2,
  ShieldCheck,
  ShoppingCart,
  Star,
  Truck,
  X,
  Zap,
} from 'lucide-react';
import { DressSize, Product, ProductReview } from '../types';
import {
  calculateDiscountPercent,
  formatINR,
  getProductImages,
  getProductSizes,
  isProductOutOfStock,
  isSizeOutOfStock,
} from '../utils/format';
import { buildProductSharePayload, SharePayload } from '../utils/share';
import { ResilientImage } from './ResilientImage';
import { ShareSheetModal } from './ShareSheetModal';

interface ProductQuickViewModalProps {
  product: Product | null;
  reviews?: ProductReview[];
  isWishlisted: boolean;
  onClose: () => void;
  onToggleWishlist: (product: Product) => void;
  onAddToBag: (product: Product, size: DressSize) => void;
  onBuyNow: (product: Product, size: DressSize) => void;
}

export function ProductQuickViewModal({
  product,
  reviews = [],
  isWishlisted,
  onClose,
  onToggleWishlist,
  onAddToBag,
  onBuyNow,
}: ProductQuickViewModalProps) {
  const [selectedSize, setSelectedSize] = useState<DressSize | null>(null);
  const [sizeError, setSizeError] = useState(false);
  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const [pinCode, setPinCode] = useState('');
  const [pinStatus, setPinStatus] = useState<{
    valid: boolean;
    message: string;
  } | null>(null);
  const [justAdded, setJustAdded] = useState(false);
  const [sharePayload, setSharePayload] = useState<SharePayload | null>(null);

  useEffect(() => {
    if (!product) return;
    setSelectedSize(null);
    setSizeError(false);
    setActiveImgIdx(0);
    setPinStatus(null);
    setJustAdded(false);
    setSharePayload(null);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  const images = getProductImages(product);
  const availableSizes = getProductSizes(product);
  const mainImage = images[activeImgIdx] || images[0] || product.imageUrl;

  const discountPercent = calculateDiscountPercent(
    product.originalPrice,
    product.offerPrice
  );
  const productReviews = reviews.filter((r) => r.productId === product.id);
  const reviewCount = productReviews.length;
  const safeRating =
    reviewCount > 0
      ? Math.min(
          5,
          Math.max(
            1,
            productReviews.reduce((sum, r) => sum + (Number(r.rating) || 0), 0) /
              reviewCount
          )
        )
      : 0;
  const outOfStock = isProductOutOfStock(product);

  const handleCheckPin = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = pinCode.replace(/\D/g, '');
    if (cleaned.length !== 6) {
      setPinStatus({
        valid: false,
        message: 'Please enter a valid 6-digit Indian PIN code.',
      });
      return;
    }
    setPinStatus({
      valid: true,
      message: `Estimated delivery in 4-6 days to PIN ${cleaned} · Cash on Delivery available`,
    });
  };

  const handleAdd = () => {
    if (outOfStock) return;
    if (!selectedSize || isSizeOutOfStock(product, selectedSize)) {
      setSizeError(true);
      return;
    }
    onAddToBag(product, selectedSize);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1200);
  };

  const handleBuy = () => {
    if (outOfStock) return;
    if (!selectedSize || isSizeOutOfStock(product, selectedSize)) {
      setSizeError(true);
      return;
    }
    onBuyNow(product, selectedSize);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-3 sm:p-5 overflow-y-auto"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-view-title"
    >
      <div
        className="w-full max-w-4xl bg-white rounded-2xl shadow-2xl overflow-hidden border border-gray-200 my-auto max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Close Strip */}
        <div className="px-4 sm:px-6 py-3 border-b border-gray-200 flex items-center justify-between gap-4 shrink-0">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#9f2089]">
            {product.category}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close product quick view"
            className="p-1.5 text-gray-500 hover:text-gray-900 rounded-md cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9f2089]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto grid grid-cols-1 md:grid-cols-12">
          {/* Left: Large Image Gallery (up to 4 photos) */}
          <div className="md:col-span-5 bg-[#F5F5F7] flex flex-col">
            <div className="relative aspect-[3/4] w-full flex-1">
              <ResilientImage
                src={mainImage}
                alt={product.title}
                eager
                fallbackLabel={product.title}
                className="w-full h-full object-cover object-top"
              />
              {discountPercent > 0 && (
                <span className="absolute top-3 left-3 px-2.5 py-1 text-xs font-bold bg-[#9f2089] text-white rounded-sm tabular-nums">
                  {discountPercent}% OFF
                </span>
              )}
              <div className="absolute top-3 right-3 flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => onToggleWishlist(product)}
                  aria-label={
                    isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'
                  }
                  className="w-10 h-10 rounded-full bg-white/95 hover:bg-white shadow-md flex items-center justify-center cursor-pointer"
                >
                  <Heart
                    className={`w-5 h-5 ${
                      isWishlisted
                        ? 'fill-[#9f2089] text-[#9f2089]'
                        : 'text-gray-700'
                    }`}
                  />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setSharePayload(buildProductSharePayload(product, reviews))
                  }
                  aria-label="Share product with photo, rating and description"
                  className="w-10 h-10 rounded-full bg-white/95 hover:bg-white shadow-md flex items-center justify-center text-gray-700 hover:text-[#9f2089] cursor-pointer"
                >
                  <Share2 className="w-5 h-5" />
                </button>
              </div>
            </div>

            {images.length > 1 && (
              <div className="p-3 bg-white border-t border-gray-200 grid grid-cols-4 gap-2">
                {images.map((imgUrl, idx) => (
                  <button
                    key={`${imgUrl.slice(0, 32)}-${idx}`}
                    type="button"
                    onClick={() => setActiveImgIdx(idx)}
                    aria-label={`Preview photo ${idx + 1}`}
                    className={`aspect-[3/4] rounded-md overflow-hidden border-2 transition-all cursor-pointer ${
                      activeImgIdx === idx
                        ? 'border-[#9f2089] ring-1 ring-[#9f2089]'
                        : 'border-transparent opacity-75 hover:opacity-100'
                    }`}
                  >
                    <ResilientImage
                      src={imgUrl}
                      alt={`${product.title} view ${idx + 1}`}
                      className="w-full h-full object-cover object-top"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Details, Size, PIN Checker & Actions */}
          <div className="md:col-span-7 p-5 sm:p-7 flex flex-col gap-5">
            <div>
              <h2
                id="quick-view-title"
                className="text-xl sm:text-2xl font-bold text-gray-900 leading-snug"
              >
                {product.title}
              </h2>

              <div className="flex flex-wrap items-center gap-2.5 mt-2.5">
                {reviewCount > 0 ? (
                  <>
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#038D63] text-white text-xs font-bold tabular-nums">
                      <span>{safeRating.toFixed(1)}</span>
                      <Star className="w-3 h-3 fill-white text-white" />
                    </span>
                    <span className="text-xs text-gray-500 tabular-nums">
                      {reviewCount} {reviewCount === 1 ? 'rating' : 'ratings'}
                    </span>
                  </>
                ) : (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-gray-500">
                    <Star className="w-3.5 h-3.5 text-gray-300" />
                    <span>No ratings yet</span>
                  </span>
                )}
              </div>
            </div>

            {/* Price Breakdown */}
            <div className="bg-[#F8F8FA] border border-gray-200 rounded-xl p-4 space-y-1.5">
              <div className="flex flex-wrap items-baseline gap-2.5 tabular-nums">
                <span className="text-2xl sm:text-3xl font-extrabold text-gray-900">
                  {formatINR(product.offerPrice)}
                </span>
                {product.originalPrice > product.offerPrice && (
                  <span className="text-sm text-gray-400 line-through">
                    {formatINR(product.originalPrice)}
                  </span>
                )}
                {discountPercent > 0 && (
                  <span className="text-sm font-bold text-[#038D63]">
                    {discountPercent}% off
                  </span>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="inline-block px-2.5 py-0.5 text-xs font-medium bg-white border border-gray-200 text-gray-700 rounded-full">
                  Free Delivery
                </span>
                {outOfStock ? (
                  <span className="inline-block px-2.5 py-0.5 text-xs font-bold bg-red-50 border border-red-200 text-red-700 rounded-full">
                    Out of Stock
                  </span>
                ) : (
                  typeof product.stockQuantity === 'number' && (
                    <span className="inline-block px-2.5 py-0.5 text-xs font-semibold bg-emerald-50 border border-emerald-200 text-[#038D63] rounded-full tabular-nums">
                      In Stock · {product.stockQuantity} available
                    </span>
                  )
                )}
                {product.originalPrice > product.offerPrice && (
                  <span className="text-xs font-semibold text-[#038D63] tabular-nums">
                    You save{' '}
                    {formatINR(product.originalPrice - product.offerPrice)}
                  </span>
                )}
              </div>
            </div>

            {/* Size Selector Pills */}
            <div>
              <span className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-2">
                Select Size
              </span>
              <div className="flex flex-wrap gap-2">
                {availableSizes.map((size) => {
                  const active = selectedSize === size;
                  const sizeOut = isSizeOutOfStock(product, size);
                  const sizeQty =
                    product.sizeQuantities &&
                    typeof product.sizeQuantities[size] === 'number'
                      ? product.sizeQuantities[size]!
                      : null;
                  return (
                    <button
                      key={size}
                      type="button"
                      disabled={outOfStock || sizeOut}
                      onClick={() => {
                        setSelectedSize(size);
                        setSizeError(false);
                      }}
                      aria-pressed={active}
                      className={`min-w-[58px] min-h-[42px] px-3.5 py-1 text-sm font-semibold rounded-full border transition-colors flex flex-col items-center justify-center leading-tight ${
                        outOfStock || sizeOut
                          ? 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed'
                          : active
                            ? 'bg-[#fdf2fa] text-[#9f2089] border-[#9f2089] cursor-pointer'
                            : sizeError
                              ? 'bg-red-50/40 text-gray-800 border-red-400 hover:border-[#9f2089] cursor-pointer'
                              : 'bg-white text-gray-800 border-gray-300 hover:border-gray-400 cursor-pointer'
                      }`}
                    >
                      <span className={sizeOut ? 'line-through' : ''}>
                        {size}
                      </span>
                      {sizeOut ? (
                        <span className="text-[10px] font-medium text-gray-400">
                          Out
                        </span>
                      ) : (
                        sizeQty !== null &&
                        sizeQty <= 3 && (
                          <span className="text-[10px] font-semibold text-amber-700 tabular-nums">
                            {sizeQty} left
                          </span>
                        )
                      )}
                    </button>
                  );
                })}
              </div>
              {sizeError && !selectedSize && (
                <p
                  role="alert"
                  className="text-xs font-semibold text-red-600 mt-2"
                >
                  Please select a size ({availableSizes.join(', ')}) before continuing.
                </p>
              )}
            </div>

            {/* Delivery PIN Code Checker */}
            <div className="border border-gray-200 rounded-xl p-4 space-y-2.5">
              <label
                htmlFor="quick-view-pin"
                className="flex items-center gap-1.5 text-xs font-bold text-gray-800"
              >
                <MapPin className="w-4 h-4 text-[#9f2089]" aria-hidden="true" />
                <span>Check Delivery Date</span>
              </label>
              <form onSubmit={handleCheckPin} className="flex gap-2">
                <input
                  id="quick-view-pin"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={pinCode}
                  onChange={(e) =>
                    setPinCode(e.target.value.replace(/\D/g, '').slice(0, 6))
                  }
                  placeholder="Enter 6-digit PIN code"
                  className="flex-1 min-w-0 px-3 py-2 text-sm bg-gray-50 border border-gray-300 rounded-md tabular-nums focus:outline-none focus:bg-white focus:border-[#9f2089]"
                />
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold text-[#9f2089] border border-[#9f2089] hover:bg-[#fdf2fa] rounded-md cursor-pointer whitespace-nowrap"
                >
                  Check
                </button>
              </form>
              {pinStatus && (
                <p
                  className={`text-xs font-medium ${
                    pinStatus.valid ? 'text-[#038D63]' : 'text-red-600'
                  }`}
                >
                  {pinStatus.message}
                </p>
              )}
            </div>

            {/* Product Details & Fabric */}
            <div className="border-t border-gray-200 pt-4 space-y-2">
              <h3 className="text-sm font-bold text-gray-900">
                Product &amp; Fabric Details
              </h3>
              {product.fabric && (
                <p className="text-xs text-gray-700">
                  <span className="font-semibold">Fabric:</span>{' '}
                  {product.fabric}
                </p>
              )}
              <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                {product.description?.trim() ||
                  `Tailored women's ${product.category.toLowerCase()} silhouette designed for all-day comfort, breathable drape, and effortless festive or casual styling.`}
              </p>

              <div className="grid grid-cols-3 gap-2 pt-2 text-[11px] text-gray-600">
                <div className="flex items-center gap-1.5">
                  <Truck className="w-3.5 h-3.5 text-[#9f2089] shrink-0" />
                  <span>Free Delivery</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <RotateCcw className="w-3.5 h-3.5 text-[#9f2089] shrink-0" />
                  <span>7-Day Returns</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#9f2089] shrink-0" />
                  <span>Quality Assured</span>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-2 gap-3 pt-2 mt-auto">
              <button
                type="button"
                disabled={outOfStock}
                onClick={handleAdd}
                className={`py-3 px-4 min-h-[46px] inline-flex items-center justify-center gap-2 text-sm font-bold rounded-md border transition-colors ${
                  outOfStock
                    ? 'bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed'
                    : justAdded
                      ? 'bg-[#038D63] border-[#038D63] text-white cursor-pointer'
                      : 'bg-white border-[#9f2089] text-[#9f2089] hover:bg-[#fdf2fa] cursor-pointer'
                }`}
              >
                {outOfStock ? (
                  <span>Out of Stock</span>
                ) : justAdded ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Added ({selectedSize})</span>
                  </>
                ) : (
                  <>
                    <ShoppingCart className="w-4 h-4" />
                    <span>Add to Cart</span>
                  </>
                )}
              </button>

              <button
                type="button"
                disabled={outOfStock}
                onClick={handleBuy}
                className={`py-3 px-4 min-h-[46px] inline-flex items-center justify-center gap-2 text-sm font-bold rounded-md transition-colors ${
                  outOfStock
                    ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                    : 'text-white bg-[#9f2089] hover:bg-[#821970] cursor-pointer'
                }`}
              >
                <Zap className="w-4 h-4" />
                <span>{outOfStock ? 'Unavailable' : 'Buy Now'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <ShareSheetModal
        payload={sharePayload}
        onClose={() => setSharePayload(null)}
      />
    </div>
  );
}
