import { useEffect, useState } from 'react';
import { ShoppingCart, X } from 'lucide-react';
import { DressSize, Product } from '../types';
import {
  calculateDiscountPercent,
  formatINR,
  getProductSizes,
  isSizeOutOfStock,
} from '../utils/format';
import { ResilientImage } from './ResilientImage';

interface SizeSelectModalProps {
  product: Product | null;
  onClose: () => void;
  onConfirmSize: (product: Product, size: DressSize) => void;
}

export function SizeSelectModal({
  product,
  onClose,
  onConfirmSize,
}: SizeSelectModalProps) {
  const [selectedSize, setSelectedSize] = useState<DressSize | null>(null);
  const [showHint, setShowHint] = useState(false);

  useEffect(() => {
    if (!product) return;
    setSelectedSize(null);
    setShowHint(false);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  const availableSizes = getProductSizes(product);
  const discount = calculateDiscountPercent(
    product.originalPrice,
    product.offerPrice
  );

  const handleConfirm = () => {
    if (!selectedSize || isSizeOutOfStock(product, selectedSize)) {
      setShowHint(true);
      return;
    }
    onConfirmSize(product, selectedSize);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="size-select-modal-title"
    >
      <div
        className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-3.5 border-b border-gray-200 flex items-center justify-between gap-4">
          <h2
            id="size-select-modal-title"
            className="text-base font-bold text-gray-900"
          >
            Select Size
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close size selector"
            className="p-1.5 text-gray-500 hover:text-gray-900 rounded-md cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9f2089]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          {/* Selected Dress Preview */}
          <div className="flex items-center gap-3.5 bg-[#F8F8FA] border border-gray-200 rounded-xl p-3">
            <div className="w-16 h-20 rounded-lg overflow-hidden bg-gray-100 shrink-0">
              <ResilientImage
                src={product.imageUrl}
                alt={product.title}
                fallbackLabel={product.title}
                className="w-full h-full object-cover object-top"
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-[#9f2089]">
                {product.category}
              </p>
              <h3 className="text-sm font-semibold text-gray-900 line-clamp-2 mt-0.5">
                {product.title}
              </h3>
              <div className="flex items-baseline gap-2 tabular-nums mt-1">
                <span className="text-base font-bold text-gray-900">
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
          </div>

          {/* Size Options */}
          <div>
            <p className="text-xs font-semibold text-gray-700 mb-2.5">
              Choose a size to add to cart and continue to checkout:
            </p>
            <div className="grid grid-cols-4 gap-2.5">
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
                    disabled={sizeOut}
                    onClick={() => {
                      setSelectedSize(size);
                      setShowHint(false);
                    }}
                    aria-pressed={active}
                    className={`min-h-[46px] py-1.5 text-sm font-bold rounded-full border transition-colors flex flex-col items-center justify-center leading-tight focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9f2089] ${
                      sizeOut
                        ? 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed'
                        : active
                          ? 'bg-[#9f2089] text-white border-[#9f2089] cursor-pointer'
                          : 'bg-white text-gray-800 border-gray-300 hover:border-[#9f2089] hover:text-[#9f2089] cursor-pointer'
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
                        <span
                          className={`text-[10px] font-semibold tabular-nums ${
                            active ? 'text-white/90' : 'text-amber-700'
                          }`}
                        >
                          {sizeQty} left
                        </span>
                      )
                    )}
                  </button>
                );
              })}
            </div>
            {showHint && !selectedSize && (
              <p
                role="alert"
                className="text-xs font-semibold text-red-600 mt-2"
              >
                Please select a size ({availableSizes.join(', ')}) to continue.
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={handleConfirm}
            className="w-full py-3 px-4 min-h-[46px] inline-flex items-center justify-center gap-2 text-sm font-bold text-white bg-[#9f2089] hover:bg-[#821970] rounded-md transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9f2089] focus-visible:ring-offset-2"
          >
            <ShoppingCart className="w-4 h-4" aria-hidden="true" />
            <span>
              {selectedSize
                ? `Add Size ${selectedSize} & Go to Checkout`
                : 'Add to Cart & Go to Checkout'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
