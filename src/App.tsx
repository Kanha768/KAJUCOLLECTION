import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  getRedirectResult,
  onAuthStateChanged,
  signOut,
  updateProfile,
  User,
} from 'firebase/auth';
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
  useMatch,
  useNavigate,
} from 'react-router-dom';
import {
  collection,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  where,
} from 'firebase/firestore';
import {
  AlertCircle,
  Bell,
  BellRing,
  CheckCircle2,
  ExternalLink,
  Mail,
  Share2,
  Truck,
  X,
  XCircle,
} from 'lucide-react';
import { BannerSection } from './components/BannerSection';
import { CategoryFilterBar } from './components/CategoryFilterBar';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AppView, Header } from './components/Header';
import type { PolicyKey } from './components/PolicyModal';
import { ProductCard } from './components/ProductCard';
import { ShoppingBagDrawer } from './components/ShoppingBagDrawer';
import { SizeSelectModal } from './components/SizeSelectModal';
import { SortBar } from './components/SortBar';
import { SplashScreen } from './components/SplashScreen';
import { TrustStrip } from './components/TrustStrip';
import { WishlistDrawer } from './components/WishlistDrawer';

const AdminPanel = lazy(() =>
  import('./components/AdminPanel').then((m) => ({ default: m.AdminPanel }))
);
const AuthModal = lazy(() =>
  import('./components/AuthModal').then((m) => ({ default: m.AuthModal }))
);
const CheckoutPage = lazy(() =>
  import('./components/CheckoutPage').then((m) => ({ default: m.CheckoutPage }))
);
const OrderHistoryList = lazy(() =>
  import('./components/OrderHistoryList').then((m) => ({
    default: m.OrderHistoryList,
  }))
);
const PolicyModal = lazy(() =>
  import('./components/PolicyModal').then((m) => ({ default: m.PolicyModal }))
);
const ProductDetailPage = lazy(() =>
  import('./components/ProductDetailPage').then((m) => ({
    default: m.ProductDetailPage,
  }))
);
const ProductQuickViewModal = lazy(() =>
  import('./components/ProductQuickViewModal').then((m) => ({
    default: m.ProductQuickViewModal,
  }))
);
const ShareSheetModal = lazy(() =>
  import('./components/ShareSheetModal').then((m) => ({
    default: m.ShareSheetModal,
  }))
);
import {
  auth,
  buildFirestoreErrorInfo,
  db,
  isAdminEmail,
  isAdminUser,
  OperationType,
  testConnection,
} from './firebase';
import {
  Banner,
  CartItem,
  Category,
  Coupon,
  CouponPaymentScope,
  DeliveryHistoryEntry,
  DRESS_SIZES,
  DressSize,
  Order,
  OrderStatus,
  PaymentMode,
  Product,
  ProductReview,
  SortOption,
} from './types';
import {
  formatINR,
  formatOrderDisplayId,
  getCustomerDeliveryMessage,
  isProductOutOfStock,
  isSafeHttpUrl,
  isSizeOutOfStock,
} from './utils/format';
import {
  triggerAdminNewOrderAlert,
  unlockAdminAudio,
} from './utils/adminAlerts';
import { initAnalyticsAndVerification } from './utils/analytics';
import { updateDynamicSeo } from './utils/seo';
import { buildStoreSharePayload, SharePayload } from './utils/share';

const BAG_STORAGE_KEY = 'kaju_collection_bag_v1';
const WISHLIST_STORAGE_KEY = 'kaju_collection_wishlist_v1';
const LOCAL_ORDERS_KEY = 'kaju_collection_local_orders_v1';
const STRICT_LOGOUT_KEY = 'kaju_strict_logged_out_v1';

interface WebsiteOrderNotification {
  id: string;
  orderId: string;
  status: OrderStatus;
  message: string;
  trackingUrl?: string;
  timestamp: number;
}

interface AdminNewOrderAlert {
  id: string;
  orderId: string;
  customerName: string;
  totalAmount: number;
  itemCount: number;
  paymentMode: string;
  timestamp: number;
}

interface SeenOrderSnapshot {
  status: OrderStatus;
  lastUpdatedAt: number;
  trackingUrl?: string;
  historyCount: number;
}

function isValidProductDocId(id: string): boolean {
  return /^[a-zA-Z0-9_-]{1,128}$/.test(id);
}

function mapFirestoreProduct(id: string, data: Record<string, unknown>): Product {
  let parsedSizeQuantities: Partial<Record<DressSize, number>> | undefined;
  if (
    data.sizeQuantities &&
    typeof data.sizeQuantities === 'object' &&
    !Array.isArray(data.sizeQuantities)
  ) {
    const rawMap = data.sizeQuantities as Record<string, unknown>;
    const map: Partial<Record<DressSize, number>> = {};
    let hasAny = false;
    for (const s of DRESS_SIZES) {
      if (typeof rawMap[s] === 'number' && Number.isFinite(rawMap[s])) {
        map[s] = Math.max(0, Math.floor(rawMap[s] as number));
        hasAny = true;
      }
    }
    if (hasAny) {
      parsedSizeQuantities = map;
    }
  }
  return {
    id,
    category: String(data.category || ''),
    title: String(data.title || ''),
    originalPrice: Number(data.originalPrice) || 0,
    offerPrice: Number(data.offerPrice) || 0,
    rating: Number(data.rating) || 0,
    imageUrl: String(data.imageUrl || ''),
    imageUrls: Array.isArray(data.imageUrls)
      ? data.imageUrls.map(String).filter(Boolean).slice(0, 4)
      : undefined,
    aboutItem: data.aboutItem ? String(data.aboutItem) : undefined,
    description: data.description ? String(data.description) : undefined,
    fabric: data.fabric ? String(data.fabric) : undefined,
    sizes: Array.isArray(data.sizes)
      ? data.sizes
          .map((s) => String(s).trim().toUpperCase())
          .filter(
            (s): s is 'S' | 'M' | 'L' | 'XL' =>
              s === 'S' || s === 'M' || s === 'L' || s === 'XL'
          )
      : undefined,
    sizeQuantities: parsedSizeQuantities,
    reviewCount:
      typeof data.reviewCount === 'number' ? data.reviewCount : undefined,
    inStock: data.inStock !== false,
    stockQuantity:
      typeof data.stockQuantity === 'number'
        ? Math.max(0, Math.floor(data.stockQuantity))
        : undefined,
    createdAt: data.createdAt,
  };
}

function shouldSkipSplashOnInitialLoad(): boolean {
  if (typeof window === 'undefined') {
    return false;
  }
  try {
    return Boolean(
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    );
  } catch {
    return false;
  }
}

function getLegacyProductIdFromLocation(
  hash: string,
  search = ''
): string | null {
  if (hash.startsWith('#product=')) {
    const raw = hash.slice('#product='.length);
    try {
      return decodeURIComponent(raw).trim() || null;
    } catch {
      return raw.trim() || null;
    }
  }
  if (search) {
    try {
      const qVal = new URLSearchParams(search).get('product');
      if (qVal) return qVal.trim() || null;
    } catch {
      // Ignore malformed search query
    }
  }
  return null;
}

