import {
  FormEvent,
  TouchEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ChevronsRight,
  Heart,
  MapPin,
  Minus,
  Plus,
  RotateCcw,
  Share2,
  ShieldCheck,
  ShoppingCart,
  Star,
  Tag,
  Truck,
} from 'lucide-react';
import { Coupon, DressSize, Product, ProductReview } from '../types';
import {
  calculateDiscountPercent,
  formatINR,
  getProductImages,
  getProductReviewCount,
  getProductSizes,
  getSizeStockQuantity,
  isProductOutOfStock,
  isSizeOutOfStock,
} from '../utils/format';
import { ResilientImage } from './ResilientImage';

interface ProductDetailPageProps {
  product: Product;
  allProducts: Product[];
  coupons: Coupon[];
  reviews?: ProductReview[];
  isWishlisted: boolean;
  wishlistIds: Set<string>;
  onToggleWishlist: (product: Product) => void;
  onAddToBag: (product: Product, size: DressSize, qty?: number) => void;
  onBuyNow: (product: Product, size: DressSize, qty?: number) => void;
  onOpenBag: () => void;
  onSelectProduct: (product: Product) => void;
  onNavigateHome: (category?: string) => void;
}

export function ProductDetailPage({
  product,
  allProducts,
  coupons,
  reviews = [],
  isWishlisted,
  wishlistIds,
  onToggleWishlist,
  onAddToBag,
  onBuyNow,
  onOpenBag,
  onSelectProduct,
  onNavigateHome,
}: ProductDetailPageProps) {
  const images = useMemo(() => getProductImages(product), [product]);
  const availableSizes = useMemo(() => getProductSizes(product), [product]);
  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const [isSliderPaused, setIsSliderPaused] = useState(false);
  const [selectedSize, setSelectedSize] = useState<DressSize | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [sizeError, setSizeError] = useState(false);
  const [showSizeGuide, setShowSizeGuide] = useState(false);
  const [justAdded, setJustAdded] = useState(false);
  const [showOfferDetails, setShowOfferDetails] = useState(false);
  const [shareCopied, setShareCopied] = useState(false);
  const [pinCode, setPinCode] = useState('');
  const [pinStatus, setPinStatus] = useState<{
    valid: boolean;
    message: string;
  } | null>(null);

  const touchStartXRef = useRef<number | null>(null);
  const sizeSectionRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setActiveImgIdx(0);
    setSelectedSize(null);
    setQuantity(1);
    setSizeError(false);
    setShowSizeGuide(false);
    setJustAdded(false);
    setShowOfferDetails(false);
    setShareCopied(false);
    setPinStatus(null);
  }, [product.id]);

  // Auto-slide when product has multiple images
  useEffect(() => {
    if (images.length <= 1 || isSliderPaused) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const timer = window.setInterval(() => {
      setActiveImgIdx((prev) => (prev + 1) % images.length);
    }, 3200);

    return () => window.clearInterval(timer);
  }, [images.length, isSliderPaused, product.id]);

  const discountPercent = calculateDiscountPercent(
    product.originalPrice,
    product.offerPrice
  );
  const savingsAmount = Math.max(
    0,
    (Number(product.originalPrice) || 0) - (Number(product.offerPrice) || 0)
  );
  const baseRating = Math.min(5, Math.max(0, Number(product.rating) || 4.4));
  const baseReviewCount = getProductReviewCount(product);
  const productCustomerReviews = useMemo(
    () =>
      reviews
        .filter((r) => r.productId === product.id)
        .sort((a, b) => {
          const getMs = (ts: unknown) => {
            if (typeof ts === 'number') return ts;
            if (ts && typeof ts === 'object') {
              const t = ts as { toMillis?: () => number; seconds?: number };
              if (typeof t.toMillis === 'function') return t.toMillis();
              if (typeof t.seconds === 'number') return t.seconds * 1000;
            }
            return 0;
          };
          return getMs(b.createdAt) - getMs(a.createdAt);
        }),
    [reviews, product.id]
  );
  const customerRatingSum = productCustomerReviews.reduce(
    (sum, r) => sum + (Number(r.rating) || 0),
    0
  );
  const reviewCount = baseReviewCount + productCustomerReviews.length;
  const safeRating =
    productCustomerReviews.length > 0
      ? Math.min(
          5,
          Math.max(
            1,
            (baseRating * baseReviewCount + customerRatingSum) /
              Math.max(1, reviewCount)
          )
        )
      : baseRating;
  const outOfStock = isProductOutOfStock(product);
  const selectedSizeStock = selectedSize
    ? getSizeStockQuantity(product, selectedSize)
    : typeof product.stockQuantity === 'number'
      ? product.stockQuantity
      : null;
  const maxSelectableQty =
    typeof selectedSizeStock === 'number' && selectedSizeStock > 0
      ? Math.min(20, selectedSizeStock)
      : 20;

  useEffect(() => {
    setQuantity((q) => Math.max(1, Math.min(maxSelectableQty, q)));
  }, [maxSelectableQty]);

  const matchingCoupons = useMemo(
    () =>
      coupons.filter(
        (c) =>
          c.applicableCategory.toLowerCase() === 'all' ||
          c.applicableCategory.toLowerCase() === product.category.toLowerCase()
      ),
    [coupons, product.category]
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

  // Similar products in same category first
  const similarProducts = useMemo(() => {
    const others = allProducts.filter((p) => p.id !== product.id);
    const sameCategory = others.filter(
      (p) => p.category.toLowerCase() === product.category.toLowerCase()
    );
    if (sameCategory.length >= 5) return sameCategory.slice(0, 10);
    const otherCategory = others.filter(
      (p) => p.category.toLowerCase() !== product.category.toLowerCase()
    );
    return [...sameCategory, ...otherCategory].slice(0, 10);
  }, [allProducts, product]);

  // Star breakdown computed proportionally from rating & count
  const ratingBars = useMemo(() => {
    const total = Math.max(1, reviewCount);
    const fiveRatio = Math.min(0.82, Math.max(0.45, (safeRating - 2.5) / 3));
    const fourRatio = (1 - fiveRatio) * 0.62;
    const threeRatio = (1 - fiveRatio) * 0.22;
    const twoRatio = (1 - fiveRatio) * 0.1;
    const oneRatio = Math.max(0.02, 1 - (fiveRatio + fourRatio + threeRatio + twoRatio));
    return [
      { stars: 5, pct: Math.round(fiveRatio * 100), count: Math.round(total * fiveRatio) },
      { stars: 4, pct: Math.round(fourRatio * 100), count: Math.round(total * fourRatio) },
      { stars: 3, pct: Math.round(threeRatio * 100), count: Math.round(total * threeRatio) },
      { stars: 2, pct: Math.round(twoRatio * 100), count: Math.round(total * twoRatio) },
      { stars: 1, pct: Math.round(oneRatio * 100), count: Math.max(0, total - Math.round(total * (fiveRatio + fourRatio + threeRatio + twoRatio))) },
    ];
  }, [safeRating, reviewCount]);

  const aboutBullets = useMemo(() => {
    const bullets: string[] = [];
    if (product.aboutItem?.trim()) {
      const lines = product.aboutItem
        .split(/\n+/)
        .map((line) => line.replace(/^[•\-*]\s*/, '').trim())
        .filter(Boolean);
      bullets.push(...lines);
    } else if (product.description?.trim()) {
      const parts = product.description
        .split(/\n+|\.\s+/)
        .map((s) => s.trim())
        .filter((s) => s.length > 4);
      bullets.push(...parts.slice(0, 4));
    }
    if (bullets.length === 0) {
      bullets.push(
        `Elegant women's ${product.category.toLowerCase()} tailored for festive occasions, casual outings, and everyday wear.`,
        'Soft, breathable fabric drape crafted for lasting all-day comfort and effortless movement.'
      );
    }
    if (product.fabric && !product.aboutItem?.trim()) {
      bullets.push(`Fabric composition: ${product.fabric}.`);
    }
    if (!product.aboutItem?.trim()) {
      bullets.push(
        `Available in boutique sizes ${availableSizes.join(', ')} with quality-checked stitching and finishing.`
      );
    }
    return bullets;
  }, [product, availableSizes]);

  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    setIsSliderPaused(true);
    touchStartXRef.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    const startX = touchStartXRef.current;
    const endX = e.changedTouches[0]?.clientX ?? null;
    touchStartXRef.current = null;

    if (startX !== null && endX !== null && images.length > 1) {
      const delta = endX - startX;
      if (Math.abs(delta) > 36) {
        if (delta < 0) {
          setActiveImgIdx((prev) => (prev + 1) % images.length);
        } else {
          setActiveImgIdx((prev) => (prev - 1 + images.length) % images.length);
        }
      }
    }
    window.setTimeout(() => setIsSliderPaused(false), 2500);
  };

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
      message: `Estimated delivery in 4–6 days to PIN ${cleaned} · Cash on Delivery available`,
    });
  };

  const ensureSizeSelected = (): DressSize | null => {
    if (!selectedSize) {
      setSizeError(true);
      sizeSectionRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
      return null;
    }
    return selectedSize;
  };

  const handleAdd = () => {
    if (outOfStock) return;
    const size = ensureSizeSelected();
    if (!size) return;
    onAddToBag(product, size, quantity);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 2400);
  };

  const handleBuy = () => {
    if (outOfStock) return;
    const size = ensureSizeSelected();
    if (!size) return;
    onBuyNow(product, size, quantity);
  };

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}${window.location.pathname}#product=${encodeURIComponent(product.id)}`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: `${product.title} · KAJU COLLECTION`,
          text: `${product.title} — ${formatINR(product.offerPrice)} at KAJU COLLECTION`,
          url: shareUrl,
        });
        return;
      }
    } catch {
      // Fallback to clipboard copy
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      setShareCopied(true);
      window.setTimeout(() => setShareCopied(false), 2000);
    } catch {
      // Ignore clipboard failures
    }
  };

  const renderShowcaseCard = (item: Product) => {
    const itemDiscount = calculateDiscountPercent(
      item.originalPrice,
      item.offerPrice
    );
    const itemRating = Math.min(5, Math.max(0, Number(item.rating) || 4.3));
    const itemReviews = getProductReviewCount(item);
    const itemOutOfStock = isProductOutOfStock(item);
    const itemWishlisted = wishlistIds.has(item.id);

    return (
      <article
        key={item.id}
        className="kaju-product-tile group bg-white border border-gray-200 rounded-xl overflow-hidden flex flex-col sm:hover:shadow-md transition-shadow"
      >
        <div className="relative aspect-[4/4.6] bg-[#F8F8FA] overflow-hidden">
          <button
            type="button"
            onClick={() => onSelectProduct(item)}
            aria-label={`View ${item.title}`}
            className="block w-full h-full cursor-pointer focus-visible:outline-none"
          >
            <ResilientImage
              src={item.imageUrl}
              alt={item.title}
              fallbackLabel={item.title}
              className="w-full h-full object-cover object-top sm:transition-transform sm:duration-300 sm:group-hover:scale-[1.03]"
            />
          </button>

          {itemOutOfStock ? (
            <span className="absolute top-2 left-2 px-2 py-0.5 text-[10px] font-bold bg-red-600 text-white rounded-xs">
              Out of Stock
            </span>
          ) : (
            itemDiscount > 0 && (
              <span className="hidden sm:inline-block absolute top-2 left-2 px-2 py-0.5 text-[10px] font-bold bg-[#9f2089] text-white rounded-xs tabular-nums">
                {itemDiscount}% OFF
              </span>
            )
          )}

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleWishlist(item);
            }}
            aria-label={
              itemWishlisted
                ? `Remove ${item.title} from wishlist`
                : `Save ${item.title} to wishlist`
            }
            className="absolute top-1.5 right-1.5 w-8 h-8 rounded-full bg-white/90 hover:bg-white shadow-xs flex items-center justify-center cursor-pointer"
          >
            <Heart
              className={`w-4 h-4 ${
                itemWishlisted
                  ? 'fill-[#9f2089] text-[#9f2089]'
                  : 'text-gray-600'
              }`}
            />
          </button>
        </div>

        <button
          type="button"
          onClick={() => onSelectProduct(item)}
          className="p-2.5 sm:p-3 text-left flex-1 flex flex-col gap-1 cursor-pointer focus-visible:outline-none"
        >
          <h3 className="text-xs sm:text-[13px] font-medium text-gray-800 group-hover:text-[#9f2089] line-clamp-2 leading-snug">
            {item.title}
          </h3>

          <div className="flex items-center gap-1.5 mt-0.5">
            <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-sm bg-[#038D63] text-white text-[10px] font-bold tabular-nums">
              <span>{itemRating.toFixed(1)}</span>
              <Star className="w-2.5 h-2.5 fill-white text-white" aria-hidden="true" />
            </span>
            <span className="text-[11px] text-gray-500 tabular-nums">
              ({itemReviews})
            </span>
          </div>

          <div className="flex flex-wrap items-baseline gap-1.5 tabular-nums pt-0.5">
            <span className="text-sm sm:text-base font-extrabold text-gray-900">
              {formatINR(item.offerPrice)}
            </span>
            {item.originalPrice > item.offerPrice && (
              <span className="text-[11px] text-gray-400 line-through">
                {formatINR(item.originalPrice)}
              </span>
            )}
            {itemDiscount > 0 && (
              <span className="text-[11px] font-bold text-[#038D63]">
                {itemDiscount}% off
              </span>
            )}
          </div>

          <span className="mt-auto pt-1 inline-flex items-center gap-1 text-[10px] font-semibold text-gray-600">
            <ShieldCheck className="w-3 h-3 text-[#038D63] shrink-0" aria-hidden="true" />
            <span>Quality Certified</span>
          </span>
        </button>
      </article>
    );
  };

  return (
    <div className="bg-[#F5F5F7] min-h-screen pb-24 md:pb-12">
      {/* Top Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-3 pb-2 text-xs text-gray-500 flex items-center gap-1.5 overflow-x-auto no-scrollbar whitespace-nowrap"
      >
        <button
          type="button"
          onClick={() => onNavigateHome('all')}
          className="text-[#9f2089] hover:underline font-medium cursor-pointer shrink-0"
        >
          Home
        </button>
        <span aria-hidden="true">/</span>
        <button
          type="button"
          onClick={() => onNavigateHome('all')}
          className="text-[#9f2089] hover:underline font-medium cursor-pointer shrink-0"
        >
          Products
        </button>
        <span aria-hidden="true">/</span>
        <button
          type="button"
          onClick={() => onNavigateHome(product.category)}
          className="text-[#9f2089] hover:underline font-medium cursor-pointer shrink-0"
        >
          {product.category}
        </button>
        <span aria-hidden="true">/</span>
        <span className="text-gray-700 font-medium truncate max-w-[200px] sm:max-w-md">
          {product.title}
        </span>
      </nav>

      <div className="max-w-7xl mx-auto px-0 sm:px-6 lg:px-8 space-y-4">
        {/* Upper 2-Column Hero Split */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
          {/* Left Column: Vertical Thumbnails + Auto-Sliding Gallery */}
          <div className="lg:col-span-6 lg:sticky lg:top-20">
            <div className="bg-white border-y sm:border border-gray-200 sm:rounded-xl p-3 sm:p-4">
              <div className="flex flex-col-reverse sm:flex-row gap-3 items-stretch">
                {/* Vertical Thumbnails (Desktop/Tablet Left Rail, Mobile Bottom Strip) */}
                {images.length > 1 && (
                  <div className="flex sm:flex-col gap-2 overflow-x-auto sm:overflow-y-auto no-scrollbar sm:w-16 shrink-0">
                    {images.map((imgUrl, idx) => (
                      <button
                        key={`rail-thumb-${idx}`}
                        type="button"
                        onClick={() => {
                          setIsSliderPaused(true);
                          setActiveImgIdx(idx);
                        }}
                        aria-label={`View photo ${idx + 1}`}
                        className={`w-14 h-16 sm:w-16 sm:h-20 rounded-lg overflow-hidden border-2 shrink-0 transition-all cursor-pointer ${
                          idx === activeImgIdx
                            ? 'border-[#9f2089] ring-1 ring-[#9f2089]'
                            : 'border-gray-200 opacity-75 hover:opacity-100'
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

                {/* Main Auto-Sliding Image Container */}
                <div className="flex-1 min-w-0 space-y-2">
                  <div
                    className="relative w-full aspect-[4/4.6] sm:aspect-[4/4.3] bg-[#F8F8FA] rounded-lg overflow-hidden select-none"
                    onMouseEnter={() => setIsSliderPaused(true)}
                    onMouseLeave={() => setIsSliderPaused(false)}
                    onTouchStart={handleTouchStart}
                    onTouchEnd={handleTouchEnd}
                  >
                    <div
                      className="flex h-full w-full transform-gpu transition-transform duration-500 ease-out"
                      style={{
                        transform: `translate3d(-${activeImgIdx * 100}%, 0, 0)`,
                      }}
                    >
                      {images.map((imgUrl, idx) => (
                        <div
                          key={`${imgUrl.slice(0, 32)}-${idx}`}
                          className="w-full h-full shrink-0"
                        >
                          <ResilientImage
                            src={imgUrl}
                            alt={`${product.title} photo ${idx + 1}`}
                            eager={idx === 0}
                            fallbackLabel={product.title}
                            className="w-full h-full object-cover object-top"
                          />
                        </div>
                      ))}
                    </div>

                    {/* Top-Left Discount / Stock Tag */}
                    {outOfStock ? (
                      <span className="absolute top-3 left-3 px-2.5 py-1 text-xs font-bold bg-red-600 text-white rounded-sm shadow-xs pointer-events-none">
                        Out of Stock
                      </span>
                    ) : (
                      discountPercent > 0 && (
                        <span className="absolute top-3 left-3 px-2.5 py-1 text-xs font-bold bg-[#9f2089] text-white rounded-sm tabular-nums shadow-xs pointer-events-none">
                          {discountPercent}% off
                        </span>
                      )
                    )}

                    {/* Top-Right Wishlist & Share Buttons */}
                    <div className="absolute top-3 right-3 flex flex-col gap-2">
                      <button
                        type="button"
                        onClick={() => onToggleWishlist(product)}
                        aria-label={
                          isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'
                        }
                        aria-pressed={isWishlisted}
                        className="w-9 h-9 rounded-full bg-white/95 hover:bg-white shadow-sm border border-gray-200 flex items-center justify-center cursor-pointer"
                      >
                        <Heart
                          className={`w-4 h-4 ${
                            isWishlisted
                              ? 'fill-[#9f2089] text-[#9f2089]'
                              : 'text-gray-700'
                          }`}
                        />
                      </button>
                      <button
                        type="button"
                        onClick={handleShare}
                        aria-label="Share product"
                        className="w-9 h-9 rounded-full bg-white/95 hover:bg-white shadow-sm border border-gray-200 flex items-center justify-center text-gray-700 cursor-pointer"
                      >
                        {shareCopied ? (
                          <Check className="w-4 h-4 text-[#038D63]" />
                        ) : (
                          <Share2 className="w-4 h-4" />
                        )}
                      </button>
                    </div>

                    {/* Multi-Image Controls */}
                    {images.length > 1 && (
                      <>
                        <span className="absolute bottom-2.5 right-2.5 px-2 py-0.5 text-[11px] font-semibold bg-black/55 text-white rounded-full tabular-nums">
                          {activeImgIdx + 1} / {images.length}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setIsSliderPaused(true);
                            setActiveImgIdx(
                              (prev) =>
                                (prev - 1 + images.length) % images.length
                            );
                          }}
                          aria-label="Previous image"
                          className="hidden sm:flex absolute left-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 hover:bg-white text-gray-800 shadow-md items-center justify-center cursor-pointer"
                        >
                          <ChevronLeft className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setIsSliderPaused(true);
                            setActiveImgIdx(
                              (prev) => (prev + 1) % images.length
                            );
                          }}
                          aria-label="Next image"
                          className="hidden sm:flex absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 hover:bg-white text-gray-800 shadow-md items-center justify-center cursor-pointer"
                        >
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </>
                    )}
                  </div>

                  {/* Auto-Slide Pagination Dots */}
                  {images.length > 1 && (
                    <div className="flex items-center justify-center gap-1.5 pt-0.5">
                      {images.map((_, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => {
                            setIsSliderPaused(true);
                            setActiveImgIdx(idx);
                          }}
                          aria-label={`Show image ${idx + 1}`}
                          className={`h-1.5 rounded-full transition-all cursor-pointer ${
                            idx === activeImgIdx
                              ? 'w-5 bg-[#9f2089]'
                              : 'w-1.5 bg-gray-300 hover:bg-gray-400'
                          }`}
                        />
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Main Purchase Card + Highlights */}
          <div className="lg:col-span-6 space-y-4">
            <div className="bg-white border-y sm:border border-gray-200 sm:rounded-xl p-4 sm:p-6 space-y-4">
              {/* Category & Title */}
              <div className="space-y-1.5">
                <p className="text-xs font-medium text-gray-500">
                  {product.category} ·{' '}
                  <span className="text-[#9f2089] font-semibold">
                    KAJU COLLECTION
                  </span>
                </p>
                <h1 className="text-lg sm:text-2xl font-bold text-gray-900 leading-snug">
                  {product.title}
                </h1>
              </div>

              {/* Quality Certified Box */}
              <div className="bg-[#F8F8FA] border border-gray-200 rounded-lg p-3 space-y-1">
                <p className="inline-flex items-center gap-1.5 text-xs font-bold text-gray-900">
                  <ShieldCheck className="w-4 h-4 text-[#038D63]" aria-hidden="true" />
                  <span>Quality Certified</span>
                </p>
                <p className="text-xs text-gray-600">
                  This product is quality checked before dispatch for reliable stitching, fabric finish, and sizing.
                </p>
              </div>

              {/* Rating */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#038D63] text-white text-xs font-bold tabular-nums">
                  <span>{safeRating.toFixed(1)}</span>
                  <Star className="w-3 h-3 fill-white text-white" aria-hidden="true" />
                </span>
                <span className="text-xs text-gray-600 tabular-nums">
                  {reviewCount} ratings
                </span>
              </div>

              {/* Price Breakdown */}
              <div className="space-y-1.5 pt-1 border-t border-gray-100">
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
                <p className="text-[11px] text-gray-500">
                  Inclusive of all taxes
                </p>
                {savingsAmount > 0 && (
                  <p className="inline-block px-2.5 py-1 text-xs font-semibold text-[#038D63] bg-emerald-50 border border-emerald-200 rounded-md tabular-nums">
                    You save {formatINR(savingsAmount)} on this order
                  </p>
                )}
              </div>

              {/* Available Offers */}
              <div className="space-y-2 pt-2 border-t border-gray-100">
                <h2 className="text-xs font-bold uppercase tracking-wider text-gray-700">
                  Available Offers
                </h2>
                <ul className="space-y-1.5 text-xs text-gray-700">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#038D63] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>Free delivery on this order across India</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#038D63] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>Secure online payment via UPI &amp; Cash on Delivery</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#038D63] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>7-day easy returns and size exchange</span>
                  </li>
                  {specialOfferPrice !== null &&
                    specialOfferPrice < product.offerPrice && (
                      <li className="flex items-start gap-2">
                        <Tag className="w-4 h-4 text-[#038D63] shrink-0 mt-0.5" aria-hidden="true" />
                        <div>
                          <button
                            type="button"
                            onClick={() =>
                              setShowOfferDetails((prev) => !prev)
                            }
                            className="font-semibold text-[#038D63] hover:underline cursor-pointer text-left"
                          >
                            Get it for {formatINR(specialOfferPrice)} with{' '}
                            {matchingCoupons.length} Special{' '}
                            {matchingCoupons.length === 1 ? 'Offer' : 'Offers'}
                          </button>
                          {showOfferDetails && (
                            <div className="mt-1.5 space-y-1 text-[11px] bg-emerald-50 border border-emerald-200 rounded-md p-2">
                              {matchingCoupons.map((c) => (
                                <p key={c.id} className="text-gray-700">
                                  Apply code{' '}
                                  <span className="font-bold text-[#038D63]">
                                    {c.code}
                                  </span>{' '}
                                  for {c.discountPercent}% extra off at checkout
                                </p>
                              ))}
                            </div>
                          )}
                        </div>
                      </li>
                    )}
                </ul>
              </div>

              {/* Size Picker */}
              <div
                ref={sizeSectionRef}
                id="product-size-selector"
                className="space-y-2.5 pt-2 border-t border-gray-100"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-gray-800">
                    Size:{' '}
                    <span className="text-[#9f2089]">
                      {selectedSize || `Choose ${availableSizes.join(', ')}`}
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowSizeGuide((prev) => !prev)}
                    className="text-xs font-semibold text-[#9f2089] hover:underline cursor-pointer"
                  >
                    {showSizeGuide ? 'Hide size guide' : 'Size guide'}
                  </button>
                </div>

                {showSizeGuide && (
                  <div className="p-3 bg-[#F8F8FA] border border-gray-200 rounded-lg text-[11px] text-gray-700 grid grid-cols-4 gap-2 text-center tabular-nums">
                    <div>
                      <p className="font-bold text-gray-900">S</p>
                      <p>Bust 36&quot;</p>
                    </div>
                    <div>
                      <p className="font-bold text-gray-900">M</p>
                      <p>Bust 38&quot;</p>
                    </div>
                    <div>
                      <p className="font-bold text-gray-900">L</p>
                      <p>Bust 40&quot;</p>
                    </div>
                    <div>
                      <p className="font-bold text-gray-900">XL</p>
                      <p>Bust 42&quot;</p>
                    </div>
                  </div>
                )}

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
                        className={`min-w-[64px] min-h-[42px] px-3.5 py-1.5 text-xs sm:text-sm font-bold rounded-md border transition-colors flex flex-col items-center justify-center leading-tight ${
                          outOfStock || sizeOut
                            ? 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed'
                            : active
                              ? 'bg-[#fdf2fa] text-[#9f2089] border-[#9f2089] cursor-pointer'
                              : sizeError
                                ? 'bg-red-50/40 text-gray-800 border-red-400 hover:border-[#9f2089] cursor-pointer'
                                : 'bg-white text-gray-800 border-gray-300 hover:border-[#9f2089] cursor-pointer'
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

                {sizeError && !selectedSize && !outOfStock && (
                  <p role="alert" className="text-xs font-semibold text-red-600">
                    Please select a size ({availableSizes.join(', ')}) before continuing.
                  </p>
                )}
              </div>

              {/* Quantity Stepper */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <span className="text-xs font-bold text-gray-700">
                  Quantity
                </span>
                <div className="inline-flex items-center border border-gray-300 rounded-md overflow-hidden bg-white">
                  <button
                    type="button"
                    disabled={outOfStock || quantity <= 1}
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="w-9 h-9 flex items-center justify-center text-gray-700 hover:bg-gray-100 disabled:opacity-40 cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-10 text-center text-sm font-bold text-gray-900 tabular-nums">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    disabled={outOfStock || quantity >= maxSelectableQty}
                    onClick={() =>
                      setQuantity((q) => Math.min(maxSelectableQty, q + 1))
                    }
                    aria-label="Increase quantity"
                    className="w-9 h-9 flex items-center justify-center text-gray-700 hover:bg-gray-100 disabled:opacity-40 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
                {!outOfStock &&
                  selectedSize &&
                  typeof selectedSizeStock === 'number' &&
                  selectedSizeStock > 0 && (
                    <span className="text-xs font-semibold text-amber-700 tabular-nums">
                      {selectedSizeStock <= 5
                        ? `Only ${selectedSizeStock} left in size ${selectedSize}`
                        : `${selectedSizeStock} available in size ${selectedSize}`}
                    </span>
                  )}
                {!outOfStock &&
                  !selectedSize &&
                  typeof product.stockQuantity === 'number' && (
                    <span className="text-xs font-semibold text-amber-700 tabular-nums">
                      {product.stockQuantity <= 5
                        ? `Only ${product.stockQuantity} left in stock`
                        : `${product.stockQuantity} available`}
                    </span>
                  )}
              </div>

              {/* Deliver To PIN Code Checker */}
              <div className="space-y-2 pt-2 border-t border-gray-100">
                <label
                  htmlFor="product-page-pin"
                  className="flex items-center gap-1.5 text-xs font-bold text-gray-800"
                >
                  <MapPin className="w-4 h-4 text-[#9f2089]" aria-hidden="true" />
                  <span>Deliver to</span>
                </label>
                <form onSubmit={handleCheckPin} className="flex gap-2 max-w-sm">
                  <input
                    id="product-page-pin"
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
                    className="px-4 py-2 text-xs font-bold text-white bg-gray-900 hover:bg-gray-800 rounded-md cursor-pointer whitespace-nowrap"
                  >
                    Check
                  </button>
                </form>
                {pinStatus ? (
                  <p
                    className={`text-xs font-medium ${
                      pinStatus.valid ? 'text-[#038D63]' : 'text-red-600'
                    }`}
                  >
                    {pinStatus.message}
                  </p>
                ) : (
                  <p className="text-[11px] text-gray-500">
                    Enter pincode to check delivery estimate
                  </p>
                )}
              </div>

              {/* Action Buttons (Desktop & Tablet inline) */}
              <div className="hidden md:grid grid-cols-2 gap-3 pt-2">
                <button
                  type="button"
                  disabled={outOfStock}
                  onClick={justAdded ? onOpenBag : handleAdd}
                  className={`py-3 px-4 min-h-[46px] inline-flex items-center justify-center gap-2 text-sm font-bold rounded-md border transition-colors ${
                    outOfStock
                      ? 'bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed'
                      : justAdded
                        ? 'bg-[#038D63] border-[#038D63] text-white cursor-pointer'
                        : 'bg-white border-gray-900 text-gray-900 hover:bg-gray-50 cursor-pointer'
                  }`}
                >
                  {outOfStock ? (
                    <span>Out of Stock</span>
                  ) : justAdded ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Added · View Cart</span>
                    </>
                  ) : (
                    <>
                      <ShoppingCart className="w-4 h-4" />
                      <span>Add to cart</span>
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
                  <ChevronsRight className="w-4 h-4" />
                  <span>{outOfStock ? 'Unavailable' : 'Buy now'}</span>
                </button>
              </div>

              {justAdded && (
                <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-semibold text-[#038D63]">
                  <span>
                    Added {quantity} × size {selectedSize} to your cart.
                  </span>
                  <button
                    type="button"
                    onClick={onOpenBag}
                    className="underline font-bold cursor-pointer shrink-0"
                  >
                    Open Cart
                  </button>
                </div>
              )}

              <p className="text-[11px] text-gray-500 pt-1">
                Sold by{' '}
                <span className="font-semibold text-gray-700">
                  KAJU COLLECTION
                </span>{' '}
                · Ships from India · 7-day return policy
              </p>
            </div>

            {/* Highlights Card */}
            <div className="bg-white border-y sm:border border-gray-200 sm:rounded-xl p-4 sm:p-5 space-y-2.5">
              <h2 className="text-sm font-bold text-gray-900">Highlights</h2>
              <div className="grid grid-cols-2 gap-y-2 text-xs">
                <span className="text-gray-500">Country of Origin</span>
                <span className="font-semibold text-gray-800">India</span>
                <span className="text-gray-500">Category</span>
                <span className="font-semibold text-gray-800">
                  {product.category}
                </span>
                {product.fabric && (
                  <>
                    <span className="text-gray-500">Fabric</span>
                    <span className="font-semibold text-gray-800">
                      {product.fabric}
                    </span>
                  </>
                )}
                <span className="text-gray-500">Sizes Available</span>
                <span className="font-semibold text-gray-800">
                  {availableSizes.join(', ')}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Full-Width Section: About This Item */}
        <section className="bg-white border-y sm:border border-gray-200 sm:rounded-xl p-4 sm:p-6 space-y-3">
          <h2 className="text-base sm:text-lg font-bold text-gray-900">
            About this item
          </h2>
          <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm text-gray-700 leading-relaxed">
            {aboutBullets.map((point, idx) => (
              <li key={idx}>{point}</li>
            ))}
          </ul>
          {product.description?.trim() && (
            <div className="pt-3 border-t border-gray-100 space-y-1">
              <h3 className="text-xs sm:text-sm font-bold text-gray-900">
                Description &amp; Styling Notes
              </h3>
              <p className="text-xs sm:text-sm text-gray-700 leading-relaxed whitespace-pre-line">
                {product.description}
              </p>
            </div>
          )}
        </section>

        {/* Full-Width Section: Specifications */}
        <section className="bg-white border-y sm:border border-gray-200 sm:rounded-xl p-4 sm:p-6 space-y-3">
          <h2 className="text-base sm:text-lg font-bold text-gray-900">
            Specifications
          </h2>
          <div className="divide-y divide-gray-200 text-xs sm:text-sm">
            <div className="py-2.5 grid grid-cols-2 sm:grid-cols-3 gap-3">
              <span className="text-gray-500">Country of Origin</span>
              <span className="font-medium text-gray-900 sm:col-span-2">
                India
              </span>
            </div>
            <div className="py-2.5 grid grid-cols-2 sm:grid-cols-3 gap-3">
              <span className="text-gray-500">Fabric &amp; Material</span>
              <span className="font-medium text-gray-900 sm:col-span-2">
                {product.fabric || 'Boutique Comfort Blend'}
              </span>
            </div>
            <div className="py-2.5 grid grid-cols-2 sm:grid-cols-3 gap-3">
              <span className="text-gray-500">Collection Category</span>
              <span className="font-medium text-gray-900 sm:col-span-2">
                {product.category}
              </span>
            </div>
            <div className="py-2.5 grid grid-cols-2 sm:grid-cols-3 gap-3">
              <span className="text-gray-500">Sizes</span>
              <span className="font-medium text-gray-900 sm:col-span-2">
                {availableSizes.join(', ')}
              </span>
            </div>
            <div className="py-2.5 grid grid-cols-2 sm:grid-cols-3 gap-3">
              <span className="text-gray-500">Payment Support</span>
              <span className="font-medium text-gray-900 sm:col-span-2">
                Cash on Delivery &amp; UPI
              </span>
            </div>
          </div>
        </section>

        {/* Full-Width Section: Delivery & Returns */}
        <section className="bg-white border-y sm:border border-gray-200 sm:rounded-xl p-4 sm:p-6 space-y-3">
          <h2 className="text-base sm:text-lg font-bold text-gray-900">
            Delivery &amp; returns
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="border border-gray-200 rounded-lg p-3.5 space-y-1">
              <p className="inline-flex items-center gap-1.5 text-xs font-bold text-gray-900">
                <Truck className="w-4 h-4 text-[#9f2089]" aria-hidden="true" />
                <span>Free delivery, 4–6 Days</span>
              </p>
              <p className="text-xs text-gray-600 leading-relaxed">
                Dispatched within 24 hours of confirmation with live order tracking updates.
              </p>
            </div>
            <div className="border border-gray-200 rounded-lg p-3.5 space-y-1">
              <p className="inline-flex items-center gap-1.5 text-xs font-bold text-gray-900">
                <RotateCcw className="w-4 h-4 text-[#9f2089]" aria-hidden="true" />
                <span>7-day returns &amp; size exchange</span>
              </p>
              <p className="text-xs text-gray-600 leading-relaxed">
                Request an easy return or size replacement directly through customer support.
              </p>
            </div>
            <div className="border border-amber-200 bg-amber-50/40 rounded-lg p-3.5 space-y-1">
              <p className="inline-flex items-center gap-1.5 text-xs font-bold text-gray-900">
                <ShieldCheck className="w-4 h-4 text-[#038D63]" aria-hidden="true" />
                <span>Quality checked before dispatch</span>
              </p>
              <p className="text-xs text-gray-600 leading-relaxed">
                Check our size guide before ordering. Keep original tags intact for returns.
              </p>
            </div>
          </div>
        </section>

        {/* Full-Width Section: Ratings & Reviews */}
        <section className="bg-white border-y sm:border border-gray-200 sm:rounded-xl p-4 sm:p-6 space-y-4">
          <h2 className="text-base sm:text-lg font-bold text-gray-900">
            Ratings &amp; reviews
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
            <div className="sm:col-span-3 text-center sm:text-left space-y-1">
              <p className="text-3xl sm:text-4xl font-extrabold text-gray-900 tabular-nums">
                {safeRating.toFixed(1)}
              </p>
              <div className="flex items-center justify-center sm:justify-start gap-0.5 text-amber-500">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`w-4 h-4 ${
                      i < Math.round(safeRating)
                        ? 'fill-amber-500 text-amber-500'
                        : 'text-gray-300'
                    }`}
                    aria-hidden="true"
                  />
                ))}
              </div>
              <p className="text-xs text-gray-500 tabular-nums">
                {reviewCount} ratings
              </p>
            </div>

            <div className="sm:col-span-9 space-y-1.5 max-w-xl">
              {ratingBars.map((bar) => (
                <div
                  key={bar.stars}
                  className="flex items-center gap-2.5 text-xs tabular-nums"
                >
                  <span className="w-7 text-gray-700 font-semibold shrink-0">
                    {bar.stars} ★
                  </span>
                  <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#038D63] rounded-full"
                      style={{ width: `${bar.pct}%` }}
                    />
                  </div>
                  <span className="w-10 text-right text-gray-500 shrink-0">
                    {bar.count}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {productCustomerReviews.length > 0 && (
            <div className="pt-4 border-t border-gray-200 space-y-3">
              <p className="text-xs font-bold uppercase tracking-wider text-gray-600">
                Verified Customer Reviews ({productCustomerReviews.length})
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {productCustomerReviews.slice(0, 6).map((rev) => (
                  <div
                    key={rev.id}
                    className="bg-[#F8F8FA] border border-gray-200 rounded-lg p-3 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-gray-900 truncate">
                        {rev.customerName}
                      </span>
                      <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-[#038D63] text-white text-[11px] font-bold tabular-nums shrink-0">
                        <span>{Number(rev.rating).toFixed(1)}</span>
                        <Star className="w-2.5 h-2.5 fill-white text-white" aria-hidden="true" />
                      </span>
                    </div>
                    {rev.comment && (
                      <p className="text-xs text-gray-700 leading-relaxed">
                        {rev.comment}
                      </p>
                    )}
                    <p className="text-[10px] font-semibold text-[#038D63]">
                      Verified Delivered Order
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Scroll Down Section: Similar Products */}
        {similarProducts.length > 0 && (
          <section
            aria-label="Similar products"
            className="bg-white border-y sm:border border-gray-200 sm:rounded-xl p-3 sm:p-6 space-y-3"
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-base sm:text-lg font-bold text-gray-900">
                  Similar products
                </h2>
                <p className="text-xs text-gray-500">
                  In this same category
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigateHome(product.category)}
                className="px-3 py-1.5 text-xs font-semibold text-gray-800 bg-white border border-gray-300 hover:bg-gray-50 rounded-md cursor-pointer"
              >
                View all
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 sm:gap-4">
              {similarProducts.slice(0, 10).map(renderShowcaseCard)}
            </div>
          </section>
        )}
      </div>

      {/* Mobile Sticky Bottom Buy Bar */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-white border-t border-gray-200 px-3 py-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] shadow-[0_-4px_16px_rgba(0,0,0,0.08)]">
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            disabled={outOfStock}
            onClick={justAdded ? onOpenBag : handleAdd}
            className={`py-2.5 px-3 min-h-[44px] inline-flex items-center justify-center gap-1.5 text-sm font-bold rounded-md border transition-colors ${
              outOfStock
                ? 'bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed'
                : justAdded
                  ? 'bg-[#038D63] border-[#038D63] text-white cursor-pointer'
                  : 'bg-white border-[#9f2089] text-[#9f2089] active:bg-[#fdf2fa] cursor-pointer'
            }`}
          >
            {outOfStock ? (
              <span>Out of Stock</span>
            ) : justAdded ? (
              <>
                <Check className="w-4 h-4" aria-hidden="true" />
                <span>View Cart</span>
              </>
            ) : (
              <>
                <ShoppingCart className="w-4 h-4" aria-hidden="true" />
                <span>Add to Cart</span>
              </>
            )}
          </button>

          <button
            type="button"
            disabled={outOfStock}
            onClick={handleBuy}
            className={`py-2.5 px-3 min-h-[44px] inline-flex items-center justify-center gap-1.5 text-sm font-bold rounded-md transition-colors ${
              outOfStock
                ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                : 'bg-[#9f2089] active:bg-[#821970] text-white cursor-pointer'
            }`}
          >
            <ChevronsRight className="w-4 h-4" aria-hidden="true" />
            <span>{outOfStock ? 'Unavailable' : 'Buy Now'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
