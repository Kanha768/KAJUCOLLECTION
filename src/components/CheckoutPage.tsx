import { FormEvent, useEffect, useMemo, useState } from 'react';
import { User } from 'firebase/auth';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import {
  ArrowLeft,
  BadgePercent,
  CheckCircle2,
  LogIn,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingCart,
  Tag,
  Trash2,
  Truck,
  UserPlus,
} from 'lucide-react';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import {
  CartItem,
  Coupon,
  Order,
  OrderItem,
  PaymentMode,
  Product,
} from '../types';
import {
  formatINR,
  generateKajuOrderId,
  getOrderInvoiceNumber,
  getOrderLabelNumber,
  isProductOutOfStock,
  sanitizePlainText,
} from '../utils/format';
import { ResilientImage } from './ResilientImage';

interface CheckoutPageProps {
  user: User | null;
  items: CartItem[];
  products?: Product[];
  coupons: Coupon[];
  onUpdateQuantity: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onClearBag: () => void;
  onBackToStore: () => void;
  onViewOrders: () => void;
  onRequestAuth: (initialMode?: 'login' | 'signup') => void;
}

interface PlacedOrderSummary {
  orderId: string;
  customerName: string;
  totalAmount: number;
  totalSavings: number;
  paymentMode: PaymentMode;
  itemCount: number;
}