function StorefrontApp() {
  const location = useLocation();
  const navigate = useNavigate();
  const productMatch = useMatch('/product/:productId');

  const routeProductId = useMemo(() => {
    const raw = productMatch?.params?.productId;
    if (!raw) return null;
    try {
      return decodeURIComponent(raw).trim() || null;
    } catch {
      return raw.trim() || null;
    }
  }, [productMatch?.params?.productId]);

  const currentView: AppView = useMemo(() => {
    const p = location.pathname;
    if (p === '/' || p === '' || p === '/index.html') return 'storefront';
    if (productMatch) return 'product';
    if (p === '/checkout') return 'checkout';
    if (p === '/orders') return 'orders';
    if (p === '/admin') return 'admin';
    return 'not_found';
  }, [location.pathname, productMatch]);

  const strictLoggedOutRef = useRef<boolean>(
    (() => {
      try {
        return window.sessionStorage.getItem(STRICT_LOGOUT_KEY) === '1';
      } catch {
        return false;
      }
    })()
  );
  const prevUserUidRef = useRef<string | null>(null);

  const [selectedProductSnapshot, setSelectedProductSnapshot] =
    useState<Product | null>(null);
  const [directProductLookup, setDirectProductLookup] = useState<{
    id: string;
    product: Product | null;
    loading: boolean;
  } | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [, setProfileVersion] = useState(0);
  const [showSplash, setShowSplash] = useState(
    () => !shouldSkipSplashOnInitialLoad()
  );

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'signup'>('login');
  const [authCloseOnSuccess, setAuthCloseOnSuccess] = useState(false);
  const [bagOpen, setBagOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(
    null
  );
  const [sizePromptState, setSizePromptState] = useState<{
    product: Product;
    fromWishlist?: boolean;
  } | null>(null);

  const [banners, setBanners] = useState<Banner[]>([]);
  const [allBanners, setAllBanners] = useState<Banner[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [cloudReviews, setCloudReviews] = useState<ProductReview[]>([]);
  const [localReviewTick, setLocalReviewTick] = useState(0);

  const [bannersLoading, setBannersLoading] = useState(true);
  const [productsLoading, setProductsLoading] = useState(true);
  const [firestorePermissionNotice, setFirestorePermissionNotice] = useState<
    string | null
  >(null);

  const [selectedCategory, setSelectedCategory] = useState<string>(() => {
    try {
      return (
        new URLSearchParams(window.location.search).get('category')?.trim() ||
        'all'
      );
    } catch {
      return 'all';
    }
  });
  const [searchQuery, setSearchQuery] = useState<string>(() => {
    try {
      return new URLSearchParams(window.location.search).get('q')?.trim() || '';
    } catch {
      return '';
    }
  });
  const [sortBy, setSortBy] = useState<SortOption>('relevance');
  const [footerLogoFailed, setFooterLogoFailed] = useState(false);
  const [activePolicy, setActivePolicy] = useState<PolicyKey | null>(null);
  const [storeSharePayload, setStoreSharePayload] =
    useState<SharePayload | null>(null);

  const [bagItems, setBagItems] = useState<CartItem[]>(() => {
    try {
      const saved = window.localStorage.getItem(BAG_STORAGE_KEY);
      if (!saved) return [];
      const parsed = JSON.parse(saved);
      if (!Array.isArray(parsed)) return [];
      return parsed
        .filter(
          (item): item is CartItem =>
            Boolean(item) &&
            typeof item.key === 'string' &&
            Boolean(item.product) &&
            typeof item.product.id === 'string' &&
            (['S', 'M', 'L', 'XL'] as string[]).includes(String(item.size)) &&
            typeof item.quantity === 'number' &&
            Number.isFinite(item.quantity) &&
            item.quantity >= 1
        )
        .map((item) => ({
          ...item,
          quantity: Math.min(20, Math.max(1, Math.floor(item.quantity))),
        }))
        .slice(0, 50);
    } catch {
      return [];
    }
  });

  const [wishlistItems, setWishlistItems] = useState<Product[]>(() => {
    try {
      const saved = window.localStorage.getItem(WISHLIST_STORAGE_KEY);
      if (!saved) return [];
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed)
        ? parsed.filter((p) => p && typeof p.id === 'string').slice(0, 100)
        : [];
    } catch {
      return [];
    }
  });

  const [orderNotifications, setOrderNotifications] = useState<
    WebsiteOrderNotification[]
  >([]);
  const cloudOrdersRef = useRef<Order[]>([]);

  const [adminOrderAlerts, setAdminOrderAlerts] = useState<
    AdminNewOrderAlert[]
  >([]);
  const knownAdminOrderIdsRef = useRef<Set<string>>(new Set());
  const adminOrdersInitializedRef = useRef<boolean>(false);

  const adminStatus = isAdminUser(user);
  const adminMenuVisible = isAdminEmail(user);

  const dismissOrderNotification = useCallback((id: string) => {
    setOrderNotifications((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const dismissAdminOrderAlert = useCallback((id: string) => {
    setAdminOrderAlerts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(BAG_STORAGE_KEY, JSON.stringify(bagItems));
    } catch {
      // Ignore storage errors
    }
  }, [bagItems]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        WISHLIST_STORAGE_KEY,
        JSON.stringify(wishlistItems)
      );
    } catch {
      // Ignore storage errors
    }
  }, [wishlistItems]);

  const applyStrictLoggedOutCleanup = useCallback((pushGuard = false) => {
    strictLoggedOutRef.current = true;
    try {
      window.sessionStorage.setItem(STRICT_LOGOUT_KEY, '1');
      window.localStorage.removeItem(BAG_STORAGE_KEY);
      window.localStorage.removeItem(WISHLIST_STORAGE_KEY);
      window.localStorage.removeItem(LOCAL_ORDERS_KEY);
      const keysToClear: string[] = [];
      for (let i = 0; i < window.localStorage.length; i++) {
        const k = window.localStorage.key(i);
        if (k && k.startsWith('kaju_seen_order_updates_')) {
          keysToClear.push(k);
        }
      }
      for (const k of keysToClear) {
        window.localStorage.removeItem(k);
      }
    } catch {
      // Ignore storage errors
    }

    cloudOrdersRef.current = [];
    knownAdminOrderIdsRef.current.clear();
    adminOrdersInitializedRef.current = false;
    setBagItems([]);
    setWishlistItems([]);
    setOrderNotifications([]);
    setAdminOrderAlerts([]);
    setAuthModalOpen(false);
    setBagOpen(false);
    setWishlistOpen(false);
    setQuickViewProduct(null);
    setSelectedProductSnapshot(null);
    setSizePromptState(null);
    setActivePolicy(null);
    navigate('/', { replace: true });
    if (pushGuard) {
      try {
        window.history.pushState({ view: 'storefront', loggedOut: true }, '', '/');
      } catch {
        // Ignore history errors
      }
    }
  }, [navigate]);

  const handleGlobalLogout = useCallback(async () => {
    applyStrictLoggedOutCleanup(true);
    try {
      await signOut(auth);
    } catch (err) {
      console.error('Error signing out:', err);
    } finally {
      applyStrictLoggedOutCleanup(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [applyStrictLoggedOutCleanup]);

  useEffect(() => {
    initAnalyticsAndVerification();
    testConnection();
    getRedirectResult(auth).catch(() => {});
    const unsubAuth = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);

      if (nextUser) {
        prevUserUidRef.current = nextUser.uid;
        strictLoggedOutRef.current = false;
        try {
          window.sessionStorage.removeItem(STRICT_LOGOUT_KEY);
        } catch {
          // Ignore storage errors
        }

        const googleProvider = nextUser.providerData.find(
          (p) => p.providerId === 'google.com'
        );
        const importedPhoto = googleProvider?.photoURL?.trim();
        const importedName = googleProvider?.displayName?.trim();
        if (
          (importedPhoto && !nextUser.photoURL) ||
          (importedName && !nextUser.displayName)
        ) {
          updateProfile(nextUser, {
            ...(importedPhoto && !nextUser.photoURL
              ? { photoURL: importedPhoto }
              : {}),
            ...(importedName && !nextUser.displayName
              ? { displayName: importedName }
              : {}),
          })
            .then(() => setProfileVersion((v) => v + 1))
            .catch(() => {});
        }
      } else {
        const wasSignedIn = prevUserUidRef.current !== null;
        prevUserUidRef.current = null;

        let strictFlag = strictLoggedOutRef.current;
        try {
          strictFlag =
            strictFlag ||
            window.sessionStorage.getItem(STRICT_LOGOUT_KEY) === '1';
        } catch {
          // Ignore storage errors
        }

        if (wasSignedIn || strictFlag) {
          applyStrictLoggedOutCleanup(false);
        }
      }
    });
    return unsubAuth;
  }, [applyStrictLoggedOutCleanup]);

  // Translate legacy hash/query product & view URLs to clean React Router history paths and enforce auth guards
  useEffect(() => {
    let strictFlag = strictLoggedOutRef.current;
    try {
      strictFlag =
        strictFlag || window.sessionStorage.getItem(STRICT_LOGOUT_KEY) === '1';
    } catch {
      // Ignore storage errors
    }

    const legacyProductId = getLegacyProductIdFromLocation(
      location.hash,
      location.search
    );
    if (legacyProductId) {
      navigate(`/product/${encodeURIComponent(legacyProductId)}`, {
        replace: true,
      });
      return;
    }

    if (location.hash === '#admin') {
      if (isAdminEmail(auth.currentUser)) {
        navigate('/admin', { replace: true });
      } else {
        navigate('/', { replace: true });
      }
      return;
    }
    if (location.hash === '#orders') {
      if (auth.currentUser) {
        navigate('/orders', { replace: true });
      } else {
        navigate('/', { replace: true });
      }
      return;
    }
    if (location.hash === '#checkout') {
      navigate('/checkout', { replace: true });
      return;
    }

    const activeUser = auth.currentUser;
    if (
      !activeUser &&
      strictFlag &&
      (currentView === 'admin' ||
        currentView === 'orders' ||
        currentView === 'checkout')
    ) {
      applyStrictLoggedOutCleanup(false);
    }
  }, [
    location.pathname,
    location.search,
    location.hash,
    currentView,
    navigate,
    applyStrictLoggedOutCleanup,
  ]);

  useEffect(() => {
    const handlePageShow = (event: PageTransitionEvent) => {
      let strictFlag = strictLoggedOutRef.current;
      try {
        strictFlag =
          strictFlag ||
          window.sessionStorage.getItem(STRICT_LOGOUT_KEY) === '1';
      } catch {
        // Ignore storage errors
      }
      if (
        (event.persisted || strictFlag) &&
        !auth.currentUser &&
        strictFlag &&
        (location.pathname === '/admin' ||
          location.pathname === '/orders' ||
          location.pathname === '/checkout')
      ) {
        applyStrictLoggedOutCleanup(false);
      }
    };

    window.addEventListener('pageshow', handlePageShow);
    return () => {
      window.removeEventListener('pageshow', handlePageShow);
    };
  }, [location.pathname, applyStrictLoggedOutCleanup]);

  // Enforce protected route access once Firebase auth state settles
  useEffect(() => {
    if (!authReady) return;
    if (currentView === 'orders' && !user) {
      navigate('/', { replace: true });
      return;
    }
    if (currentView === 'admin' && !isAdminEmail(user)) {
      navigate('/', { replace: true });
    }
  }, [authReady, user, currentView, navigate]);

  // Sync category filter from URL query parameter on storefront
  useEffect(() => {
    if (currentView !== 'storefront') return;
    try {
      const urlCat =
        new URLSearchParams(location.search).get('category')?.trim() || 'all';
      setSelectedCategory(urlCat);
    } catch {
      // Ignore malformed search query
    }
  }, [currentView, location.search]);

  // Watch customer order delivery history updates (real-time + 30s check) and send website notifications
  useEffect(() => {
    if (!user?.uid) {
      cloudOrdersRef.current = [];
      setOrderNotifications([]);
      return;
    }

    const seenKey = `kaju_seen_order_updates_${user.uid}`;

    const readSeenMap = (): Record<string, SeenOrderSnapshot> => {
      try {
        const raw = window.localStorage.getItem(seenKey);
        if (!raw) return {};
        const parsed = JSON.parse(raw);
        return parsed && typeof parsed === 'object'
          ? (parsed as Record<string, SeenOrderSnapshot>)
          : {};
      } catch {
        return {};
      }
    };

    const writeSeenMap = (map: Record<string, SeenOrderSnapshot>) => {
      try {
        window.localStorage.setItem(seenKey, JSON.stringify(map));
      } catch {
        // Ignore storage errors
      }
    };

    const pushNotification = (order: Order, message: string) => {
      const notifId = `${order.id}-${order.status}-${order.lastUpdatedAt ?? Date.now()}`;
      setOrderNotifications((prev) => {
        if (prev.some((n) => n.id === notifId)) return prev;
        const nextItem: WebsiteOrderNotification = {
          id: notifId,
          orderId: order.id,
          status: order.status,
          message,
          trackingUrl: isSafeHttpUrl(order.trackingUrl)
            ? order.trackingUrl
            : undefined,
          timestamp: Date.now(),
        };
        return [nextItem, ...prev].slice(0, 4);
      });

      window.setTimeout(() => {
        setOrderNotifications((prev) => prev.filter((n) => n.id !== notifId));
      }, 30000);

      if (
        typeof window !== 'undefined' &&
        'Notification' in window &&
        window.Notification.permission === 'granted'
      ) {
        try {
          new window.Notification(
            `KAJU COLLECTION · Order #${formatOrderDisplayId(order.id)}`,
            { body: message }
          );
        } catch {
          // Ignore browser Notification constructor errors
        }
      }
    };

    const buildUpdateMessage = (order: Order): string => {
      const latestHistory =
        Array.isArray(order.deliveryHistory) && order.deliveryHistory.length > 0
          ? order.deliveryHistory[order.deliveryHistory.length - 1]
          : null;
      if (latestHistory) return getCustomerDeliveryMessage(latestHistory);

      if (order.status === 'Accepted') {
        return 'Order accepted and confirmed.';
      }
      if (order.status === 'Shipped') {
        return isSafeHttpUrl(order.trackingUrl)
          ? 'Order shipped. Now you can track your order.'
          : 'Order shipped via courier.';
      }
      if (order.status === 'Delivered') {
        return 'Order delivered successfully.';
      }
      if (order.status === 'Rejected') {
        return 'Order cancelled by the store.';
      }
      return 'Order status updated.';
    };

    const evaluateOrders = () => {
      let localList: Order[] = [];
      try {
        const rawLocal = window.localStorage.getItem(LOCAL_ORDERS_KEY);
        const parsed = rawLocal ? JSON.parse(rawLocal) : [];
        if (Array.isArray(parsed)) {
          localList = parsed.filter(
            (o: Order) => o && (o.userId === user.uid || !o.userId)
          );
        }
      } catch {
        localList = [];
      }

      const byId = new Map<string, Order>();
      for (const o of cloudOrdersRef.current) {
        byId.set(o.id, o);
      }
      for (const lo of localList) {
        if (!byId.has(lo.id)) {
          byId.set(lo.id, lo);
        }
      }

      const combined = Array.from(byId.values());
      if (combined.length === 0) return;

      const seenMap = readSeenMap();
      let seenDirty = false;
      const nowMs = Date.now();

      for (const order of combined) {
        const lastUpdatedAt =
          typeof order.lastUpdatedAt === 'number' ? order.lastUpdatedAt : 0;
        const historyCount = Array.isArray(order.deliveryHistory)
          ? order.deliveryHistory.length
          : 0;
        const trackingUrl = isSafeHttpUrl(order.trackingUrl)
          ? order.trackingUrl
          : undefined;
        const prev = seenMap[order.id];

        if (!prev) {
          seenMap[order.id] = {
            status: order.status,
            lastUpdatedAt,
            trackingUrl,
            historyCount,
          };
          seenDirty = true;
          if (
            order.status !== 'Pending' &&
            lastUpdatedAt > 0 &&
            nowMs - lastUpdatedAt < 60000
          ) {
            pushNotification(order, buildUpdateMessage(order));
          }
          continue;
        }

        const statusChanged = prev.status !== order.status;
        const timestampAdvanced =
          lastUpdatedAt > 0 && lastUpdatedAt > prev.lastUpdatedAt;
        const trackingAddedOrChanged =
          Boolean(trackingUrl) && trackingUrl !== prev.trackingUrl;
        const historyGrew = historyCount > prev.historyCount;

        if (
          statusChanged ||
          timestampAdvanced ||
          trackingAddedOrChanged ||
          historyGrew
        ) {
          seenMap[order.id] = {
            status: order.status,
            lastUpdatedAt: Math.max(lastUpdatedAt, prev.lastUpdatedAt),
            trackingUrl: trackingUrl ?? prev.trackingUrl,
            historyCount: Math.max(historyCount, prev.historyCount),
          };
          seenDirty = true;
          pushNotification(order, buildUpdateMessage(order));
        }
      }

      if (seenDirty) {
        writeSeenMap(seenMap);
      }
    };

    const q = query(
      collection(db, 'orders'),
      where('userId', '==', user.uid),
      limit(50)
    );

    const unsubOrders = onSnapshot(
      q,
      (snap) => {
        cloudOrdersRef.current = snap.docs.map((docSnap) => {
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
        evaluateOrders();
      },
      () => {
        // Fallback silently to local order cache check when cloud read is restricted
        evaluateOrders();
      }
    );

    evaluateOrders();
    window.addEventListener('kaju-orders-updated', evaluateOrders);
    window.addEventListener('storage', evaluateOrders);
    const interval = window.setInterval(evaluateOrders, 30000);

    return () => {
      unsubOrders();
      window.removeEventListener('kaju-orders-updated', evaluateOrders);
      window.removeEventListener('storage', evaluateOrders);
      window.clearInterval(interval);
    };
  }, [user?.uid]);

  // Unlock browser AudioContext on interaction when verified Admin is signed in
  useEffect(() => {
    if (!authReady || !adminStatus) return;
    const handleUnlock = () => {
      unlockAdminAudio();
    };
    window.addEventListener('pointerdown', handleUnlock, { passive: true });
    window.addEventListener('keydown', handleUnlock, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', handleUnlock);
      window.removeEventListener('keydown', handleUnlock);
    };
  }, [authReady, adminStatus]);

  // Real-time incoming order alert (unique boutique chime + vibration + popup) for verified Admin
  useEffect(() => {
    if (!authReady || !adminStatus) {
      knownAdminOrderIdsRef.current.clear();
      adminOrdersInitializedRef.current = false;
      setAdminOrderAlerts([]);
      return;
    }

    const adminOrdersQuery = query(
      collection(db, 'orders'),
      orderBy('createdAt', 'desc'),
      limit(25)
    );

    const unsub = onSnapshot(
      adminOrdersQuery,
      (snap) => {
        if (!adminOrdersInitializedRef.current) {
          knownAdminOrderIdsRef.current = new Set(snap.docs.map((d) => d.id));
          adminOrdersInitializedRef.current = true;
          return;
        }

        const newAlerts: AdminNewOrderAlert[] = [];
        for (const change of snap.docChanges()) {
          if (change.type !== 'added') continue;
          const orderId = change.doc.id;
          if (knownAdminOrderIdsRef.current.has(orderId)) continue;

          knownAdminOrderIdsRef.current.add(orderId);
          const data = change.doc.data();
          const customerName = String(data.customerName || 'Customer').trim();
          const totalAmount = Number(data.totalAmount) || 0;
          const itemCount = Array.isArray(data.items)
            ? data.items.reduce(
                (sum, item) => sum + (Number(item?.quantity) || 1),
                0
              )
            : 1;
          const paymentMode = String(data.paymentMode || 'Cash on Delivery');

          newAlerts.push({
            id: `admin-order-${orderId}-${Date.now()}`,
            orderId,
            customerName,
            totalAmount,
            itemCount: Math.max(1, itemCount),
            paymentMode,
            timestamp: Date.now(),
          });
        }

        if (newAlerts.length > 0) {
          setAdminOrderAlerts((prev) => [...newAlerts, ...prev].slice(0, 5));

          for (const alert of newAlerts) {
            window.setTimeout(() => {
              setAdminOrderAlerts((prev) =>
                prev.filter((item) => item.id !== alert.id)
              );
            }, 45000);
          }

          void triggerAdminNewOrderAlert();

          if (
            typeof window !== 'undefined' &&
            'Notification' in window &&
            window.Notification.permission === 'granted'
          ) {
            const latest = newAlerts[0];
            try {
              const browserNotif = new window.Notification(
                'KAJU COLLECTION · New Order Received!',
                {
                  body: `Order #${formatOrderDisplayId(latest.orderId)} from ${latest.customerName} · ${formatINR(latest.totalAmount)} (${latest.paymentMode})`,
                  icon: '/favicon.svg',
                  tag: `kaju-order-${latest.orderId}`,
                }
              );
              browserNotif.onclick = () => {
                window.focus();
                navigate('/admin');
                browserNotif.close();
              };
            } catch {
              // Ignore browser Notification constructor errors on restricted platforms
            }
          }
        }
      },
      () => {
        // Ignore listener errors silently
      }
    );

    return () => unsub();
  }, [authReady, adminStatus]);

  // Subscribe to active banners (where active == true)
  useEffect(() => {
    const activeBannersQuery = query(
      collection(db, 'banners'),
      where('active', '==', true),
      limit(20)
    );
    const unsub = onSnapshot(
      activeBannersQuery,
      (snap) => {
        const list: Banner[] = snap.docs.map((d) => {
          const data = d.data();
          const imageUrls = Array.isArray(data.imageUrls)
            ? data.imageUrls.map(String).filter(Boolean).slice(0, 4)
            : undefined;
          return {
            id: d.id,
            title: String(data.title || ''),
            imageUrl: String(data.imageUrl || imageUrls?.[0] || ''),
            imageUrls,
            targetCategory: String(data.targetCategory || 'all'),
            active: Boolean(data.active),
            createdAt: data.createdAt,
          };
        });
        setBanners(list);
        setBannersLoading(false);
      },
      (err) => {
        console.error(
          'Firestore Error: ',
          JSON.stringify(
            buildFirestoreErrorInfo(err, OperationType.LIST, 'banners')
          )
        );
        setBannersLoading(false);
        setFirestorePermissionNotice(
          'Unable to load Firestore collections. Verify your Firestore security rules allow public reads on categories, banners, products, and coupons.'
        );
      }
    );
    return unsub;
  }, []);

  // Subscribe to all banners when Admin is logged in
  useEffect(() => {
    if (!authReady || !adminStatus) {
      setAllBanners([]);
      return;
    }
    const q = query(collection(db, 'banners'), limit(50));
    const unsub = onSnapshot(
      q,
      (snap) => {
        setAllBanners(
          snap.docs.map((d) => {
            const data = d.data();
            const imageUrls = Array.isArray(data.imageUrls)
              ? data.imageUrls.map(String).filter(Boolean).slice(0, 4)
              : undefined;
            return {
              id: d.id,
              title: String(data.title || ''),
              imageUrl: String(data.imageUrl || imageUrls?.[0] || ''),
              imageUrls,
              targetCategory: String(data.targetCategory || 'all'),
              active: Boolean(data.active),
              createdAt: data.createdAt,
            };
          })
        );
      },
      (err) => {
        console.error(
          'Firestore Error: ',
          JSON.stringify(
            buildFirestoreErrorInfo(err, OperationType.LIST, 'banners')
          )
        );
      }
    );
    return unsub;
  }, [authReady, adminStatus]);

  // Subscribe to categories
  useEffect(() => {
    const q = query(collection(db, 'categories'), limit(50));
    const unsub = onSnapshot(
      q,
      (snap) => {
        setCategories(
          snap.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              name: String(data.name || ''),
              imageUrl: String(data.imageUrl || ''),
              createdAt: data.createdAt,
            };
          })
        );
      },
      (err) => {
        console.error(
          'Firestore Error: ',
          JSON.stringify(
            buildFirestoreErrorInfo(err, OperationType.LIST, 'categories')
          )
        );
      }
    );
    return unsub;
  }, []);

  // Subscribe to products
  useEffect(() => {
    const q = query(collection(db, 'products'), limit(100));
    const unsub = onSnapshot(
      q,
      (snap) => {
        setProducts(
          snap.docs.map((d) =>
            mapFirestoreProduct(d.id, d.data() as Record<string, unknown>)
          )
        );
        setProductsLoading(false);
      },
      (err) => {
        console.error(
          'Firestore Error: ',
          JSON.stringify(
            buildFirestoreErrorInfo(err, OperationType.LIST, 'products')
          )
        );
        setProductsLoading(false);
      }
    );
    return unsub;
  }, []);

  // Subscribe to coupons
  useEffect(() => {
    const q = query(collection(db, 'coupons'), limit(50));
    const unsub = onSnapshot(
      q,
      (snap) => {
        setCoupons(
          snap.docs.map((d) => {
            const data = d.data();
            const rawPayMode = data.applicablePaymentMode;
            const applicablePaymentMode: CouponPaymentScope =
              rawPayMode === 'online_only' || rawPayMode === 'cod_only'
                ? rawPayMode
                : 'both';
            return {
              id: d.id,
              code: String(data.code || ''),
              discountPercent: Number(data.discountPercent) || 0,
              applicableCategory: String(data.applicableCategory || 'all'),
              applicablePaymentMode,
              createdAt: data.createdAt,
            };
          })
        );
      },
      (err) => {
        console.error(
          'Firestore Error: ',
          JSON.stringify(
            buildFirestoreErrorInfo(err, OperationType.LIST, 'coupons')
          )
        );
      }
    );
    return unsub;
  }, []);

  // Subscribe to verified customer reviews (cloud + local cache)
  useEffect(() => {
    const refresh = () => setLocalReviewTick((t) => t + 1);
    window.addEventListener('kaju-reviews-updated', refresh);
    window.addEventListener('storage', refresh);

    const q = query(collection(db, 'reviews'), limit(200));
    const unsub = onSnapshot(
      q,
      (snap) => {
        setCloudReviews(
          snap.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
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
        setCloudReviews([]);
      }
    );

    return () => {
      window.removeEventListener('kaju-reviews-updated', refresh);
      window.removeEventListener('storage', refresh);
      unsub();
    };
  }, []);

  const allReviews = useMemo(() => {
    const map = new Map<string, ProductReview>();
    try {
      const raw = window.localStorage.getItem('kaju_collection_reviews_v1');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          for (const r of parsed) {
            if (r && typeof r.id === 'string') map.set(r.id, r);
          }
        }
      }
    } catch {
      // Ignore storage errors
    }
    for (const r of cloudReviews) {
      map.set(r.id, r);
    }
    return Array.from(map.values());
  }, [cloudReviews, localReviewTick]);

  const liveRatingByProductId = useMemo(() => {
    const sums = new Map<string, { sum: number; count: number }>();
    for (const r of allReviews) {
      if (!r.productId) continue;
      const cur = sums.get(r.productId) || { sum: 0, count: 0 };
      sums.set(r.productId, {
        sum: cur.sum + (Number(r.rating) || 0),
        count: cur.count + 1,
      });
    }
    const result = new Map<string, { rating: number; count: number }>();
    for (const p of products) {
      const extra = sums.get(p.id);
      if (extra && extra.count > 0) {
        const avg = Math.min(5, Math.max(1, extra.sum / extra.count));
        result.set(p.id, { rating: avg, count: extra.count });
      }
    }
    return result;
  }, [allReviews, products]);

  const displayedProducts = useMemo(() => {
    let list = [...products];

    if (selectedCategory.trim().toLowerCase() !== 'all') {
      const target = selectedCategory.trim().toLowerCase();
      list = list.filter((p) => p.category.trim().toLowerCase() === target);
    }

    const q = searchQuery.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          (p.fabric && p.fabric.toLowerCase().includes(q))
      );
    }

    if (sortBy === 'price_asc') {
      list.sort((a, b) => a.offerPrice - b.offerPrice);
    } else if (sortBy === 'price_desc') {
      list.sort((a, b) => b.offerPrice - a.offerPrice);
    } else if (sortBy === 'top_rated') {
      list = list
        .filter((p) => (liveRatingByProductId.get(p.id)?.rating ?? 0) >= 4.0)
        .sort((a, b) => {
          const rDiff =
            (liveRatingByProductId.get(b.id)?.rating ?? 0) -
            (liveRatingByProductId.get(a.id)?.rating ?? 0);
          if (rDiff !== 0) return rDiff;
          return (
            (liveRatingByProductId.get(b.id)?.count ?? 0) -
            (liveRatingByProductId.get(a.id)?.count ?? 0)
          );
        });
    }

    return list;
  }, [products, selectedCategory, searchQuery, sortBy, liveRatingByProductId]);

  const liveWishlistItems = useMemo(
    () => wishlistItems.map((w) => products.find((p) => p.id === w.id) ?? w),
    [wishlistItems, products]
  );

  // Keep cart prices and metadata synchronized with authoritative Firestore catalog
  const liveBagItems = useMemo(() => {
    if (products.length === 0) return bagItems;
    return bagItems.map((item) => {
      const liveProd = products.find((p) => p.id === item.product.id);
      return liveProd ? { ...item, product: liveProd } : item;
    });
  }, [bagItems, products]);

  const liveQuickViewProduct = useMemo(
    () =>
      quickViewProduct
        ? (products.find((p) => p.id === quickViewProduct.id) ??
          quickViewProduct)
        : null,
    [quickViewProduct, products]
  );

  // Direct Firestore lookup by document ID for /product/:productId deep links & refreshes
  useEffect(() => {
    if (!routeProductId) {
      setDirectProductLookup(null);
      return;
    }

    if (products.some((p) => p.id === routeProductId)) {
      setDirectProductLookup(null);
      return;
    }

    if (!isValidProductDocId(routeProductId)) {
      setDirectProductLookup({
        id: routeProductId,
        product: null,
        loading: false,
      });
      return;
    }

    let cancelled = false;
    setDirectProductLookup({
      id: routeProductId,
      product: null,
      loading: true,
    });

    getDoc(doc(db, 'products', routeProductId))
      .then((snap) => {
        if (cancelled) return;
        if (snap.exists()) {
          setDirectProductLookup({
            id: routeProductId,
            product: mapFirestoreProduct(
              snap.id,
              snap.data() as Record<string, unknown>
            ),
            loading: false,
          });
        } else {
          setDirectProductLookup({
            id: routeProductId,
            product: null,
            loading: false,
          });
        }
      })
      .catch(() => {
        if (cancelled) return;
        setDirectProductLookup({
          id: routeProductId,
          product: null,
          loading: false,
        });
      });

    return () => {
      cancelled = true;
    };
  }, [routeProductId, products]);

  const liveSelectedProduct = useMemo(() => {
    if (!routeProductId) return null;
    const fromList = products.find((p) => p.id === routeProductId);
    if (fromList) return fromList;
    if (
      directProductLookup?.id === routeProductId &&
      directProductLookup.product
    ) {
      return directProductLookup.product;
    }
    if (selectedProductSnapshot?.id === routeProductId) {
      return selectedProductSnapshot;
    }
    return null;
  }, [
    routeProductId,
    products,
    directProductLookup,
    selectedProductSnapshot,
  ]);

  const isSelectedProductLoading =
    Boolean(routeProductId) &&
    !liveSelectedProduct &&
    (productsLoading ||
      directProductLookup?.id !== routeProductId ||
      directProductLookup.loading);

  useEffect(() => {
    updateDynamicSeo({
      currentView,
      activeProduct: liveSelectedProduct,
      products,
      reviews: allReviews,
      selectedCategory,
      searchQuery,
    });
  }, [
    currentView,
    liveSelectedProduct,
    products,
    allReviews,
    selectedCategory,
    searchQuery,
  ]);

  const wishlistIds = useMemo(
    () => new Set(wishlistItems.map((item) => item.id)),
    [wishlistItems]
  );

  const bagCount = useMemo(
    () => liveBagItems.reduce((sum, item) => sum + item.quantity, 0),
    [liveBagItems]
  );

  const clearStrictLogoutForGuestAction = () => {
    if (strictLoggedOutRef.current) {
      strictLoggedOutRef.current = false;
      try {
        window.sessionStorage.removeItem(STRICT_LOGOUT_KEY);
      } catch {
        // Ignore storage errors
      }
    }
  };

  const handleOpenProductPage = (product: Product) => {
    clearStrictLogoutForGuestAction();
    setSelectedProductSnapshot(product);
    setQuickViewProduct(null);
    navigate(`/product/${encodeURIComponent(product.id)}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigate = (view: AppView) => {
    if (view === 'admin' && !isAdminEmail(auth.currentUser)) {
      navigate('/');
      return;
    }
    if (view === 'orders' && !auth.currentUser) {
      setAuthModalOpen(true);
      return;
    }
    if (view === 'checkout') {
      clearStrictLogoutForGuestAction();
    }
    const targetPath =
      view === 'admin'
        ? '/admin'
        : view === 'orders'
          ? '/orders'
          : view === 'checkout'
            ? '/checkout'
            : view === 'product' && routeProductId
              ? `/product/${encodeURIComponent(routeProductId)}`
              : '/';
    navigate(targetPath);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectCategory = useCallback(
    (category: string) => {
      const nextCat = (category || 'all').trim() || 'all';
      setSelectedCategory(nextCat);
      const targetUrl =
        nextCat.toLowerCase() === 'all'
          ? '/'
          : `/?category=${encodeURIComponent(nextCat)}`;
      if (`${location.pathname}${location.search}` !== targetUrl) {
        navigate(targetUrl);
      }
    },
    [location.pathname, location.search, navigate]
  );

  const handleBannerCategoryClick = (category: string) => {
    handleSelectCategory(category || 'all');
    const catalogEl = document.getElementById('dress-catalog');
    if (catalogEl) {
      catalogEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleAddToBag = (product: Product, size: DressSize, qty = 1) => {
    clearStrictLogoutForGuestAction();
    const liveProduct = products.find((p) => p.id === product.id) ?? product;
    if (isProductOutOfStock(liveProduct) || isSizeOutOfStock(liveProduct, size)) {
      return;
    }
    const safeQty = Math.max(1, Math.min(20, Math.floor(Number(qty) || 1)));
    const key = `${liveProduct.id}_${size}`;
    setBagItems((prev) => {
      let addable = safeQty;
      if (
        liveProduct.sizeQuantities &&
        typeof liveProduct.sizeQuantities[size] === 'number'
      ) {
        const sizeLimit = Math.max(
          0,
          Math.floor(liveProduct.sizeQuantities[size]!)
        );
        const inBagForSize = prev
          .filter(
            (item) => item.product.id === liveProduct.id && item.size === size
          )
          .reduce((sum, item) => sum + item.quantity, 0);
        const remaining = sizeLimit - inBagForSize;
        if (remaining <= 0) {
          return prev;
        }
        addable = Math.min(addable, remaining);
      } else if (typeof liveProduct.stockQuantity === 'number') {
        const totalInBag = prev
          .filter((item) => item.product.id === liveProduct.id)
          .reduce((sum, item) => sum + item.quantity, 0);
        const remaining = liveProduct.stockQuantity - totalInBag;
        if (remaining <= 0) {
          return prev;
        }
        addable = Math.min(addable, remaining);
      }
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key
            ? {
                ...item,
                product: liveProduct,
                quantity: Math.min(20, item.quantity + addable),
              }
            : item
        );
      }
      return [...prev, { key, product: liveProduct, size, quantity: addable }];
    });
  };

  const handleAddAndGoToCheckout = (
    product: Product,
    size: DressSize,
    qty = 1
  ) => {
    clearStrictLogoutForGuestAction();
    const liveProduct = products.find((p) => p.id === product.id) ?? product;
    if (isProductOutOfStock(liveProduct) || isSizeOutOfStock(liveProduct, size)) {
      return;
    }
    handleAddToBag(liveProduct, size, qty);
    setQuickViewProduct(null);
    setWishlistOpen(false);
    setBagOpen(false);
    setSizePromptState(null);
    handleNavigate('checkout');
  };

  const handleConfirmSizePrompt = (product: Product, size: DressSize) => {
    const fromWishlist = Boolean(sizePromptState?.fromWishlist);
    if (fromWishlist) {
      setWishlistItems((prev) => prev.filter((item) => item.id !== product.id));
    }
    handleAddAndGoToCheckout(product, size);
  };

  const handleToggleWishlist = (product: Product) => {
    clearStrictLogoutForGuestAction();
    setWishlistItems((prev) => {
      const exists = prev.some((item) => item.id === product.id);
      if (exists) {
        return prev.filter((item) => item.id !== product.id);
      }
      return [product, ...prev];
    });
  };

  const handleMoveWishlistToBag = (product: Product, size: DressSize) => {
    const liveProduct = products.find((p) => p.id === product.id) ?? product;
    if (isProductOutOfStock(liveProduct) || isSizeOutOfStock(liveProduct, size)) {
      return;
    }
    setWishlistItems((prev) => prev.filter((item) => item.id !== product.id));
    handleAddAndGoToCheckout(liveProduct, size);
  };

  const handleUpdateQuantity = (key: string, delta: number) => {
    setBagItems((prev) => {
      if (delta > 0) {
        const target = prev.find((item) => item.key === key);
        if (target) {
          const liveProduct =
            products.find((p) => p.id === target.product.id) ?? target.product;
          if (
            isProductOutOfStock(liveProduct) ||
            isSizeOutOfStock(liveProduct, target.size)
          ) {
            return prev;
          }
          if (
            liveProduct.sizeQuantities &&
            typeof liveProduct.sizeQuantities[target.size] === 'number'
          ) {
            const sizeLimit = Math.max(
              0,
              Math.floor(liveProduct.sizeQuantities[target.size]!)
            );
            const inBagForSize = prev
              .filter(
                (item) =>
                  item.product.id === liveProduct.id &&
                  item.size === target.size
              )
              .reduce((sum, item) => sum + item.quantity, 0);
            if (inBagForSize + delta > sizeLimit) {
              return prev;
            }
          } else if (typeof liveProduct.stockQuantity === 'number') {
            const totalInBag = prev
              .filter((item) => item.product.id === liveProduct.id)
              .reduce((sum, item) => sum + item.quantity, 0);
            if (totalInBag + delta > liveProduct.stockQuantity) {
              return prev;
            }
          }
        }
      }
      return prev
        .map((item) =>
          item.key === key
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0);
    });
  };

  const handleRemoveItem = (key: string) => {
    setBagItems((prev) => prev.filter((item) => item.key !== key));
  };

  const handleResetFilters = () => {
    setSelectedCategory('all');
    setSearchQuery('');
    setSortBy('relevance');
    if (location.pathname !== '/' || location.search) {
      navigate('/');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F5F7] text-[#1F2937]">
      {showSplash && (
        <SplashScreen
          onComplete={() => {
            setShowSplash(false);
          }}
        />
      )}
      <Header
        currentView={currentView}
        onNavigate={handleNavigate}
        user={user}
        isAdmin={adminMenuVisible}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        wishlistCount={wishlistItems.length}
        bagCount={bagCount}
        onOpenAuth={() => {
          setAuthModalMode('login');
          setAuthCloseOnSuccess(false);
          setAuthModalOpen(true);
        }}
        onOpenWishlist={() => setWishlistOpen(true)}
        onOpenBag={() => setBagOpen(true)}
        onLogout={handleGlobalLogout}
      />

      {currentView === 'storefront' && (
        <CategoryFilterBar
          categories={categories}
          selectedCategory={selectedCategory}
          onSelectCategory={handleSelectCategory}
        />
      )}

      {firestorePermissionNotice && (
        <div className="max-w-7xl mx-auto w-full px-3 sm:px-6 lg:px-8 pt-4">
          <div className="flex items-start gap-2.5 bg-amber-50 border border-amber-200 text-amber-900 rounded-lg px-4 py-3 text-xs sm:text-sm">
            <AlertCircle
              className="w-4 h-4 shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <span>{firestorePermissionNotice}</span>
          </div>
        </div>
      )}

      <main className="flex-1">
        <Suspense
          fallback={
            <div className="max-w-7xl mx-auto px-4 py-12 text-center text-sm text-gray-500">
              Loading...
            </div>
          }
        >
          <Routes>
            <Route
              path="/"
              element={
                <>
                  <BannerSection
                    banners={banners}
                    loading={bannersLoading}
                    onSelectCategory={handleBannerCategoryClick}
                  />

                  <TrustStrip />

                  <div id="dress-catalog" className="scroll-mt-20">
                    <SortBar
                      selectedCategory={selectedCategory}
                      searchQuery={searchQuery}
                      sortBy={sortBy}
                      onSortChange={setSortBy}
                      resultCount={displayedProducts.length}
                      onResetFilters={handleResetFilters}
                    />

                    <section
                      aria-label="Women's dresses"
                      className="max-w-7xl mx-auto px-0 sm:px-6 lg:px-8 pb-10 sm:pb-14"
                    >
                      {productsLoading ? (
                        <div className="grid grid-cols-2 gap-px bg-gray-200 border-y border-gray-200 sm:border-0 sm:bg-transparent sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 sm:gap-4">
                          {Array.from({ length: 6 }).map((_, idx) => (
                            <div
                              key={idx}
                              className="bg-white border-0 sm:border sm:border-gray-200 rounded-none sm:rounded-xl overflow-hidden animate-pulse"
                            >
                              <div className="aspect-[4/4.6] sm:aspect-[3/4] bg-gray-200" />
                              <div className="p-2.5 sm:p-3.5 space-y-2">
                                <div className="h-3.5 w-4/5 bg-gray-200 rounded" />
                                <div className="h-4 w-1/3 bg-gray-200 rounded" />
                                <div className="h-4 w-12 bg-gray-200 rounded-full" />
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : displayedProducts.length === 0 ? (
                        <div className="mx-3 sm:mx-0 bg-white border border-gray-200 rounded-xl p-10 sm:p-14 text-center space-y-3">
                          <h3 className="text-xl sm:text-2xl font-bold text-gray-900">
                            {searchQuery.trim()
                              ? `No dresses matched "${searchQuery.trim()}"`
                              : selectedCategory === 'all'
                                ? 'Collection Coming Soon'
                                : `No dresses found in "${selectedCategory}"`}
                          </h3>
                          <p className="text-sm text-gray-500 max-w-md mx-auto">
                            {searchQuery.trim() ||
                            selectedCategory !== 'all' ||
                            sortBy === 'top_rated'
                              ? 'Try clearing your search or filter to explore all women’s dresses.'
                              : 'Our newest dresses are being curated. Sign in as the store administrator to add categories and dresses.'}
                          </p>
                          {(searchQuery.trim() ||
                            selectedCategory !== 'all' ||
                            sortBy !== 'relevance') && (
                            <button
                              type="button"
                              onClick={handleResetFilters}
                              className="mt-2 px-5 py-2.5 text-sm font-bold text-white bg-[#9f2089] hover:bg-[#821970] rounded-md transition-colors cursor-pointer"
                            >
                              Show All Dresses
                            </button>
                          )}
                        </div>
                      ) : (
                        <div className="grid grid-cols-2 gap-px bg-gray-200 border-y border-gray-200 sm:border-0 sm:bg-transparent sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 sm:gap-4">
                          {displayedProducts.map((product) => {
                            const liveStats = liveRatingByProductId.get(
                              product.id
                            );
                            return (
                              <ProductCard
                                key={product.id}
                                product={product}
                                coupons={coupons}
                                liveRating={liveStats?.rating}
                                liveReviewCount={liveStats?.count}
                                isWishlisted={wishlistIds.has(product.id)}
                                onToggleWishlist={handleToggleWishlist}
                                onRequestSize={(p) =>
                                  setSizePromptState({ product: p })
                                }
                                onQuickView={handleOpenProductPage}
                              />
                            );
                          })}
                        </div>
                      )}
                    </section>
                  </div>
                </>
              }
            />
            <Route
              path="/index.html"
              element={<Navigate to={`/${location.search}`} replace />}
            />
            <Route
              path="/product/:productId"
              element={
                liveSelectedProduct ? (
                  <ProductDetailPage
                    key={liveSelectedProduct.id}
                    product={liveSelectedProduct}
                    allProducts={products}
                    coupons={coupons}
                    reviews={allReviews}
                    isWishlisted={wishlistIds.has(liveSelectedProduct.id)}
                    wishlistIds={wishlistIds}
                    onToggleWishlist={handleToggleWishlist}
                    onAddToBag={handleAddToBag}
                    onBuyNow={handleAddAndGoToCheckout}
                    onOpenBag={() => setBagOpen(true)}
                    onSelectProduct={handleOpenProductPage}
                    onNavigateHome={(category = 'all') => {
                      handleSelectCategory(category);
                    }}
                  />
                ) : isSelectedProductLoading ? (
                  <div className="max-w-7xl mx-auto px-4 py-10">
                    <div className="bg-white border border-gray-200 rounded-xl p-6 animate-pulse space-y-4">
                      <div className="aspect-[4/4.6] max-w-md mx-auto bg-gray-200 rounded-lg" />
                      <div className="h-5 w-2/3 bg-gray-200 rounded" />
                      <div className="h-6 w-1/3 bg-gray-200 rounded" />
                    </div>
                  </div>
                ) : (
                  <section className="max-w-lg mx-auto px-4 py-16 text-center space-y-4">
                    <h1 className="text-xl font-bold text-gray-900">
                      Dress Not Found
                    </h1>
                    <p className="text-sm text-gray-600">
                      This item may no longer be available in our catalog.
                    </p>
                    <a
                      href="/"
                      onClick={(e) => {
                        e.preventDefault();
                        handleNavigate('storefront');
                      }}
                      className="inline-block px-5 py-2.5 text-sm font-bold text-white bg-[#9f2089] hover:bg-[#821970] rounded-md cursor-pointer"
                    >
                      Browse All Dresses
                    </a>
                  </section>
                )
              }
            />
            <Route
              path="/checkout"
              element={
                <CheckoutPage
                  user={user}
                  items={liveBagItems}
                  products={products}
                  coupons={coupons}
                  onUpdateQuantity={handleUpdateQuantity}
                  onRemoveItem={handleRemoveItem}
                  onClearBag={() => setBagItems([])}
                  onBackToStore={() => handleNavigate('storefront')}
                  onViewOrders={() => handleNavigate('orders')}
                  onRequestAuth={(mode = 'login') => {
                    setAuthModalMode(mode);
                    setAuthCloseOnSuccess(true);
                    setAuthModalOpen(true);
                  }}
                />
              }
            />
            <Route
              path="/orders"
              element={
                <section className="max-w-4xl mx-auto px-3 sm:px-6 lg:px-8 py-8 space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-200 pb-4">
                    <div>
                      <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900">
                        My Order History
                      </h1>
                      <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
                        {user
                          ? `Lifetime orders for ${user.email}`
                          : 'View orders on this device or sign in for lifetime history'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleNavigate('storefront')}
                      className="px-4 py-2 text-xs sm:text-sm font-semibold text-[#9f2089] border border-[#9f2089] hover:bg-[#fdf2fa] rounded-md w-fit cursor-pointer"
                    >
                      Continue Shopping
                    </button>
                  </div>
                  <OrderHistoryList
                    user={user}
                    onRequestLogin={() => setAuthModalOpen(true)}
                    onStartShopping={() => handleNavigate('storefront')}
                  />
                </section>
              }
            />
            <Route
              path="/admin"
              element={
                <AdminPanel
                  user={user}
                  authReady={authReady}
                  categories={categories}
                  banners={allBanners.length > 0 ? allBanners : banners}
                  products={products}
                  coupons={coupons}
                  reviews={allReviews}
                  onBackToStore={() => handleNavigate('storefront')}
                />
              }
            />
            <Route
              path="*"
              element={
                <section className="max-w-xl mx-auto px-4 py-16 text-center space-y-5">
                  <div className="bg-white border border-gray-200 rounded-2xl p-8 sm:p-10 shadow-xs space-y-4">
                    <p className="text-xs font-extrabold uppercase tracking-widest text-[#9f2089]">
                      Error 404
                    </p>
                    <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900">
                      Page Not Found
                    </h1>
                    <p className="text-sm text-gray-600 leading-relaxed">
                      The page you requested does not exist or may have been
                      moved. Explore our curated women&apos;s Kurtis, Sarees,
                      Gowns, and festive dresses.
                    </p>
                    <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
                      <a
                        href="/"
                        onClick={(e) => {
                          e.preventDefault();
                          handleResetFilters();
                          handleNavigate('storefront');
                        }}
                        className="inline-block px-5 py-2.5 text-sm font-bold text-white bg-[#9f2089] hover:bg-[#821970] rounded-md transition-colors cursor-pointer"
                      >
                        Back to Home Storefront
                      </a>
                    </div>
                  </div>
                </section>
              }
            />
          </Routes>
        </Suspense>
      </main>

      <footer className="border-t border-gray-200 bg-white pt-10 pb-7">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pb-8 border-b border-gray-200">
            {/* Brand & Customer Care */}
            <div className="space-y-3">
              <button
                type="button"
                onClick={() => {
                  handleResetFilters();
                  handleNavigate('storefront');
                }}
                className="text-lg font-extrabold tracking-tight text-[#9f2089] cursor-pointer text-left"
              >
                KAJU COLLECTION
              </button>
              <p className="text-xs text-gray-600 leading-relaxed">
                Curated women&apos;s ethnic and western wear delivered across
                India with transparent pricing, Cash on Delivery, and UPI
                checkout.
              </p>
              <div className="space-y-1.5 pt-1 text-xs text-gray-600">
                <a
                  href="mailto:kajucollection0@gmail.com"
                  className="flex items-center gap-2 text-gray-700 hover:text-[#9f2089] transition-colors break-all"
                >
                  <Mail className="w-3.5 h-3.5 text-[#9f2089] shrink-0" aria-hidden="true" />
                  <span>kajucollection0@gmail.com</span>
                </a>
                <p className="text-[11px] text-gray-500">
                  Customer Support: Mon – Sat, 10:00 AM – 7:00 PM IST
                </p>
              </div>
            </div>

            {/* Quick Shop & Account Links */}
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-gray-900">
                Shop &amp; Account
              </h3>
              <ul className="space-y-2 text-xs text-gray-600">
                <li>
                  <a
                    href="/"
                    onClick={(e) => {
                      e.preventDefault();
                      handleResetFilters();
                      handleNavigate('storefront');
                    }}
                    className="hover:text-[#9f2089] hover:underline transition-colors cursor-pointer"
                  >
                    All Women&apos;s Dresses
                  </a>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setAuthModalOpen(true)}
                    className="hover:text-[#9f2089] hover:underline transition-colors cursor-pointer"
                  >
                    My Account
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleNavigate('orders')}
                    className="hover:text-[#9f2089] hover:underline transition-colors cursor-pointer"
                  >
                    My Orders &amp; Tracking
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setWishlistOpen(true)}
                    className="hover:text-[#9f2089] hover:underline transition-colors cursor-pointer"
                  >
                    Saved Wishlist
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setBagOpen(true)}
                    className="hover:text-[#9f2089] hover:underline transition-colors cursor-pointer"
                  >
                    Shopping Cart
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setStoreSharePayload(buildStoreSharePayload())}
                    className="inline-flex items-center gap-1.5 font-semibold text-[#9f2089] hover:underline transition-colors cursor-pointer"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span>Share Store on Social Media</span>
                  </button>
                </li>
              </ul>
            </div>

            {/* Legal & Store Policies */}
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-gray-900">
                Customer Policies
              </h3>
              <ul className="space-y-2 text-xs text-gray-600">
                <li>
                  <button
                    type="button"
                    onClick={() => setActivePolicy('privacy')}
                    className="hover:text-[#9f2089] hover:underline transition-colors cursor-pointer"
                  >
                    Privacy Policy
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setActivePolicy('terms')}
                    className="hover:text-[#9f2089] hover:underline transition-colors cursor-pointer"
                  >
                    Terms &amp; Conditions
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setActivePolicy('returns')}
                    className="hover:text-[#9f2089] hover:underline transition-colors cursor-pointer"
                  >
                    Return, Refund &amp; Exchange Policy
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setActivePolicy('shipping')}
                    className="hover:text-[#9f2089] hover:underline transition-colors cursor-pointer"
                  >
                    Shipping &amp; Delivery Policy
                  </button>
                </li>
              </ul>
            </div>

            {/* Payments & Delivery Promise */}
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-gray-900">
                Payments &amp; Assurance
              </h3>
              <ul className="space-y-2 text-xs text-gray-600">
                <li>Cash on Delivery (COD) Available</li>
                <li>Instant UPI Payments Accepted</li>
                <li>Free Delivery Across All India PIN Codes</li>
                <li>7-Day Easy Returns &amp; Size Exchanges</li>
                <li>Quality-Checked Apparel Dispatch</li>
              </ul>
            </div>
          </div>

          {/* Bottom Copyright & Inline Policy Strip */}
          <div className="pt-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-gray-500">
            <span>
              © {new Date().getFullYear()} KAJU COLLECTION. All rights reserved.
            </span>
            <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
              <button
                type="button"
                onClick={() => setActivePolicy('privacy')}
                className="hover:text-[#9f2089] hover:underline cursor-pointer"
              >
                Privacy Policy
              </button>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => setActivePolicy('terms')}
                className="hover:text-[#9f2089] hover:underline cursor-pointer"
              >
                Terms &amp; Conditions
              </button>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => setActivePolicy('returns')}
                className="hover:text-[#9f2089] hover:underline cursor-pointer"
              >
                Returns
              </button>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => setActivePolicy('shipping')}
                className="hover:text-[#9f2089] hover:underline cursor-pointer"
              >
                Shipping
              </button>
            </div>
          </div>

          {/* Bottom Developer Attribution */}
          <div className="mt-5 pt-4 border-t border-gray-100 flex items-center justify-center">
            <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-xs text-gray-500 text-center">
              <span>Developed by</span>
              <a
                href="https://codeweavetechnology.blogspot.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-1.5 px-2 py-1 rounded-md font-semibold text-gray-700 hover:text-[#9f2089] hover:bg-[#fdf2fa] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9f2089]"
              >
                {!footerLogoFailed ? (
                  <img
                    src="https://i.postimg.cc/XY6j7ScQ/Chat-GPTImage-Jun1202609-32-48PM.png"
                    alt="Codeweave Technology logo"
                    width={20}
                    height={20}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    onError={() => setFooterLogoFailed(true)}
                    className="w-5 h-5 rounded-full object-cover border border-gray-200 group-hover:border-[#f2c6ea] shrink-0 transition-colors"
                  />
                ) : (
                  <span
                    aria-hidden="true"
                    className="w-5 h-5 rounded-full bg-[#fdf2fa] border border-[#f2c6ea] text-[#9f2089] text-[9px] font-bold flex items-center justify-center shrink-0"
                  >
                    CT
                  </span>
                )}
                <span>Codeweave Technology</span>
              </a>
            </div>
          </div>
        </div>
      </footer>

      <Suspense fallback={null}>
        {authModalOpen && (
          <AuthModal
            isOpen={authModalOpen}
            onClose={() => {
              setAuthModalOpen(false);
              setAuthCloseOnSuccess(false);
            }}
            user={user}
            initialTab="auth"
            initialMode={authModalMode}
            closeOnAuthSuccess={authCloseOnSuccess}
            onOpenAdminPanel={() => handleNavigate('admin')}
            onOpenOrderHistory={() => handleNavigate('orders')}
            onSignOut={handleGlobalLogout}
            onProfileUpdated={() => setProfileVersion((v) => v + 1)}
          />
        )}

        {liveQuickViewProduct && (
          <ProductQuickViewModal
            product={liveQuickViewProduct}
            reviews={allReviews}
            isWishlisted={wishlistIds.has(liveQuickViewProduct.id)}
            onClose={() => setQuickViewProduct(null)}
            onToggleWishlist={handleToggleWishlist}
            onAddToBag={handleAddAndGoToCheckout}
            onBuyNow={handleAddAndGoToCheckout}
          />
        )}

        {activePolicy && (
          <PolicyModal
            activePolicy={activePolicy}
            onSelectPolicy={setActivePolicy}
            onClose={() => setActivePolicy(null)}
          />
        )}

        {storeSharePayload && (
          <ShareSheetModal
            payload={storeSharePayload}
            onClose={() => setStoreSharePayload(null)}
          />
        )}
      </Suspense>

      <WishlistDrawer
        isOpen={wishlistOpen}
        onClose={() => setWishlistOpen(false)}
        items={liveWishlistItems}
        onRemoveFromWishlist={(id) =>
          setWishlistItems((prev) => prev.filter((item) => item.id !== id))
        }
        onMoveToBag={handleMoveWishlistToBag}
        onRequestSize={(p) =>
          setSizePromptState({ product: p, fromWishlist: true })
        }
      />

      <ShoppingBagDrawer
        isOpen={bagOpen}
        onClose={() => setBagOpen(false)}
        items={liveBagItems}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onProceedToCheckout={() => {
          setBagOpen(false);
          handleNavigate('checkout');
        }}
      />

      <SizeSelectModal
        product={sizePromptState?.product ?? null}
        onClose={() => setSizePromptState(null)}
        onConfirmSize={handleConfirmSizePrompt}
      />

      {/* Live Notifications (Admin Incoming Orders + Customer Delivery Updates) */}
      {(adminOrderAlerts.length > 0 || orderNotifications.length > 0) && (
        <aside
          aria-live="assertive"
          aria-label="Order notifications"
          className={`fixed right-4 z-50 w-[calc(100vw-2rem)] max-w-sm space-y-2.5 ${
            currentView === 'product'
              ? 'bottom-[calc(4.75rem+env(safe-area-inset-bottom))] md:bottom-[max(1rem,env(safe-area-inset-bottom))]'
              : 'bottom-[max(1rem,env(safe-area-inset-bottom))]'
          }`}
        >
          {adminOrderAlerts.map((alert) => (
            <div
              key={alert.id}
              role="alert"
              className="bg-white rounded-xl shadow-xl border-2 border-[#9f2089] p-4 space-y-2.5"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-8 h-8 rounded-full bg-[#fdf2fa] text-[#9f2089] flex items-center justify-center shrink-0 animate-pulse">
                    <BellRing className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#9f2089]">
                      New Order Received
                    </p>
                    <p className="text-xs font-extrabold text-gray-900 truncate">
                      Order #{formatOrderDisplayId(alert.orderId)} ·{' '}
                      {formatINR(alert.totalAmount)}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => dismissAdminOrderAlert(alert.id)}
                  aria-label="Dismiss new order alert"
                  className="p-1 text-gray-400 hover:text-gray-700 rounded cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <p className="text-xs text-gray-700 leading-relaxed">
                <span className="font-semibold text-gray-900">
                  {alert.customerName}
                </span>{' '}
                placed an order for {alert.itemCount}{' '}
                {alert.itemCount === 1 ? 'item' : 'items'} ({alert.paymentMode}
                ).
              </p>

              <div className="flex flex-wrap items-center gap-2 pt-0.5">
                <button
                  type="button"
                  onClick={() => {
                    dismissAdminOrderAlert(alert.id);
                    handleNavigate('admin');
                  }}
                  className="px-3.5 py-1.5 text-xs font-bold text-white bg-[#9f2089] hover:bg-[#821970] rounded-md transition-colors cursor-pointer"
                >
                  Open Orders
                </button>
                <button
                  type="button"
                  onClick={() => dismissAdminOrderAlert(alert.id)}
                  className="px-3 py-1.5 text-xs font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md transition-colors cursor-pointer"
                >
                  Dismiss
                </button>
              </div>
            </div>
          ))}

          {orderNotifications.map((notif) => {
            const isRejected = notif.status === 'Rejected';
            const isShipped = notif.status === 'Shipped';
            const isPositive =
              notif.status === 'Accepted' || notif.status === 'Delivered';

            return (
              <div
                key={notif.id}
                role="status"
                className={`bg-white rounded-xl shadow-lg border p-4 space-y-2.5 ${
                  isRejected
                    ? 'border-red-300'
                    : isPositive
                      ? 'border-emerald-300'
                      : 'border-[#f2c6ea]'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${
                        isRejected
                          ? 'bg-red-50 text-red-600'
                          : isPositive
                            ? 'bg-emerald-50 text-[#038D63]'
                            : 'bg-[#fdf2fa] text-[#9f2089]'
                      }`}
                    >
                      {isRejected ? (
                        <XCircle className="w-4 h-4" aria-hidden="true" />
                      ) : isShipped ? (
                        <Truck className="w-4 h-4" aria-hidden="true" />
                      ) : isPositive ? (
                        <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                      ) : (
                        <Bell className="w-4 h-4" aria-hidden="true" />
                      )}
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-extrabold text-gray-900 truncate">
                        Order #{formatOrderDisplayId(notif.orderId)} ·{' '}
                        {notif.status}
                      </p>
                      <p className="text-[11px] text-gray-500">
                        Delivery History Update
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => dismissOrderNotification(notif.id)}
                    aria-label="Dismiss notification"
                    className="p-1 text-gray-400 hover:text-gray-700 rounded cursor-pointer shrink-0"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>

                <p className="text-xs text-gray-700 leading-relaxed">
                  {notif.message}
                </p>

                <div className="flex flex-wrap items-center gap-2 pt-0.5">
                  <button
                    type="button"
                    onClick={() => {
                      dismissOrderNotification(notif.id);
                      handleNavigate('orders');
                    }}
                    className="px-3 py-1.5 text-xs font-bold text-white bg-[#9f2089] hover:bg-[#821970] rounded-md transition-colors cursor-pointer"
                  >
                    View Order
                  </button>
                  {notif.trackingUrl && (
                    <a
                      href={notif.trackingUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold text-[#9f2089] bg-[#fdf2fa] border border-[#f2c6ea] hover:bg-[#fae6f5] rounded-md transition-colors"
                    >
                      <span>Track Courier</span>
                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </aside>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <StorefrontApp />
      </BrowserRouter>
    </ErrorBoundary>
  );
}
