import { useEffect, useMemo } from 'react';
import {
  ArrowRight,
  BadgePercent,
  Minus,
  Plus,
  ShoppingCart,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import { CartItem } from '../types';
import { formatINR } from '../utils/format';
import { ResilientImage } from './ResilientImage';

interface ShoppingBagDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQuantity: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onProceedToCheckout: () => void;
}

export function ShoppingBagDrawer({
  isOpen,
  onClose,
  items,
  onUpdateQuantity,
  onRemoveItem,
  onProceedToCheckout,
}: ShoppingBagDrawerProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const subtotal = useMemo(
    () =>
      items.reduce(
        (sum, item) => sum + item.product.offerPrice * item.quantity,
        0
      ),
    [items]
  );

  const mrpDiscountSavings = useMemo(
    () =>
      items.reduce((sum, item) => {
        const diff = Math.max(
          0,
          item.product.originalPrice - item.product.offerPrice
        );
        return sum + diff * item.quantity;
      }, 0),
    [items]
  );

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="bag-drawer-title"
    >
      <div
        className="w-full max-w-md bg-[#F5F5F7] h-full flex flex-col shadow-2xl border-l border-gray-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="px-5 py-4 bg-white border-b border-gray-200 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-2.5">
            <ShoppingCart
              className="w-5 h-5 text-[#9f2089]"
              aria-hidden="true"
            />
            <h2
              id="bag-drawer-title"
              className="text-lg font-bold text-gray-900"
            >
              Shopping Cart ({items.reduce((s, i) => s + i.quantity, 0)})
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close shopping cart"
            className="p-2 -mr-2 text-gray-500 hover:text-gray-900 rounded-md cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9f2089]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
          {items.length === 0 ? (
            <div className="bg-white border border-gray-200 rounded-xl p-8 text-center space-y-3 mt-4">
              <ShoppingCart
                className="w-10 h-10 text-gray-300 mx-auto"
                aria-hidden="true"
              />
              <h3 className="text-lg font-bold text-gray-900">
                Your cart is empty
              </h3>
              <p className="text-sm text-gray-500">
                Select a size and add dresses from our collection to get Free
                Delivery across India.
              </p>
            </div>
          ) : (
            <>
              {/* Total Savings Highlight Banner */}
              {mrpDiscountSavings > 0 && (
                <div className="bg-[#e8f8f2] border border-[#b7ebd8] text-[#038D63] rounded-xl px-4 py-2.5 flex items-center gap-2 text-xs sm:text-sm font-bold tabular-nums">
                  <BadgePercent className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>
                    You save {formatINR(mrpDiscountSavings)} on this order!
                  </span>
                </div>
              )}

              {/* Cart Items */}
              <div className="space-y-3">
                {items.map((item) => (
                  <div
                    key={item.key}
                    className="bg-white border border-gray-200 rounded-xl p-3.5 flex gap-3.5"
                  >
                    <div className="w-20 h-26 rounded-lg overflow-hidden bg-[#F5F5F7] shrink-0">
                      <ResilientImage
                        src={item.product.imageUrl}
                        alt={item.product.title}
                        fallbackLabel={item.product.title}
                        className="w-full h-full object-cover object-top"
                      />
                    </div>

                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-sm font-semibold text-gray-900 line-clamp-2">
                            {item.product.title}
                          </h3>
                          <button
                            type="button"
                            onClick={() => onRemoveItem(item.key)}
                            aria-label={`Remove ${item.product.title}`}
                            className="p-1 text-gray-400 hover:text-red-600 cursor-pointer shrink-0"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        <p className="text-xs text-gray-500 mt-0.5">
                          Size: <span className="font-semibold">{item.size}</span>{' '}
                          · Free Delivery
                        </p>
                      </div>

                      <div className="flex items-center justify-between gap-2 mt-3">
                        <div className="inline-flex items-center border border-gray-300 rounded-md bg-white">
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(item.key, -1)}
                            aria-label="Decrease quantity"
                            className="w-8 h-7 flex items-center justify-center text-gray-800 hover:bg-gray-100 rounded-l-md cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-8 text-center text-xs font-bold tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(item.key, 1)}
                            aria-label="Increase quantity"
                            className="w-8 h-7 flex items-center justify-center text-gray-800 hover:bg-gray-100 rounded-r-md cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="text-right tabular-nums">
                          <span className="text-sm font-bold text-gray-900">
                            {formatINR(item.product.offerPrice * item.quantity)}
                          </span>
                          {item.product.originalPrice >
                            item.product.offerPrice && (
                            <span className="block text-[11px] text-gray-400 line-through">
                              {formatINR(
                                item.product.originalPrice * item.quantity
                              )}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Price Details Breakdown */}
              <div className="bg-white border border-gray-200 rounded-xl p-4 space-y-2 text-sm tabular-nums">
                <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">
                  Price Details
                </h3>
                <div className="flex justify-between text-gray-700">
                  <span>Total Product Price</span>
                  <span>{formatINR(subtotal + mrpDiscountSavings)}</span>
                </div>
                {mrpDiscountSavings > 0 && (
                  <div className="flex justify-between text-[#038D63] font-medium">
                    <span>Total Discounts</span>
                    <span>-{formatINR(mrpDiscountSavings)}</span>
                  </div>
                )}
                <div className="flex justify-between items-center text-gray-700">
                  <span className="inline-flex items-center gap-1.5">
                    <Truck className="w-3.5 h-3.5 text-[#038D63]" />
                    <span>Delivery</span>
                  </span>
                  <span className="text-[#038D63] font-bold">
                    Free Delivery
                  </span>
                </div>
                <div className="flex justify-between pt-2.5 border-t border-gray-200 text-base font-bold text-gray-900">
                  <span>Order Total</span>
                  <span>{formatINR(subtotal)}</span>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Sticky Checkout Footer */}
        {items.length > 0 && (
          <div className="p-4 bg-white border-t border-gray-200 shrink-0 space-y-2">
            <button
              type="button"
              onClick={onProceedToCheckout}
              className="w-full py-3 px-4 min-h-[46px] inline-flex items-center justify-center gap-2 text-sm font-bold text-white bg-[#9f2089] hover:bg-[#821970] rounded-md transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9f2089] focus-visible:ring-offset-2"
            >
              <span>Proceed to Checkout · {formatINR(subtotal)}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
            <p className="text-[11px] text-center text-gray-500">
              Apply coupons and select COD or UPI on the Checkout page.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
