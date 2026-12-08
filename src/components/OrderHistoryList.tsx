import { useEffect, useMemo, useState } from 'react';
import { User } from 'firebase/auth';
import {
  collection,
  doc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import {
  Bell,
  CheckCircle2,
  Clock,
  Download,
  ExternalLink,
  Package,
  ShoppingCart,
  Star,
  Truck,
  XCircle,
} from 'lucide-react';
import { db, isAdminUser } from '../firebase';
import {
  DeliveryHistoryEntry,
  Order,
  OrderStatus,
  PaymentMode,
  ProductReview,
} from '../types';
import {
  formatINR,
  formatOrderDisplayId,
  getCustomerDeliveryMessage,
  getUserDisplayName,
  isSafeHttpUrl,
  sanitizePlainText,
} from '../utils/format';
import { downloadTaxInvoicePdf } from '../utils/pdfDocuments';
import { ResilientImage } from './ResilientImage';

const LOCAL_ORDERS_KEY = 'kaju_collection_local_orders_v1';
const LOCAL_REVIEWS_KEY = 'kaju_collection_reviews_v1';

interface RatingVisualMeta {
  label: string;
  textClass: string;
  badgeClass: string;
  starClass: string;
}

const RATING_META: Record<number, RatingVisualMeta> = {
  1: {
    label: 'Poor',
    textClass: 'text-red-700',
    badgeClass: 'bg-red-700 text-white',
    starClass: 'text-red-700 fill-red-700',
  },
  2: {
    label: 'Fair',
    textClass: 'text-red-400',
    badgeClass: 'bg-red-400 text-white',
    starClass: 'text-red-400 fill-red-400',
  },
  3: {
    label: 'Good',
    textClass: 'text-green-500',
    badgeClass: 'bg-green-500 text-white',
    starClass: 'text-green-500 fill-green-500',
  },
  4: {
    label: 'Very Good',
    textClass: 'text-green-700',
    badgeClass: 'bg-green-700 text-white',
    starClass: 'text-green-700 fill-green-700',
  },
  5: {
    label: 'Excellent',
    textClass: 'text-green-800',
    badgeClass: 'bg-green-800 text-white',
    starClass: 'text-green-800 fill-green-800',
  },
};

interface OrderHistoryListProps {
  user: User | null;
  compact?: boolean;
  onRequestLogin?: () => void;
  onStartShopping?: () => void;
}

function getTimestampMillis(ts: unknown): number {
  if (!ts) return 0;
  if (typeof ts === 'number') return ts;
  if (typeof ts === 'object') {
    const maybeTs = ts as { toMillis?: () => number; seconds?: number };
    if (typeof maybeTs.toMillis === 'function') return maybeTs.toMillis();
    if (typeof maybeTs.seconds === 'number') return maybeTs.seconds * 1000;
  }
  return 0;
}

function formatOrderDate(ts: unknown): string {
  const millis = getTimestampMillis(ts);
  if (!millis) return 'Just now';
  return new Date(millis).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function isPermissionDeniedError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const code = (err as { code?: unknown }).code;
  const message = (err as { message?: unknown }).message;
  return (
    code === 'permission-denied' ||
    (typeof message === 'string' &&
      (message.includes('Missing or insufficient permissions') ||
        message.includes('permission-denied')))
  );
}

export function OrderHistoryList({
  user,
  compact = false,
  onRequestLogin,
  onStartShopping,
}: OrderHistoryListProps) {
  const [cloudOrders, setCloudOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState<boolean>(Boolean(user));
  const [permissionNotice, setPermissionNotice] = useState<string | null>(null);
  const [localRefreshTick, setLocalRefreshTick] = useState(0);
  const [cloudReviews, setCloudReviews] = useState<ProductReview[]>([]);
  const [editingRatingKey, setEditingRatingKey] = useState<string | null>(null);
  const [draftRating, setDraftRating] = useState<number>(0);
  const [draftComment, setDraftComment] = useState<string>('');
  const [savingRatingKey, setSavingRatingKey] = useState<string | null>(null);
  const [ratingFeedback, setRatingFeedback] = useState<{
    key: string;
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const [notifPermission, setNotifPermission] = useState<string>(() =>
    typeof window !== 'undefined' && 'Notification' in window
      ? Notification.permission
      : 'unsupported'
  );

  useEffect(() => {
    const refresh = () => setLocalRefreshTick((t) => t + 1);
    window.addEventListener('kaju-orders-updated', refresh);
    window.addEventListener('kaju-reviews-updated', refresh);
    window.addEventListener('storage', refresh);
    const interval = window.setInterval(refresh, 30000);
    return () => {
      window.removeEventListener('kaju-orders-updated', refresh);
      window.removeEventListener('kaju-reviews-updated', refresh);
      window.removeEventListener('storage', refresh);
      window.clearInterval(interval);
    };
  }, []);

  const handleEnableBrowserNotifications = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    try {
      const result = await Notification.requestPermission();
      setNotifPermission(result);
    } catch {
      // Ignore permission prompt errors
    }
  };

  const localOrders = useMemo<Order[]>(() => {
    try {
      const raw = window.localStorage.getItem(LOCAL_ORDERS_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }, [user?.uid, cloudOrders.length, localRefreshTick]);

  useEffect(() => {
    if (!user?.uid) {
      setCloudOrders([]);
      setLoading(false);
      setPermissionNotice(null);
      return;
    }

    setLoading(true);
    setPermissionNotice(null);

    const q = query(
      collection(db, 'orders'),
      where('userId', '==', user.uid),
      limit(100)
    );

    const unsubscribe = onSnapshot(
      q,
      (snap) => {
        const list: Order[] = snap.docs.map((docSnap) => {
          const data = docSnap.data();
          const paymentMode: PaymentMode =
            data.paymentMode === 'Pay Online via UPI'
              ? 'Pay Online via UPI'
              : data.paymentMode === 'UPI'
                ? 'UPI'
                : 'Cash on Delivery';

          return {
            id: docSnap.id,
            userId: data.userId ? String(data.userId) : null,
            userEmail: data.userEmail ? String(data.userEmail) : null,
            customerName: String(data.customerName || ''),
            phoneNumber: data.phoneNumber
              ? String(data.phoneNumber)
              : undefined,
            whatsappNumber: String(data.whatsappNumber || ''),
            address: String(data.address || ''),
            houseStreet: data.houseStreet
              ? String(data.houseStreet)
              : undefined,
            city: data.city ? String(data.city) : undefined,
            state: data.state ? String(data.state) : undefined,
            pinCode: String(data.pinCode || ''),
            paymentMode,
            items: Array.isArray(data.items) ? data.items : [],
            subtotal: Number(data.subtotal) || 0,
            discountAmount: Number(data.discountAmount) || 0,
            couponCode: data.couponCode ? String(data.couponCode) : null,
            totalAmount: Number(data.totalAmount) || 0,
            status: ([
              'Pending',
              'Accepted',
              'Rejected',
              'Shipped',
              'Delivered',
            ].includes(data.status)
              ? data.status
              : 'Pending') as OrderStatus,
            trackingUrl: isSafeHttpUrl(data.trackingUrl)
              ? String(data.trackingUrl).trim()
              : undefined,
            labelNumber: data.labelNumber
              ? String(data.labelNumber)
              : undefined,
            invoiceNumber: data.invoiceNumber
              ? String(data.invoiceNumber)
              : undefined,
            lastUpdatedAt:
              typeof data.lastUpdatedAt === 'number'
                ? data.lastUpdatedAt
                : undefined,
            deliveryHistory: Array.isArray(data.deliveryHistory)
              ? (data.deliveryHistory as DeliveryHistoryEntry[])
              : undefined,
            acceptedAt: data.acceptedAt,
            shippedAt: data.shippedAt,
            createdAt: data.createdAt,
          };
        });
        setCloudOrders(list);
        setPermissionNotice(null);
        setLoading(false);
      },
      (err) => {
        setCloudOrders([]);
        if (isPermissionDeniedError(err)) {
          console.warn(
            'Order history cloud sync unavailable due to Firestore permissions; falling back to local device orders.'
          );
          setPermissionNotice(
            isAdminUser(user)
              ? 'Cloud order sync is restricted by Firestore rules. Showing orders placed on this device.'
              : 'Showing orders placed on this device.'
          );
        } else {
          console.warn('Unable to load cloud order history:', err);
          setPermissionNotice(
            'Unable to reach cloud order history right now. Showing orders placed on this device.'
          );
        }
        setLoading(false);
      }
    );

    return unsubscribe;
  }, [user]);

  useEffect(() => {
    if (!user?.uid) {
      setCloudReviews([]);
      return;
    }

    const q = query(
      collection(db, 'reviews'),
      where('userId', '==', user.uid),
      limit(100)
    );

    const unsubscribe = onSnapshot(
      q,
      (snap) => {
        setCloudReviews(
          snap.docs.map((docSnap) => {
            const data = docSnap.data();
            return {
              id: docSnap.id,
              orderId: String(data.orderId || ''),
              productId: String(data.productId || ''),
              productTitle: String(data.productTitle || ''),
              userId: String(data.userId || ''),
              customerName: String(data.customerName || 'Customer'),
              rating: Math.min(5, Math.max(1, Number(data.rating) || 5)),
              comment: data.comment ? String(data.comment) : undefined,
              createdAt: data.createdAt,
            };
          })
        );
      },
      () => {
        // Fallback smoothly to local reviews if cloud collection is restricted
        setCloudReviews([]);
      }
    );

    return unsubscribe;
  }, [user?.uid]);

  const localReviews = useMemo<ProductReview[]>(() => {
    try {
      const raw = window.localStorage.getItem(LOCAL_REVIEWS_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }, [localRefreshTick, user?.uid]);

  const reviewsByItemKey = useMemo(() => {
    const map = new Map<string, ProductReview & { inCloud?: boolean }>();
    for (const r of localReviews) {
      if (!user?.uid || r.userId === user.uid) {
        map.set(`${r.orderId}__${r.productId}`, r);
      }
    }
    for (const r of cloudReviews) {
      map.set(`${r.orderId}__${r.productId}`, { ...r, inCloud: true });
    }
    return map;
  }, [cloudReviews, localReviews, user?.uid]);

  const handleOpenRatingEditor = (
    itemKey: string,
    initialStars?: number
  ) => {
    if (reviewsByItemKey.has(itemKey)) {
      return;
    }
    setEditingRatingKey(itemKey);
    setDraftRating(
      initialStars && initialStars >= 1 && initialStars <= 5
        ? Math.round(initialStars)
        : 0
    );
    setDraftComment('');
    setRatingFeedback(null);
  };

  const handleSubmitRating = async (
    order: Order,
    productId: string,
    productTitle: string
  ) => {
    if (!user?.uid) return;
    const itemKey = `${order.id}__${productId}`;
    if (reviewsByItemKey.has(itemKey)) {
      setEditingRatingKey(null);
      setRatingFeedback({
        key: itemKey,
        type: 'error',
        text: 'Rating already submitted. Ratings cannot be edited once submitted.',
      });
      return;
    }
    if (draftRating < 1 || draftRating > 5) {
      setRatingFeedback({
        key: itemKey,
        type: 'error',
        text: 'Please tap a star (1 to 5) before submitting your rating.',
      });
      return;
    }

    const safeStars = Math.min(5, Math.max(1, Math.round(draftRating)));
    const safeComment = sanitizePlainText(draftComment, 600);
    const customerName = sanitizePlainText(
      order.customerName || getUserDisplayName(user),
      120
    );
    const safeTitle = sanitizePlainText(productTitle, 160) || 'Dress';
    const reviewId = `${order.id}__${productId}`
      .replace(/[^a-zA-Z0-9_-]/g, '_')
      .slice(0, 128);

    setSavingRatingKey(itemKey);
    setRatingFeedback(null);

    try {
      await setDoc(doc(db, 'reviews', reviewId), {
        orderId: order.id,
        productId,
        productTitle: safeTitle,
        userId: user.uid,
        customerName,
        rating: safeStars,
        comment: safeComment,
        createdAt: serverTimestamp(),
      });
    } catch (err) {
      console.warn('Cloud rating sync deferred to local storage:', err);
    }

    try {
      const nextReview: ProductReview = {
        id: reviewId,
        orderId: order.id,
        productId,
        productTitle: safeTitle,
        userId: user.uid,
        customerName,
        rating: safeStars,
        comment: safeComment || undefined,
        createdAt: Date.now(),
      };
      const filtered = localReviews.filter(
        (r) => !(r.orderId === order.id && r.productId === productId)
      );
      window.localStorage.setItem(
        LOCAL_REVIEWS_KEY,
        JSON.stringify([nextReview, ...filtered].slice(0, 100))
      );
      window.dispatchEvent(new Event('kaju-reviews-updated'));
      setLocalRefreshTick((t) => t + 1);
      setEditingRatingKey(null);
      setRatingFeedback({
        key: itemKey,
        type: 'success',
        text: `Thank you! Your ${safeStars}★ (${RATING_META[safeStars]?.label || 'Rated'}) rating has been submitted.`,
      });
    } catch {
      setRatingFeedback({
        key: itemKey,
        type: 'error',
        text: 'Could not save rating right now. Please try again.',
      });
    } finally {
      setSavingRatingKey(null);
    }
  };

  const mergedOrders = useMemo(() => {
    if (!user) return [];

    const byId = new Map<string, Order>();

    // Prefer live Firestore records for real-time status
    for (const order of cloudOrders) {
      byId.set(order.id, order);
    }

    // Include local device orders placed by this specific signed-in user
    for (const local of localOrders) {
      if (!byId.has(local.id)) {
        const matchesUid = Boolean(local.userId && local.userId === user.uid);
        const matchesEmail = Boolean(
          user.email &&
            local.userEmail &&
            local.userEmail.toLowerCase() === user.email.toLowerCase()
        );
        if (matchesUid || matchesEmail) {
          byId.set(local.id, local);
        }
      }
    }

    return Array.from(byId.values()).sort(
      (a, b) => getTimestampMillis(b.createdAt) - getTimestampMillis(a.createdAt)
    );
  }, [cloudOrders, localOrders, user]);

  const lifetimeStats = useMemo(() => {
    const totalOrders = mergedOrders.length;
    const totalSpend = mergedOrders.reduce((s, o) => s + o.totalAmount, 0);
    const deliveredCount = mergedOrders.filter(
      (o) => o.status === 'Delivered'
    ).length;
    return { totalOrders, totalSpend, deliveredCount };
  }, [mergedOrders]);

  if (loading) {
    return (
      <div className="py-10 text-center text-sm text-gray-500">
        Loading your lifetime order history...
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {!user && (
        <div className="bg-[#fdf2fa] border border-[#f2c6ea] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-xs sm:text-sm font-bold text-[#9f2089]">
              Sign in for Lifetime Cloud Order History
            </p>
            <p className="text-xs text-gray-600 mt-0.5">
              Sign in with your email to view every order placed across all your
              devices with live delivery updates.
            </p>
          </div>
          {onRequestLogin && (
            <button
              type="button"
              onClick={onRequestLogin}
              className="px-4 py-2 text-xs font-bold text-white bg-[#9f2089] hover:bg-[#821970] rounded-md whitespace-nowrap shrink-0 cursor-pointer"
            >
              Sign In Now
            </button>
          )}
        </div>
      )}

      {user && notifPermission === 'default' && (
        <div className="bg-white border border-gray-200 rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-gray-700">
            <Bell className="w-4 h-4 text-[#9f2089] shrink-0" aria-hidden="true" />
            <span>
              Enable browser alerts to get instant delivery notifications when
              your order status updates.
            </span>
          </div>
          <button
            type="button"
            onClick={handleEnableBrowserNotifications}
            className="px-3 py-1.5 text-xs font-bold text-[#9f2089] border border-[#9f2089] hover:bg-[#fdf2fa] rounded-md cursor-pointer shrink-0"
          >
            Enable Alerts
          </button>
        </div>
      )}

      {permissionNotice && (
        <p className="text-xs font-medium text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3.5 py-2.5">
          {permissionNotice}
        </p>
      )}

      {mergedOrders.length > 0 && (
        <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
          <div className="bg-white border border-gray-200 rounded-xl p-3 text-center">
            <p className="text-[11px] font-medium text-gray-500">
              Lifetime Orders
            </p>
            <p className="text-base sm:text-xl font-extrabold text-gray-900 tabular-nums mt-0.5">
              {lifetimeStats.totalOrders}
            </p>
          </div>
          <div className="bg-white border border-gray-200 rounded-xl p-3 text-center">
            <p className="text-[11px] font-medium text-gray-500">
              Total Spent
            </p>
            <p className="text-base sm:text-xl font-extrabold text-[#9f2089] tabular-nums mt-0.5">
              {formatINR(lifetimeStats.totalSpend)}
            </p>
          </div>
          <div className="bg-white border border-gray-200 rounded-xl p-3 text-center">
            <p className="text-[11px] font-medium text-gray-500">Delivered</p>
            <p className="text-base sm:text-xl font-extrabold text-[#038D63] tabular-nums mt-0.5">
              {lifetimeStats.deliveredCount}
            </p>
          </div>
        </div>
      )}

      {mergedOrders.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-xl p-8 text-center space-y-3">
          <Package
            className="w-10 h-10 text-gray-300 mx-auto"
            aria-hidden="true"
          />
          <h3 className="text-base sm:text-lg font-bold text-gray-900">
            {user ? 'No orders placed yet' : 'No orders to show'}
          </h3>
          <p className="text-xs sm:text-sm text-gray-500 max-w-sm mx-auto">
            {user
              ? 'Orders you place while signed in are saved here for your lifetime.'
              : 'Sign in to your account to view your orders or start shopping.'}
          </p>
          {onStartShopping && (
            <button
              type="button"
              onClick={onStartShopping}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-bold text-white bg-[#9f2089] hover:bg-[#821970] rounded-md cursor-pointer"
            >
              <ShoppingCart className="w-4 h-4" />
              <span>Browse Dresses</span>
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {mergedOrders.map((order) => (
            <article
              key={order.id}
              className="bg-white border border-gray-200 rounded-xl p-4 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-gray-200">
                <div>
                  <div className="flex flex-wrap items-center gap-1.5 text-xs text-gray-500">
                    <span className="font-mono font-bold text-gray-900">
                      #{formatOrderDisplayId(order.id)}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{formatOrderDate(order.createdAt)}</span>
                  </div>
                  {!compact && (
                    <p className="text-xs text-gray-500 mt-0.5">
                      {order.paymentMode} · PIN {order.pinCode}
                    </p>
                  )}
                </div>

                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold rounded-full border ${
                    order.status === 'Delivered' || order.status === 'Accepted'
                      ? 'bg-emerald-50 border-emerald-200 text-[#038D63]'
                      : order.status === 'Rejected'
                        ? 'bg-red-50 border-red-200 text-red-700'
                        : order.status === 'Shipped'
                          ? 'bg-gray-900 border-gray-900 text-white'
                          : 'bg-[#fdf2fa] border-[#f2c6ea] text-[#9f2089]'
                  }`}
                >
                  {order.status === 'Pending' && (
                    <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  {(order.status === 'Accepted' ||
                    order.status === 'Delivered') && (
                    <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  {order.status === 'Rejected' && (
                    <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  {order.status === 'Shipped' && (
                    <Truck className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  <span>{order.status}</span>
                </span>
              </div>

              {order.status === 'Accepted' && (
                <div className="bg-emerald-50 border border-emerald-200 text-[#038D63] rounded-lg px-3 py-2 text-xs font-semibold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>
                    Accepted — Your order has been accepted and is being packed
                    for dispatch.
                  </span>
                </div>
              )}

              {order.status === 'Delivered' && (
                <div className="bg-emerald-50 border border-emerald-200 text-[#038D63] rounded-lg px-3 py-2 text-xs font-semibold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>
                    Delivered — Your order is complete! Tap the stars below to
                    rate your dress.
                  </span>
                </div>
              )}

              {order.status === 'Rejected' && (
                <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg px-3 py-2 text-xs font-semibold flex items-center gap-2">
                  <XCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>
                    Rejected — This order could not be fulfilled and was
                    cancelled by the store.
                  </span>
                </div>
              )}

              {isSafeHttpUrl(order.trackingUrl) && (
                <div className="bg-[#fdf2fa] border border-[#f2c6ea] rounded-lg px-3 py-2.5 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-semibold text-gray-800">
                    <Truck className="w-4 h-4 text-[#9f2089] shrink-0" aria-hidden="true" />
                    <span>Courier Tracking Link Available</span>
                  </div>
                  <a
                    href={order.trackingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-white bg-[#9f2089] hover:bg-[#821970] rounded-md transition-colors"
                  >
                    <span>Track Courier</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </div>
              )}

              <div className="space-y-2.5">
                {order.items.map((item, idx) => {
                  const ratingKey = `${order.id}__${item.productId}`;
                  const existingReview = reviewsByItemKey.get(ratingKey);
                  const isEditingThis = editingRatingKey === ratingKey;
                  const isSavingThis = savingRatingKey === ratingKey;
                  const showDeliveredRating = order.status === 'Delivered';

                  return (
                    <div
                      key={`${order.id}-${item.productId}-${item.size}-${idx}`}
                      className="space-y-2"
                    >
                      <div className="flex items-center justify-between gap-3 text-xs sm:text-sm">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-10 h-12 rounded-md overflow-hidden bg-gray-100 shrink-0">
                            <ResilientImage
                              src={item.imageUrl}
                              alt={item.title}
                              className="w-full h-full object-cover object-top"
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold text-gray-900 truncate">
                              {item.title}
                            </p>
                            <p className="text-[11px] text-gray-500 tabular-nums">
                              Size {item.size} × {item.quantity} ·{' '}
                              {formatINR(item.unitPrice)}
                            </p>
                          </div>
                        </div>
                        <span className="font-bold text-gray-900 tabular-nums shrink-0">
                          {formatINR(item.unitPrice * item.quantity)}
                        </span>
                      </div>

                      {showDeliveredRating && (
                        <div
                          className={`rounded-lg px-3 py-2.5 space-y-2 border ${
                            existingReview
                              ? 'bg-[#F8F8FA] border-gray-200'
                              : 'bg-[#fdf2fa]/70 border-[#f2c6ea]'
                          }`}
                        >
                          {!isEditingThis || existingReview ? (
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              {existingReview ? (
                                (() => {
                                  const meta =
                                    RATING_META[existingReview.rating] ||
                                    RATING_META[5];
                                  return (
                                    <div className="space-y-1 min-w-0 flex-1">
                                      <div className="flex flex-wrap items-center justify-between gap-2">
                                        <div className="flex flex-wrap items-center gap-2">
                                          <span
                                            className={`inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[11px] font-bold tabular-nums ${meta.badgeClass}`}
                                          >
                                            <span>{existingReview.rating}.0</span>
                                            <Star
                                              className="w-3 h-3 fill-white text-white"
                                              aria-hidden="true"
                                            />
                                          </span>
                                          <div
                                            className="inline-flex items-center gap-0.5"
                                            aria-label={`Rated ${existingReview.rating} out of 5 stars`}
                                          >
                                            {[1, 2, 3, 4, 5].map((star) => {
                                              const filled =
                                                star <= existingReview.rating;
                                              return (
                                                <Star
                                                  key={star}
                                                  className={`w-4 h-4 ${
                                                    filled
                                                      ? meta.starClass
                                                      : 'text-gray-300 fill-none'
                                                  }`}
                                                  aria-hidden="true"
                                                />
                                              );
                                            })}
                                          </div>
                                          <span
                                            className={`text-xs font-bold ${meta.textClass}`}
                                          >
                                            {meta.label}
                                          </span>
                                        </div>
                                        <span className="text-[11px] font-semibold text-gray-500">
                                          Rating Submitted
                                        </span>
                                      </div>
                                      {existingReview.comment && (
                                        <p className="text-[11px] text-gray-600 line-clamp-2">
                                          “{existingReview.comment}”
                                        </p>
                                      )}
                                    </div>
                                  );
                                })()
                              ) : (
                                <>
                                  <div className="flex flex-wrap items-center gap-2">
                                    <span className="text-xs font-bold text-gray-900">
                                      Rate this product:
                                    </span>
                                    <div
                                      className="inline-flex items-center gap-0.5"
                                      role="group"
                                      aria-label={`Rate ${item.title}`}
                                    >
                                      {[1, 2, 3, 4, 5].map((star) => (
                                        <button
                                          key={star}
                                          type="button"
                                          onClick={() =>
                                            handleOpenRatingEditor(
                                              ratingKey,
                                              star
                                            )
                                          }
                                          aria-label={`Give ${star} star${star > 1 ? 's' : ''} to ${item.title}`}
                                          className="p-1 text-gray-400 hover:text-amber-500 hover:scale-110 transition-all cursor-pointer"
                                        >
                                          <Star className="w-4 h-4 fill-none" />
                                        </button>
                                      ))}
                                    </div>
                                  </div>

                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleOpenRatingEditor(ratingKey)
                                    }
                                    className="px-3 py-1.5 text-[11px] font-bold text-white bg-[#9f2089] hover:bg-[#821970] rounded-md transition-colors cursor-pointer shrink-0"
                                  >
                                    Give Rating
                                  </button>
                                </>
                              )}
                            </div>
                          ) : (
                            <div className="space-y-2.5">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="text-xs font-bold text-gray-800">
                                  Rate {item.title}
                                </span>
                                {draftRating > 0 && RATING_META[draftRating] ? (
                                  <span
                                    className={`text-xs font-bold ${RATING_META[draftRating].textClass}`}
                                  >
                                    {draftRating} ★ ·{' '}
                                    {RATING_META[draftRating].label}
                                  </span>
                                ) : (
                                  <span className="text-[11px] font-medium text-gray-500">
                                    Tap a star to rate
                                  </span>
                                )}
                              </div>

                              <div
                                className="flex items-center gap-1"
                                role="radiogroup"
                                aria-label={`Select star rating for ${item.title}`}
                              >
                                {[1, 2, 3, 4, 5].map((star) => {
                                  const active =
                                    draftRating > 0 && star <= draftRating;
                                  const activeMeta =
                                    draftRating > 0
                                      ? RATING_META[draftRating]
                                      : null;
                                  return (
                                    <button
                                      key={star}
                                      type="button"
                                      onClick={() => {
                                        setDraftRating(star);
                                        if (ratingFeedback?.key === ratingKey) {
                                          setRatingFeedback(null);
                                        }
                                      }}
                                      aria-label={`${star} star${star > 1 ? 's' : ''}`}
                                      aria-pressed={draftRating === star}
                                      className="p-1.5 rounded-md transition-colors cursor-pointer hover:bg-gray-100"
                                    >
                                      <Star
                                        className={`w-5 h-5 ${
                                          active && activeMeta
                                            ? activeMeta.starClass
                                            : 'text-gray-400 fill-none'
                                        }`}
                                      />
                                    </button>
                                  );
                                })}
                              </div>

                              <textarea
                                rows={2}
                                maxLength={600}
                                value={draftComment}
                                onChange={(e) =>
                                  setDraftComment(e.target.value)
                                }
                                placeholder="Share how the fabric, fit, or look felt (optional)..."
                                className="w-full px-3 py-2 text-xs bg-white border border-gray-300 rounded-md focus:outline-none focus:border-[#9f2089]"
                              />

                              <div className="flex flex-wrap items-center gap-2">
                                <button
                                  type="button"
                                  disabled={isSavingThis}
                                  onClick={() =>
                                    handleSubmitRating(
                                      order,
                                      item.productId,
                                      item.title
                                    )
                                  }
                                  className="px-3.5 py-1.5 text-xs font-bold text-white bg-[#9f2089] hover:bg-[#821970] disabled:opacity-60 rounded-md cursor-pointer"
                                >
                                  {isSavingThis ? 'Saving...' : 'Submit Rating'}
                                </button>
                                <button
                                  type="button"
                                  disabled={isSavingThis}
                                  onClick={() => setEditingRatingKey(null)}
                                  className="px-3 py-1.5 text-xs font-semibold text-gray-700 bg-white border border-gray-300 hover:bg-gray-50 rounded-md cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </div>
                            </div>
                          )}

                          {ratingFeedback?.key === ratingKey && (
                            <p
                              className={`text-[11px] font-semibold ${
                                ratingFeedback.type === 'success'
                                  ? 'text-[#038D63]'
                                  : 'text-red-600'
                              }`}
                            >
                              {ratingFeedback.text}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {!compact && (
                <div className="text-xs text-gray-600 bg-gray-50 border border-gray-200 rounded-lg px-3 py-2">
                  <span className="font-semibold text-gray-800">
                    Delivered to {order.customerName}:
                  </span>{' '}
                  {order.houseStreet
                    ? `${order.houseStreet}, ${order.city || ''}, ${order.state || ''}`
                    : order.address}{' '}
                  · PIN {order.pinCode} · Phone{' '}
                  {order.phoneNumber || order.whatsappNumber}
                  {order.whatsappNumber &&
                  order.phoneNumber &&
                  order.whatsappNumber !== order.phoneNumber
                    ? ` · WhatsApp ${order.whatsappNumber}`
                    : ''}
                </div>
              )}

              {!compact &&
                Array.isArray(order.deliveryHistory) &&
                order.deliveryHistory.length > 0 && (
                  <div className="bg-[#F8F8FA] border border-gray-200 rounded-lg p-3 space-y-2">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-gray-500">
                      Delivery History Updates
                    </p>
                    <div className="space-y-1.5">
                      {[...order.deliveryHistory]
                        .sort((a, b) => b.timestamp - a.timestamp)
                        .map((entry, idx) => (
                          <div
                            key={`${order.id}-hist-${idx}`}
                            className="flex flex-wrap items-center justify-between gap-2 text-xs"
                          >
                            <span className="text-gray-700">
                              <span className="font-semibold text-gray-900">
                                {entry.status}:
                              </span>{' '}
                              {getCustomerDeliveryMessage(entry)}
                            </span>
                            <span className="text-[11px] text-gray-400 tabular-nums">
                              {formatOrderDate(entry.timestamp)}
                            </span>
                          </div>
                        ))}
                    </div>
                  </div>
                )}

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-gray-200 text-xs tabular-nums">
                <div className="flex flex-wrap items-center gap-2 text-gray-500">
                  {order.couponCode && order.discountAmount > 0 ? (
                    <span>
                      Coupon {order.couponCode} (-
                      {formatINR(order.discountAmount)}) · Free Delivery
                    </span>
                  ) : (
                    <span>{order.paymentMode} · Free Delivery</span>
                  )}
                  {(order.status === 'Accepted' ||
                    order.status === 'Shipped' ||
                    order.status === 'Delivered') && (
                    <button
                      type="button"
                      onClick={() => downloadTaxInvoicePdf(order)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-[#9f2089] bg-[#fdf2fa] border border-[#f2c6ea] hover:bg-[#fae4f5] rounded-md cursor-pointer"
                    >
                      <Download className="w-3 h-3" aria-hidden="true" />
                      <span>Download Invoice</span>
                    </button>
                  )}
                </div>
                <span className="text-sm font-extrabold text-[#9f2089]">
                  Total: {formatINR(order.totalAmount)}
                </span>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