export function CheckoutPage({
  user,
  items,
  products = [],
  coupons,
  onUpdateQuantity,
  onRemoveItem,
  onClearBag,
  onBackToStore,
  onViewOrders,
  onRequestAuth,
}: CheckoutPageProps) {
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [couponMessage, setCouponMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const [customerName, setCustomerName] = useState(
    () => user?.displayName?.trim() || ''
  );
  const [phoneNumber, setPhoneNumber] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [houseStreet, setHouseStreet] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('');
  const [pinCode, setPinCode] = useState('');
  const [paymentMode, setPaymentMode] =
    useState<PaymentMode>('Cash on Delivery');

  const [submitting, setSubmitting] = useState(false);
  const [orderError, setOrderError] = useState<string | null>(null);
  const [placedOrder, setPlacedOrder] = useState<PlacedOrderSummary | null>(
    null
  );

  useEffect(() => {
    if (!user) {
      setPlacedOrder(null);
      return;
    }
    setOrderError(null);
    if (user.displayName && !customerName) {
      setCustomerName(user.displayName.trim());
    }
  }, [user, customerName]);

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

  const isCouponPaymentCompatible = (
    coupon: Coupon,
    mode: PaymentMode
  ): boolean => {
    const scope = coupon.applicablePaymentMode || 'both';
    if (scope === 'online_only') {
      return mode === 'Pay Online via UPI' || mode === 'UPI';
    }
    if (scope === 'cod_only') {
      return mode === 'Cash on Delivery';
    }
    return true;
  };

  const { discountAmount, eligibleSubtotal, paymentEligible } = useMemo(() => {
    if (!appliedCoupon || items.length === 0) {
      return { discountAmount: 0, eligibleSubtotal: 0, paymentEligible: true };
    }
    if (!isCouponPaymentCompatible(appliedCoupon, paymentMode)) {
      return { discountAmount: 0, eligibleSubtotal: 0, paymentEligible: false };
    }
    const target = appliedCoupon.applicableCategory.trim().toLowerCase();
    const eligible = items.reduce((sum, item) => {
      const itemCat = item.product.category.trim().toLowerCase();
      if (target === 'all' || itemCat === target) {
        return sum + item.product.offerPrice * item.quantity;
      }
      return sum;
    }, 0);
    const discount = Math.round(
      (eligible * appliedCoupon.discountPercent) / 100
    );
    return {
      discountAmount: discount,
      eligibleSubtotal: eligible,
      paymentEligible: true,
    };
  }, [appliedCoupon, items, paymentMode]);

  const totalAmount = Math.max(0, subtotal - discountAmount);
  const totalSavings = mrpDiscountSavings + discountAmount;
  const totalItemCount = items.reduce((s, i) => s + i.quantity, 0);

  const handleApplyCoupon = (e: FormEvent) => {
    e.preventDefault();
    const code = couponInput.trim().toUpperCase();
    if (!code) {
      setCouponMessage({ type: 'error', text: 'Please enter a coupon code.' });
      return;
    }

    const found = coupons.find((c) => c.code.trim().toUpperCase() === code);
    if (!found) {
      setAppliedCoupon(null);
      setCouponMessage({
        type: 'error',
        text: `Coupon "${code}" is invalid or expired.`,
      });
      return;
    }

    if (!isCouponPaymentCompatible(found, paymentMode)) {
      setAppliedCoupon(null);
      setCouponMessage({
        type: 'error',
        text:
          found.applicablePaymentMode === 'online_only'
            ? `Code ${found.code} is valid for Online Payment (UPI) orders only.`
            : `Code ${found.code} is valid for Cash on Delivery orders only.`,
      });
      return;
    }

    const target = found.applicableCategory.trim().toLowerCase();
    const matchingSubtotal = items.reduce((sum, item) => {
      const itemCat = item.product.category.trim().toLowerCase();
      if (target === 'all' || itemCat === target) {
        return sum + item.product.offerPrice * item.quantity;
      }
      return sum;
    }, 0);

    if (matchingSubtotal <= 0) {
      setAppliedCoupon(null);
      setCouponMessage({
        type: 'error',
        text: `Code ${found.code} applies only to "${found.applicableCategory}" dresses.`,
      });
      return;
    }

    const paymentScopeHint =
      found.applicablePaymentMode === 'online_only'
        ? ' (Online UPI only)'
        : found.applicablePaymentMode === 'cod_only'
          ? ' (Cash on Delivery only)'
          : '';

    setAppliedCoupon(found);
    setCouponMessage({
      type: 'success',
      text:
        target === 'all'
          ? `${found.code} applied — ${found.discountPercent}% off all dresses${paymentScopeHint}`
          : `${found.code} applied — ${found.discountPercent}% off ${found.applicableCategory}${paymentScopeHint}`,
    });
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponInput('');
    setCouponMessage(null);
  };

  const handlePlaceOrder = async (e: FormEvent) => {
    e.preventDefault();
    setOrderError(null);

    if (!user || !auth.currentUser || auth.currentUser.isAnonymous) {
      setOrderError(
        'Please sign in or create an account to place your order.'
      );
      onRequestAuth('login');
      return;
    }

    if (items.length === 0) {
      setOrderError('Your shopping cart is empty.');
      return;
    }

    if (products.length > 0) {
      const requestedQtyByProduct = new Map<string, number>();
      const requestedQtyByProductSize = new Map<string, number>();
      for (const item of items) {
        requestedQtyByProduct.set(
          item.product.id,
          (requestedQtyByProduct.get(item.product.id) || 0) + item.quantity
        );
        const sizeKey = `${item.product.id}_${item.size}`;
        requestedQtyByProductSize.set(
          sizeKey,
          (requestedQtyByProductSize.get(sizeKey) || 0) + item.quantity
        );
      }
      for (const item of items) {
        const liveProduct = products.find((p) => p.id === item.product.id);
        if (!liveProduct) {
          setOrderError(
            `"${item.product.title}" is no longer available in the catalog. Please remove it from your cart.`
          );
          return;
        }
        if (isProductOutOfStock(liveProduct)) {
          setOrderError(
            `"${liveProduct.title}" is currently out of stock. Please remove it from your cart to continue.`
          );
          return;
        }
        if (
          liveProduct.sizeQuantities &&
          typeof liveProduct.sizeQuantities[item.size] === 'number'
        ) {
          const sizeStock = Math.max(
            0,
            Math.floor(liveProduct.sizeQuantities[item.size]!)
          );
          const requestedForSize =
            requestedQtyByProductSize.get(`${liveProduct.id}_${item.size}`) || 0;
          if (sizeStock <= 0) {
            setOrderError(
              `Size ${item.size} of "${liveProduct.title}" is currently out of stock. Please remove it or pick another size.`
            );
            return;
          }
          if (requestedForSize > sizeStock) {
            setOrderError(
              `Only ${sizeStock} unit(s) left in size ${item.size} for "${liveProduct.title}". Please adjust your cart quantity.`
            );
            return;
          }
        } else {
          const totalRequested = requestedQtyByProduct.get(liveProduct.id) || 0;
          if (
            typeof liveProduct.stockQuantity === 'number' &&
            totalRequested > liveProduct.stockQuantity
          ) {
            setOrderError(
              `Only ${liveProduct.stockQuantity} unit(s) left in stock for "${liveProduct.title}". Please adjust your cart quantity.`
            );
            return;
          }
        }
      }
    }

    const cleanName = sanitizePlainText(customerName, 120);
    const digitsOnlyPhone = phoneNumber.replace(/\D/g, '').slice(-10);
    const digitsOnlyWhatsapp = whatsappNumber.replace(/\D/g, '').slice(-10);
    const cleanHouse = sanitizePlainText(houseStreet, 240);
    const cleanCity = sanitizePlainText(city, 80);
    const cleanState = sanitizePlainText(stateName, 80);
    const cleanPin = pinCode.replace(/\D/g, '');

    if (!cleanName || cleanName.length < 2) {
      setOrderError('Please enter your full name.');
      return;
    }
    if (!/^[0-9]{10}$/.test(digitsOnlyPhone)) {
      setOrderError('Please enter a valid 10-digit Phone Number.');
      return;
    }
    if (
      paymentMode === 'Pay Online via UPI' &&
      !/^[0-9]{10}$/.test(digitsOnlyWhatsapp)
    ) {
      setOrderError(
        'Both Phone Number and 10-digit WhatsApp Number are required for Pay Online via UPI.'
      );
      return;
    }
    if (
      paymentMode === 'Cash on Delivery' &&
      whatsappNumber.trim().length > 0 &&
      !/^[0-9]{10}$/.test(digitsOnlyWhatsapp)
    ) {
      setOrderError(
        'Please enter a valid 10-digit WhatsApp Number or leave it blank for Cash on Delivery.'
      );
      return;
    }
    if (!cleanHouse || !cleanCity || !cleanState) {
      setOrderError('Please enter your House/Street, City, and State.');
      return;
    }
    if (!/^[0-9]{6}$/.test(cleanPin)) {
      setOrderError('Please enter a valid 6-digit PIN code.');
      return;
    }

    const combinedAddress = `${cleanHouse}, ${cleanCity}, ${cleanState}`;

    // Recompute authoritative items and prices directly from live catalog to block localStorage tampering
    const orderItems: OrderItem[] = items.map((item) => {
      const liveProduct =
        products.find((p) => p.id === item.product.id) ?? item.product;
      const safeQty = Math.max(1, Math.min(20, Math.floor(Number(item.quantity) || 1)));
      const safeUnitPrice = Math.max(
        1,
        Math.round(Number(liveProduct.offerPrice) || 0)
      );
      return {
        productId: liveProduct.id,
        title: sanitizePlainText(liveProduct.title, 160),
        category: sanitizePlainText(liveProduct.category, 80),
        size: item.size,
        quantity: safeQty,
        unitPrice: safeUnitPrice,
        imageUrl: liveProduct.imageUrl,
      };
    });

    const authoritativeSubtotal = Math.round(
      orderItems.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0)
    );

    const verifiedCoupon = appliedCoupon
      ? coupons.find(
          (c) =>
            c.id === appliedCoupon.id &&
            c.code.trim().toUpperCase() === appliedCoupon.code.trim().toUpperCase()
        ) ?? null
      : null;

    let authoritativeDiscount = 0;
    if (verifiedCoupon && isCouponPaymentCompatible(verifiedCoupon, paymentMode)) {
      const targetCat = verifiedCoupon.applicableCategory.trim().toLowerCase();
      const eligibleSum = orderItems.reduce((sum, item) => {
        if (targetCat === 'all' || item.category.trim().toLowerCase() === targetCat) {
          return sum + item.unitPrice * item.quantity;
        }
        return sum;
      }, 0);
      const boundedPercent = Math.min(
        95,
        Math.max(0, Math.round(Number(verifiedCoupon.discountPercent) || 0))
      );
      authoritativeDiscount = Math.min(
        authoritativeSubtotal,
        Math.round((eligibleSum * boundedPercent) / 100)
      );
    }

    const authoritativeTotal = Math.max(
      0,
      authoritativeSubtotal - authoritativeDiscount
    );
    const itemCount = orderItems.reduce((sum, i) => sum + i.quantity, 0);
    const currentUid = auth.currentUser.uid;
    const currentEmail = auth.currentUser.email?.toLowerCase() || null;

    setSubmitting(true);
    try {
      const customOrderId = generateKajuOrderId();
      const nowMs = Date.now();
      const orderPayload = {
        userId: currentUid,
        userEmail: currentEmail,
        customerName: cleanName.slice(0, 120),
        phoneNumber: digitsOnlyPhone,
        whatsappNumber: digitsOnlyWhatsapp || digitsOnlyPhone,
        address: combinedAddress.slice(0, 500),
        houseStreet: cleanHouse.slice(0, 240),
        city: cleanCity.slice(0, 80),
        state: cleanState.slice(0, 80),
        pinCode: cleanPin,
        paymentMode,
        items: orderItems,
        subtotal: authoritativeSubtotal,
        discountAmount: authoritativeDiscount,
        couponCode:
          verifiedCoupon && authoritativeDiscount > 0
            ? verifiedCoupon.code
            : null,
        totalAmount: authoritativeTotal,
        status: 'Pending' as const,
        labelNumber: getOrderLabelNumber(customOrderId),
        invoiceNumber: getOrderInvoiceNumber(customOrderId),
        lastUpdatedAt: nowMs,
        deliveryHistory: [
          {
            status: 'Pending' as const,
            message: 'Order placed successfully.',
            timestamp: nowMs,
          },
        ],
        createdAt: serverTimestamp(),
      };

      await setDoc(doc(db, 'orders', customOrderId), orderPayload);

      try {
        const localKey = 'kaju_collection_local_orders_v1';
        const existingRaw = window.localStorage.getItem(localKey);
        const existing: Order[] = existingRaw ? JSON.parse(existingRaw) : [];
        const localOrder: Order = {
          id: customOrderId,
          ...orderPayload,
          createdAt: nowMs,
        };
        window.localStorage.setItem(
          localKey,
          JSON.stringify(
            [localOrder, ...(Array.isArray(existing) ? existing : [])].slice(
              0,
              50
            )
          )
        );
        window.dispatchEvent(new Event('kaju-orders-updated'));
      } catch {
        // Ignore localStorage quota issues
      }

      setPlacedOrder({
        orderId: customOrderId,
        customerName: cleanName,
        totalAmount: authoritativeTotal,
        totalSavings: mrpDiscountSavings + authoritativeDiscount,
        paymentMode,
        itemCount,
      });

      onClearBag();
      setAppliedCoupon(null);
      setCouponInput('');
      setCouponMessage(null);
      setPhoneNumber('');
      setWhatsappNumber('');
      setHouseStreet('');
      setCity('');
      setStateName('');
      setPinCode('');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.CREATE, 'orders');
      } catch (wrappedErr) {
        console.error(wrappedErr);
        setOrderError(
          'Unable to submit your order right now. Please check Firestore permissions or try again.'
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (placedOrder) {
    return (
      <section className="max-w-lg mx-auto px-4 py-12">
        <div className="bg-white border border-gray-200 rounded-2xl p-6 sm:p-8 text-center space-y-5 shadow-xs">
          <div className="w-14 h-14 rounded-full bg-emerald-50 text-[#038D63] flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#038D63]">
              {placedOrder.paymentMode === 'Pay Online via UPI'
                ? 'Order Submitted — Awaiting UPI Payment'
                : 'Order Confirmed'}
            </p>
            <h1 className="text-2xl font-extrabold text-gray-900 mt-1">
              Thank you, {placedOrder.customerName}
            </h1>
            <p className="text-sm text-gray-600 mt-1.5">
              {placedOrder.paymentMode === 'Pay Online via UPI' ? (
                <>
                  A verified UPI payment link / QR will be shared on your
                  WhatsApp number right away.{' '}
                  <span className="font-semibold text-gray-900">
                    After payment, your order will be confirmed.
                  </span>
                </>
              ) : (
                <>
                  Your order of{' '}
                  <span className="font-semibold text-gray-900 tabular-nums">
                    {placedOrder.itemCount}{' '}
                    {placedOrder.itemCount === 1 ? 'dress' : 'dresses'}
                  </span>{' '}
                  is being packed with Free Delivery.
                </>
              )}
            </p>
          </div>

          {placedOrder.totalSavings > 0 && (
            <div className="bg-[#e8f8f2] text-[#038D63] rounded-lg px-3 py-2 text-xs font-bold tabular-nums">
              You saved {formatINR(placedOrder.totalSavings)} on this order!
            </div>
          )}

          <div className="bg-[#F8F8FA] border border-gray-200 rounded-xl p-4 text-left text-xs space-y-2.5 tabular-nums">
            <div className="flex justify-between gap-2">
              <span className="text-gray-500">Order Reference</span>
              <span className="font-mono font-bold text-gray-900">
                {placedOrder.orderId}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-gray-500">Payment Mode</span>
              <span className="font-semibold text-gray-900">
                {placedOrder.paymentMode}
              </span>
            </div>
            <div className="flex justify-between gap-2 pt-2 border-t border-gray-200">
              <span className="font-bold text-gray-900">Total Payable</span>
              <span className="font-bold text-[#9f2089]">
                {formatINR(placedOrder.totalAmount)}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <button
              type="button"
              onClick={onViewOrders}
              className="w-full py-2.5 px-4 min-h-[44px] text-sm font-semibold text-[#9f2089] border border-[#9f2089] hover:bg-[#fdf2fa] rounded-md transition-colors cursor-pointer"
            >
              View My Orders
            </button>
            <button
              type="button"
              onClick={onBackToStore}
              className="w-full py-2.5 px-4 min-h-[44px] text-sm font-bold text-white bg-[#9f2089] hover:bg-[#821970] rounded-md transition-colors cursor-pointer"
            >
              Continue Shopping
            </button>
          </div>
        </div>
      </section>
    );
  }

  if (items.length === 0) {
    return (
      <section className="max-w-lg mx-auto px-4 py-14">
        <div className="bg-white border border-gray-200 rounded-2xl p-8 sm:p-10 text-center space-y-4">
          <ShoppingCart
            className="w-12 h-12 text-gray-300 mx-auto"
            aria-hidden="true"
          />
          <h1 className="text-xl font-bold text-gray-900">
            Your cart is empty
          </h1>
          <p className="text-sm text-gray-500">
            Choose your dress size and add items to your cart to proceed to
            checkout.
          </p>
          <button
            type="button"
            onClick={onBackToStore}
            className="px-6 py-2.5 min-h-[44px] text-sm font-bold text-white bg-[#9f2089] hover:bg-[#821970] rounded-md transition-colors cursor-pointer"
          >
            Browse Dresses
          </button>
        </div>
      </section>
    );
  }

  return (
    <section
      aria-label="Checkout"
      className="max-w-6xl mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6"
    >
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-200 pb-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBackToStore}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-semibold text-gray-700 bg-white border border-gray-300 hover:bg-gray-50 rounded-md cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to Shop</span>
          </button>
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-gray-900">
              Checkout ({totalItemCount}{' '}
              {totalItemCount === 1 ? 'item' : 'items'})
            </h1>
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs text-[#038D63] font-semibold">
          <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>100% Safe &amp; Verified Checkout</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Delivery Address & Payment Form */}
        <form
          id="checkout-page-form"
          onSubmit={handlePlaceOrder}
          className="lg:col-span-7 bg-white border border-gray-200 rounded-xl p-5 sm:p-6 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-bold text-gray-900">
              Delivery Address &amp; Payment
            </h2>
            <p className="text-[11px] text-gray-500">
              <span className="text-red-600 font-bold">*</span> Required fields
            </p>
          </div>

          {!user && (
            <div className="bg-[#fdf2fa] border border-[#f2c6ea] rounded-xl p-4 space-y-3">
              <div>
                <p className="text-sm font-bold text-[#9f2089]">
                  Sign In or Create an Account to Order
                </p>
                <p className="text-xs text-gray-700 mt-0.5">
                  You can add dresses to your cart anytime, and sign in or sign
                  up when you&apos;re ready to place your order.
                </p>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => onRequestAuth('login')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] text-xs font-bold text-white bg-[#9f2089] hover:bg-[#821970] rounded-md transition-colors cursor-pointer"
                >
                  <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Sign In</span>
                </button>
                <button
                  type="button"
                  onClick={() => onRequestAuth('signup')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] text-xs font-bold text-[#9f2089] bg-white border border-[#9f2089] hover:bg-[#fdf2fa] rounded-md transition-colors cursor-pointer"
                >
                  <UserPlus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Sign Up / Create Account</span>
                </button>
              </div>
            </div>
          )}

          <div>
            <label
              htmlFor="checkout-cust-name"
              className="block text-xs font-semibold text-gray-700 mb-1"
            >
              Full Name <span className="text-red-600">*</span>
            </label>
            <input
              id="checkout-cust-name"
              type="text"
              required
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Priya Verma"
              className="w-full px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:bg-white focus:border-[#9f2089]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label
                htmlFor="checkout-cust-phone"
                className="block text-xs font-semibold text-gray-700 mb-1"
              >
                Phone Number <span className="text-red-600">*</span>
              </label>
              <input
                id="checkout-cust-phone"
                type="tel"
                inputMode="numeric"
                required
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder="10-digit mobile number"
                className="w-full px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-300 rounded-md tabular-nums focus:outline-none focus:bg-white focus:border-[#9f2089]"
              />
            </div>

            <div>
              <label
                htmlFor="checkout-cust-whatsapp"
                className="block text-xs font-semibold text-gray-700 mb-1"
              >
                WhatsApp Mobile Number{' '}
                {paymentMode === 'Pay Online via UPI' ? (
                  <>
                    <span className="text-red-600">*</span>{' '}
                    <span className="text-[#9f2089]">(Required for UPI)</span>
                  </>
                ) : (
                  <span className="text-gray-400 font-normal">(Optional)</span>
                )}
              </label>
              <input
                id="checkout-cust-whatsapp"
                type="tel"
                inputMode="numeric"
                required={paymentMode === 'Pay Online via UPI'}
                value={whatsappNumber}
                onChange={(e) => setWhatsappNumber(e.target.value)}
                placeholder="10-digit WhatsApp number"
                className="w-full px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-300 rounded-md tabular-nums focus:outline-none focus:bg-white focus:border-[#9f2089]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="checkout-cust-house"
              className="block text-xs font-semibold text-gray-700 mb-1"
            >
              House No. / Building / Street <span className="text-red-600">*</span>
            </label>
            <input
              id="checkout-cust-house"
              type="text"
              required
              value={houseStreet}
              onChange={(e) => setHouseStreet(e.target.value)}
              placeholder="Flat 402, Lotus Residency, MG Road"
              className="w-full px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:bg-white focus:border-[#9f2089]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label
                htmlFor="checkout-cust-city"
                className="block text-xs font-semibold text-gray-700 mb-1"
              >
                City <span className="text-red-600">*</span>
              </label>
              <input
                id="checkout-cust-city"
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Jaipur"
                className="w-full px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:bg-white focus:border-[#9f2089]"
              />
            </div>
            <div>
              <label
                htmlFor="checkout-cust-state"
                className="block text-xs font-semibold text-gray-700 mb-1"
              >
                State <span className="text-red-600">*</span>
              </label>
              <input
                id="checkout-cust-state"
                type="text"
                required
                value={stateName}
                onChange={(e) => setStateName(e.target.value)}
                placeholder="Rajasthan"
                className="w-full px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:bg-white focus:border-[#9f2089]"
              />
            </div>
            <div>
              <label
                htmlFor="checkout-cust-pin"
                className="block text-xs font-semibold text-gray-700 mb-1"
              >
                PIN Code <span className="text-red-600">*</span>
              </label>
              <input
                id="checkout-cust-pin"
                type="text"
                inputMode="numeric"
                maxLength={6}
                required
                value={pinCode}
                onChange={(e) =>
                  setPinCode(e.target.value.replace(/\D/g, '').slice(0, 6))
                }
                placeholder="302001"
                className="w-full px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-300 rounded-md tabular-nums focus:outline-none focus:bg-white focus:border-[#9f2089]"
              />
            </div>
          </div>

          <div>
            <span className="block text-xs font-semibold text-gray-700 mb-1.5">
              Payment Method
            </span>
            <div className="grid grid-cols-2 gap-3">
              {(
                ['Cash on Delivery', 'Pay Online via UPI'] as PaymentMode[]
              ).map((mode) => {
                const active = paymentMode === mode;
                return (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setPaymentMode(mode)}
                    aria-pressed={active}
                    className={`px-3.5 py-3 min-h-[44px] text-xs sm:text-sm font-semibold rounded-md border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#fdf2fa] text-[#9f2089] border-[#9f2089]'
                        : 'bg-gray-50 text-gray-800 border-gray-300 hover:bg-gray-100'
                    }`}
                  >
                    {mode}
                  </button>
                );
              })}
            </div>
            {paymentMode === 'Pay Online via UPI' && (
              <p className="text-xs font-medium text-gray-700 bg-[#fdf2fa] border border-[#f2c6ea] rounded-md px-3 py-2 mt-2">
                A verified UPI payment link / QR will be shared on your WhatsApp
                number right after placing the order. After payment, your order
                will be confirmed.
              </p>
            )}
          </div>

          {orderError && (
            <p
              role="alert"
              className="text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-md px-3 py-2"
            >
              {orderError}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            onClick={(e) => {
              if (!user || !auth.currentUser) {
                e.preventDefault();
                setOrderError(
                  'Please sign in or create an account to place your order.'
                );
                onRequestAuth('login');
              }
            }}
            className="w-full py-3.5 px-4 min-h-[48px] text-sm sm:text-base font-bold text-white bg-[#9f2089] hover:bg-[#821970] disabled:opacity-60 rounded-md transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9f2089] focus-visible:ring-offset-2"
          >
            {submitting
              ? 'Placing Order...'
              : !user
                ? `Sign In / Sign Up to Order · ${formatINR(totalAmount)}`
                : `Place Order · ${formatINR(totalAmount)}`}
          </button>
        </form>

        {/* Right: Order Items, Coupon & Price Breakdown */}
        <div className="lg:col-span-5 space-y-4">
          {totalSavings > 0 && (
            <div className="bg-[#e8f8f2] border border-[#b7ebd8] text-[#038D63] rounded-xl px-4 py-2.5 flex items-center gap-2 text-xs sm:text-sm font-bold tabular-nums">
              <BadgePercent className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>You saved {formatINR(totalSavings)} on this order!</span>
            </div>
          )}

          {/* Items in Order */}
          <div className="bg-white border border-gray-200 rounded-xl p-4 space-y-3">
            <h2 className="text-sm font-bold text-gray-900">
              Order Summary ({totalItemCount})
            </h2>
            <div className="divide-y divide-gray-200">
              {items.map((item) => (
                <div key={item.key} className="py-3 first:pt-0 last:pb-0 flex gap-3">
                  <div className="w-16 h-20 rounded-lg overflow-hidden bg-[#F5F5F7] shrink-0">
                    <ResilientImage
                      src={item.product.imageUrl}
                      alt={item.product.title}
                      fallbackLabel={item.product.title}
                      className="w-full h-full object-cover object-top"
                    />
                  </div>
                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="text-xs sm:text-sm font-semibold text-gray-900 line-clamp-2">
                          {item.product.title}
                        </h3>
                        <p className="text-xs text-gray-500 mt-0.5">
                          Size:{' '}
                          <span className="font-semibold text-gray-800">
                            {item.size}
                          </span>{' '}
                          · Free Delivery
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.key)}
                        aria-label={`Remove ${item.product.title}`}
                        className="p-1 text-gray-400 hover:text-red-600 cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex items-center justify-between gap-2 mt-2">
                      <div className="inline-flex items-center border border-gray-300 rounded-md bg-white">
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.key, -1)}
                          aria-label="Decrease quantity"
                          className="w-7 h-7 flex items-center justify-center text-gray-800 hover:bg-gray-100 rounded-l-md cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-7 text-center text-xs font-bold tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.key, 1)}
                          aria-label="Increase quantity"
                          className="w-7 h-7 flex items-center justify-center text-gray-800 hover:bg-gray-100 rounded-r-md cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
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
          </div>

          {/* Coupon Input */}
          <div className="bg-white border border-gray-200 rounded-xl p-4 space-y-2.5">
            <label
              htmlFor="checkout-coupon-code"
              className="flex items-center gap-1.5 text-xs font-bold text-gray-900"
            >
              <Tag className="w-3.5 h-3.5 text-[#9f2089]" aria-hidden="true" />
              <span>Apply Category Coupon</span>
            </label>

            <form onSubmit={handleApplyCoupon} className="flex gap-2">
              <input
                id="checkout-coupon-code"
                type="text"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                placeholder="Enter coupon code"
                className="flex-1 min-w-0 px-3 py-2 text-sm uppercase bg-gray-50 border border-gray-300 rounded-md text-gray-900 placeholder:normal-case focus:outline-none focus:bg-white focus:border-[#9f2089]"
              />
              {appliedCoupon ? (
                <button
                  type="button"
                  onClick={handleRemoveCoupon}
                  className="px-3.5 py-2 text-xs font-semibold text-gray-800 border border-gray-300 hover:bg-gray-100 rounded-md whitespace-nowrap cursor-pointer"
                >
                  Remove
                </button>
              ) : (
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold text-white bg-[#9f2089] hover:bg-[#821970] rounded-md whitespace-nowrap cursor-pointer"
                >
                  Apply
                </button>
              )}
            </form>

            {couponMessage &&
              (paymentEligible || couponMessage.type === 'error') && (
                <p
                  className={`text-xs font-semibold ${
                    couponMessage.type === 'success'
                      ? 'text-[#038D63]'
                      : 'text-red-600'
                  }`}
                >
                  {couponMessage.text}
                </p>
              )}

            {appliedCoupon && !paymentEligible && (
              <p className="text-xs font-semibold text-red-600">
                Code {appliedCoupon.code} is valid for{' '}
                {appliedCoupon.applicablePaymentMode === 'online_only'
                  ? 'Online Payment (UPI)'
                  : 'Cash on Delivery'}{' '}
                orders only. Switch payment method to apply this discount.
              </p>
            )}

            {appliedCoupon && paymentEligible && eligibleSubtotal === 0 && (
              <p className="text-xs text-amber-700">
                None of the dresses in your cart match &ldquo;
                {appliedCoupon.applicableCategory}&rdquo;.
              </p>
            )}
          </div>

          {/* Price Breakdown */}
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
            {discountAmount > 0 && appliedCoupon && (
              <div className="flex justify-between text-[#038D63] font-medium">
                <span>
                  Coupon ({appliedCoupon.code} · {appliedCoupon.discountPercent}
                  %)
                </span>
                <span>-{formatINR(discountAmount)}</span>
              </div>
            )}
            <div className="flex justify-between items-center text-gray-700">
              <span className="inline-flex items-center gap-1.5">
                <Truck className="w-3.5 h-3.5 text-[#038D63]" />
                <span>Delivery</span>
              </span>
              <span className="text-[#038D63] font-bold">Free Delivery</span>
            </div>
            <div className="flex justify-between pt-2.5 border-t border-gray-200 text-base font-bold text-gray-900">
              <span>Order Total</span>
              <span>{formatINR(totalAmount)}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
