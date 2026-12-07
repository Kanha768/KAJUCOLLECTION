import { useEffect, useMemo, useState } from 'react';
import { User } from 'firebase/auth';
import {
  collection,
  limit,
  onSnapshot,
  query,
  where,
} from 'firebase/firestore';
import {
  CheckCircle2,
  Clock,
  Package,
  ShoppingCart,
  Truck,
} from 'lucide-react';
import { db, isAdminUser } from '../firebase';
import { Order, OrderStatus, PaymentMode } from '../types';
import { formatINR, formatOrderDisplayId } from '../utils/format';
import { ResilientImage } from './ResilientImage';

const LOCAL_ORDERS_KEY = 'kaju_collection_local_orders_v1';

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

  useEffect(() => {
    const refresh = () => setLocalRefreshTick((t) => t + 1);
    window.addEventListener('kaju-orders-updated', refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener('kaju-orders-updated', refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);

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
            status: (['Pending', 'Shipped', 'Delivered'].includes(data.status)
              ? data.status
              : 'Pending') as OrderStatus,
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
                  className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold rounded-full ${
                    order.status === 'Delivered'
                      ? 'bg-[#e8f8f2] text-[#038D63]'
                      : order.status === 'Shipped'
                        ? 'bg-gray-900 text-white'
                        : 'bg-[#fdf2fa] text-[#9f2089]'
                  }`}
                >
                  {order.status === 'Pending' && (
                    <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  {order.status === 'Shipped' && (
                    <Truck className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  {order.status === 'Delivered' && (
                    <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  <span>{order.status}</span>
                </span>
              </div>

              <div className="space-y-2">
                {order.items.map((item, idx) => (
                  <div
                    key={`${order.id}-${item.productId}-${item.size}-${idx}`}
                    className="flex items-center justify-between gap-3 text-xs sm:text-sm"
                  >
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
                ))}
              </div>

              {!compact && (
                <div className="text-xs text-gray-600 bg-gray-50 border border-gray-200 rounded-lg px-3 py-2">
                  <span className="font-semibold text-gray-800">
                    Delivered to {order.customerName}:
                  </span>{' '}
                  {order.houseStreet
                    ? `${order.houseStreet}, ${order.city || ''}, ${order.state || ''}`
                    : order.address}{' '}
                  · PIN {order.pinCode} · WhatsApp {order.whatsappNumber}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-gray-200 text-xs tabular-nums">
                <div className="text-gray-500">
                  {order.couponCode && order.discountAmount > 0 ? (
                    <span>
                      Coupon {order.couponCode} (-
                      {formatINR(order.discountAmount)}) · Free Delivery
                    </span>
                  ) : (
                    <span>{order.paymentMode} · Free Delivery</span>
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
