import { ChangeEvent, FormEvent, useEffect, useRef, useState } from 'react';
import {
  GoogleAuthProvider,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import {
  Bell,
  BellRing,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  ExternalLink,
  FileText,
  FolderPlus,
  Image as ImageIcon,
  Link2,
  Lock,
  Package,
  Pencil,
  Plus,
  ShieldAlert,
  Sparkles,
  Store,
  Tag,
  Trash2,
  Truck,
  Upload,
  Volume2,
  VolumeX,
  X,
  XCircle,
} from 'lucide-react';
import {
  ADMIN_EMAIL,
  auth,
  buildFirestoreErrorInfo,
  db,
  FIREBASE_PROJECT_ID,
  isAdminUser,
  isUnverifiedAdminEmail,
  OperationType,
} from '../firebase';
import {
  Banner,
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
} from '../types';
import {
  calculateDiscountPercent,
  compressImageFileToDataUrl,
  formatINR,
  formatOrderDisplayId,
  getBannerImages,
  getOrderInvoiceNumber,
  getOrderLabelNumber,
  getProductImages,
  getProductSizes,
  isProductOutOfStock,
  isSafeHttpUrl,
  isSafeImageUrl,
  normalizeTrackingUrl,
  sanitizeMultilineText,
  sanitizePlainText,
} from '../utils/format';
import {
  downloadShippingLabelPdf,
  downloadTaxInvoicePdf,
} from '../utils/pdfDocuments';
import {
  getAdminAlertEnabled,
  setAdminAlertEnabled,
  triggerAdminNewOrderAlert,
  unlockAdminAudio,
} from '../utils/adminAlerts';
import latestFirestoreRules from '../../firestore.rules?raw';
import { ResilientImage } from './ResilientImage';

type AdminSection = 'orders' | 'edit_store';
type EditStoreTab = 'products' | 'categories' | 'banners' | 'coupons';

interface AdminPanelProps {
  user: User | null;
  authReady: boolean;
  categories: Category[];
  banners: Banner[];
  products: Product[];
  coupons: Coupon[];
  reviews?: ProductReview[];
  onBackToStore: () => void;
}

export function AdminPanel({
  user,
  authReady,
  categories,
  banners,
  products,
  coupons,
  reviews = [],
  onBackToStore,
}: AdminPanelProps) {
  const [adminSection, setAdminSection] = useState<AdminSection>('orders');
  const [activeTab, setActiveTab] = useState<EditStoreTab>('products');
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [rulesSyncNeeded, setRulesSyncNeeded] = useState(false);
  const [copiedRules, setCopiedRules] = useState(false);
  const [showFirebaseSetup, setShowFirebaseSetup] = useState(false);
  const [copiedCurrentDomain, setCopiedCurrentDomain] = useState(false);

  // Inline Login form if user is not signed in
  const [loginEmail, setLoginEmail] = useState(ADMIN_EMAIL);
  const [loginPassword, setLoginPassword] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [adminUnauthorizedDomain, setAdminUnauthorizedDomain] = useState<
    string | null
  >(null);
  const [adminCopiedDomain, setAdminCopiedDomain] = useState(false);
  const [resetEmailSent, setResetEmailSent] = useState<string | null>(null);
  const [adminFailedAttempts, setAdminFailedAttempts] = useState(0);
  const [adminLockoutUntil, setAdminLockoutUntil] = useState<number>(0);
  const [adminLockoutSeconds, setAdminLockoutSeconds] = useState<number>(0);
  const [verificationBusy, setVerificationBusy] = useState(false);
  const [verificationMessage, setVerificationMessage] = useState<string | null>(
    null
  );
  const [alertSoundEnabled, setAlertSoundEnabled] = useState<boolean>(() =>
    getAdminAlertEnabled()
  );
  const [notifPermission, setNotifPermission] = useState<
    NotificationPermission | 'unsupported'
  >(() => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      return 'unsupported';
    }
    return window.Notification.permission;
  });

  useEffect(() => {
    if (adminLockoutUntil <= Date.now()) {
      setAdminLockoutSeconds(0);
      return;
    }
    const tick = () => {
      const remaining = Math.ceil((adminLockoutUntil - Date.now()) / 1000);
      if (remaining <= 0) {
        setAdminLockoutSeconds(0);
        setAdminLockoutUntil(0);
      } else {
        setAdminLockoutSeconds(remaining);
      }
    };
    tick();
    const interval = window.setInterval(tick, 1000);
    return () => window.clearInterval(interval);
  }, [adminLockoutUntil]);

  // Section 1: Add / Edit Category
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(
    null
  );
  const [catName, setCatName] = useState('');
  const [catImageUrl, setCatImageUrl] = useState('');
  const [uploadingCategoryImage, setUploadingCategoryImage] = useState(false);
  const catFileInputRef = useRef<HTMLInputElement | null>(null);
  const [savingCat, setSavingCat] = useState(false);

  // Section 2: Add / Edit Promotional Banner
  const [editingBannerId, setEditingBannerId] = useState<string | null>(null);
  const [bannerTitle, setBannerTitle] = useState('');
  const [bannerImageUrl, setBannerImageUrl] = useState('');
  const [bannerImages, setBannerImages] = useState<string[]>([]);
  const [uploadingBannerImages, setUploadingBannerImages] = useState(false);
  const bannerFileInputRef = useRef<HTMLInputElement | null>(null);
  const [bannerTargetCategory, setBannerTargetCategory] = useState('all');
  const [bannerActive, setBannerActive] = useState(true);
  const [savingBanner, setSavingBanner] = useState(false);

  // Section 3: Add / Edit Dress Product
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [prodCategory, setProdCategory] = useState('');
  const [prodTitle, setProdTitle] = useState('');
  const [prodOriginalPrice, setProdOriginalPrice] = useState('');
  const [prodOfferPrice, setProdOfferPrice] = useState('');
  const [prodImageUrl, setProdImageUrl] = useState('');
  const [prodImages, setProdImages] = useState<string[]>([]);
  const [uploadingImages, setUploadingImages] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [prodSizes, setProdSizes] = useState<DressSize[]>([...DRESS_SIZES]);
  const [prodSizeQuantities, setProdSizeQuantities] = useState<
    Record<DressSize, string>
  >({
    S: '',
    M: '',
    L: '',
    XL: '',
  });
  const [prodFabric, setProdFabric] = useState('');
  const [prodAboutItem, setProdAboutItem] = useState('');
  const [prodDescription, setProdDescription] = useState('');
  const [prodInStock, setProdInStock] = useState(true);
  const [savingProduct, setSavingProduct] = useState(false);

  // Catalog quick stock toggle & restock quantity prompt
  const [stockPromptProductId, setStockPromptProductId] = useState<
    string | null
  >(null);
  const [stockPromptSizeQtys, setStockPromptSizeQtys] = useState<
    Record<DressSize, string>
  >({
    S: '',
    M: '',
    L: '',
    XL: '',
  });
  const [stockPromptError, setStockPromptError] = useState<string | null>(null);
  const [updatingStockProductId, setUpdatingStockProductId] = useState<
    string | null
  >(null);

  // Section 4: Add Coupon
  const [couponCode, setCouponCode] = useState('');
  const [couponDiscount, setCouponDiscount] = useState('');
  const [couponCategory, setCouponCategory] = useState('all');
  const [couponPaymentMode, setCouponPaymentMode] =
    useState<CouponPaymentScope>('both');
  const [savingCoupon, setSavingCoupon] = useState(false);

  // Section 5: Orders Management
  const [orders, setOrders] = useState<Order[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [ordersError, setOrdersError] = useState<string | null>(null);
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);
  const [orderSectionFilter, setOrderSectionFilter] = useState<
    'All' | OrderStatus
  >('All');
  const [trackingDrafts, setTrackingDrafts] = useState<Record<string, string>>(
    {}
  );
  const [trackingErrors, setTrackingErrors] = useState<
    Record<string, string | undefined>
  >({});

  // Starter catalog action
  const [seeding, setSeeding] = useState(false);

  const authorized = isAdminUser(user);

  useEffect(() => {
    if (!prodCategory && categories.length > 0) {
      setProdCategory(categories[0].name);
    }
  }, [categories, prodCategory]);

  useEffect(() => {
    if (!authReady || !authorized) {
      setOrdersLoading(false);
      return;
    }

    setOrdersLoading(true);
    setOrdersError(null);
    const q = query(
      collection(db, 'orders'),
      orderBy('createdAt', 'desc'),
      limit(100)
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const list: Order[] = snapshot.docs.map((docSnap) => {
          const data = docSnap.data();
          const paymentMode: PaymentMode =
            data.paymentMode === 'Pay Online via UPI'
              ? 'Pay Online via UPI'
              : data.paymentMode === 'UPI'
                ? 'UPI'
                : 'Cash on Delivery';
          return {
            id: docSnap.id,
            customerName: String(data.customerName || ''),
            phoneNumber: data.phoneNumber
              ? String(data.phoneNumber)
              : undefined,
            whatsappNumber: String(data.whatsappNumber || ''),
            address: String(data.address || ''),
            houseStreet: data.houseStreet ? String(data.houseStreet) : undefined,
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
        setOrders(list);
        setOrdersLoading(false);
      },
      (err) => {
        const info = buildFirestoreErrorInfo(err, OperationType.LIST, 'orders');
        console.error('Firestore Error: ', JSON.stringify(info));
        setOrdersError(
          'Permission denied reading orders. Ensure Firestore rules grant read access to kajucollection0@gmail.com.'
        );
        setOrdersLoading(false);
      }
    );

    return unsubscribe;
  }, [authReady, authorized]);

  const getTimestampMillis = (ts: unknown): number => {
    if (!ts) return 0;
    if (typeof ts === 'number') return ts;
    if (typeof ts === 'object') {
      const maybeTs = ts as { toMillis?: () => number; seconds?: number };
      if (typeof maybeTs.toMillis === 'function') return maybeTs.toMillis();
      if (typeof maybeTs.seconds === 'number') return maybeTs.seconds * 1000;
    }
    return 0;
  };

  const syncOrderToLocalStorage = (
    orderId: string,
    patch: Partial<Order>
  ) => {
    try {
      const localKey = 'kaju_collection_local_orders_v1';
      const raw = window.localStorage.getItem(localKey);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return;
      let changed = false;
      const updated = parsed.map((o: Order) => {
        if (o && o.id === orderId) {
          changed = true;
          return { ...o, ...patch };
        }
        return o;
      });
      if (changed) {
        window.localStorage.setItem(localKey, JSON.stringify(updated));
        window.dispatchEvent(new Event('kaju-orders-updated'));
      }
    } catch {
      // Ignore storage quota issues
    }
  };

  const showFeedback = (type: 'success' | 'error', text: string) => {
    setStatusMessage({ type, text });
    window.setTimeout(() => {
      setStatusMessage((prev) => (prev?.text === text ? null : prev));
    }, 4500);
  };

  const handleInlineLogin = async (e: FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setAdminUnauthorizedDomain(null);
    setAdminCopiedDomain(false);
    setResetEmailSent(null);

    if (adminLockoutUntil > Date.now()) {
      setLoginError(
        `Too many failed attempts. Please wait ${Math.max(1, Math.ceil((adminLockoutUntil - Date.now()) / 1000))}s before trying again.`
      );
      return;
    }

    const normalizedEmail = loginEmail.trim().toLowerCase();
    if (normalizedEmail !== ADMIN_EMAIL) {
      setLoginError(
        `Only the authorized administrator account (${ADMIN_EMAIL}) can sign in here.`
      );
      return;
    }

    setLoginLoading(true);
    try {
      await signInWithEmailAndPassword(auth, normalizedEmail, loginPassword);
      setAdminFailedAttempts(0);
      setAdminLockoutUntil(0);
      setLoginPassword('');
    } catch (err: unknown) {
      const nextFails = adminFailedAttempts + 1;
      setAdminFailedAttempts(nextFails);
      if (nextFails >= 5) {
        setAdminLockoutUntil(Date.now() + 30000);
        setAdminFailedAttempts(0);
        setLoginError(
          'Too many failed administrator login attempts. Locked for 30 seconds.'
        );
      } else {
        const code =
          err && typeof err === 'object' && 'code' in err
            ? String((err as { code?: unknown }).code)
            : '';
        const msg = err instanceof Error ? err.message : 'Sign-in failed.';
        if (
          code === 'auth/invalid-credential' ||
          code === 'auth/wrong-password' ||
          msg.includes('invalid-credential')
        ) {
          setLoginError('Incorrect administrator email or password.');
        } else {
          setLoginError(msg.replace('Firebase: ', ''));
        }
      }
    } finally {
      setLoginLoading(false);
    }
  };

  const handleAdminGoogleSignIn = async () => {
    setLoginError(null);
    setAdminUnauthorizedDomain(null);
    setAdminCopiedDomain(false);
    setResetEmailSent(null);
    setLoginLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      await signInWithPopup(auth, provider);
      setAdminFailedAttempts(0);
      setAdminLockoutUntil(0);
    } catch (err: unknown) {
      const code =
        err && typeof err === 'object' && 'code' in err
          ? String((err as { code?: unknown }).code)
          : '';
      const msg = err instanceof Error ? err.message : 'Google sign-in failed.';
      if (
        code === 'auth/unauthorized-domain' ||
        msg.includes('unauthorized-domain')
      ) {
        setAdminUnauthorizedDomain(
          window.location.hostname || window.location.host
        );
        setLoginError(
          'Google Sign-In is not yet authorized on this domain. Sign in with Administrator Email & Password above, or add this domain in Firebase Console.'
        );
      } else if (
        code === 'auth/popup-closed-by-user' ||
        msg.includes('popup-closed-by-user')
      ) {
        setLoginError('Google sign-in popup was closed before finishing.');
      } else {
        setLoginError(msg.replace('Firebase: ', ''));
      }
    } finally {
      setLoginLoading(false);
    }
  };

  const handleCopyAdminDomain = async () => {
    if (!adminUnauthorizedDomain) return;
    try {
      await navigator.clipboard.writeText(adminUnauthorizedDomain);
      setAdminCopiedDomain(true);
      window.setTimeout(() => setAdminCopiedDomain(false), 2500);
    } catch {
      // Clipboard API unavailable
    }
  };

  const handleAdminForgotPassword = async () => {
    setLoginError(null);
    setResetEmailSent(null);
    const email = loginEmail.trim().toLowerCase();
    if (!email || email !== ADMIN_EMAIL) {
      setLoginError(`Enter ${ADMIN_EMAIL} to reset the administrator password.`);
      return;
    }
    setLoginLoading(true);
    try {
      await sendPasswordResetEmail(auth, email);
      setResetEmailSent(
        `Password reset email sent to ${email}. Check your inbox and spam folder.`
      );
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : 'Unable to send reset email.';
      setLoginError(msg.replace('Firebase: ', ''));
    } finally {
      setLoginLoading(false);
    }
  };

  const resetCategoryForm = () => {
    setEditingCategoryId(null);
    setCatName('');
    setCatImageUrl('');
  };

  const handleStartEditCategory = (cat: Category) => {
    setEditingCategoryId(cat.id);
    setCatName(cat.name);
    setCatImageUrl(cat.imageUrl);
    setAdminSection('edit_store');
    setActiveTab('categories');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleManualCategoryImageUpload = async (
    e: ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setUploadingCategoryImage(true);
    try {
      const compressed = await compressImageFileToDataUrl(file, 512, 0.82);
      setCatImageUrl(compressed);
      showFeedback('success', 'Category image uploaded.');
    } catch (err) {
      console.error(err);
      showFeedback('error', 'Could not process the selected category image.');
    } finally {
      setUploadingCategoryImage(false);
    }
  };

  const handleSaveCategory = async (e: FormEvent) => {
    e.preventDefault();
    const name = sanitizePlainText(catName, 80);
    const imageUrl = catImageUrl.trim();
    if (!name || !imageUrl) {
      showFeedback(
        'error',
        'Please enter a category name and add a category image (URL or upload).'
      );
      return;
    }
    if (!isSafeImageUrl(imageUrl)) {
      showFeedback(
        'error',
        'Please provide a valid HTTPS/HTTP image URL or upload a PNG/JPG/WebP image.'
      );
      return;
    }

    setSavingCat(true);
    try {
      if (editingCategoryId) {
        await updateDoc(doc(db, 'categories', editingCategoryId), {
          name,
          imageUrl,
        });
        resetCategoryForm();
        showFeedback('success', `Category "${name}" updated.`);
      } else {
        await addDoc(collection(db, 'categories'), {
          name,
          imageUrl,
          createdAt: serverTimestamp(),
        });
        resetCategoryForm();
        showFeedback('success', `Category "${name}" added.`);
      }
    } catch (err) {
      console.error(
        'Firestore Error: ',
        JSON.stringify(
          buildFirestoreErrorInfo(
            err,
            editingCategoryId ? OperationType.UPDATE : OperationType.CREATE,
            editingCategoryId
              ? `categories/${editingCategoryId}`
              : 'categories'
          )
        )
      );
      showFeedback(
        'error',
        'Could not save category. Check Firestore write permissions.'
      );
    } finally {
      setSavingCat(false);
    }
  };

  const resetBannerForm = () => {
    setEditingBannerId(null);
    setBannerTitle('');
    setBannerImageUrl('');
    setBannerImages([]);
    setBannerTargetCategory('all');
    setBannerActive(true);
  };

  const handleStartEditBanner = (banner: Banner) => {
    setEditingBannerId(banner.id);
    setBannerTitle(banner.title);
    setBannerImages(getBannerImages(banner));
    setBannerImageUrl('');
    setBannerTargetCategory(banner.targetCategory || 'all');
    setBannerActive(banner.active);
    setAdminSection('edit_store');
    setActiveTab('banners');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddBannerImageUrl = () => {
    const trimmed = bannerImageUrl.trim();
    if (!trimmed) return;
    if (bannerImages.length >= 4) {
      showFeedback('error', 'Maximum 4 images allowed per banner.');
      return;
    }
    setBannerImages((prev) => [...prev, trimmed].slice(0, 4));
    setBannerImageUrl('');
  };

  const handleManualBannerImageUpload = async (
    e: ChangeEvent<HTMLInputElement>
  ) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (files.length === 0) return;

    const remainingSlots = 4 - bannerImages.length;
    if (remainingSlots <= 0) {
      showFeedback('error', 'Maximum 4 images allowed per banner.');
      return;
    }

    const selectedFiles = files.slice(0, remainingSlots);
    setUploadingBannerImages(true);
    try {
      const compressed = await Promise.all(
        selectedFiles.map((file) => compressImageFileToDataUrl(file, 1280, 0.8))
      );
      setBannerImages((prev) => [...prev, ...compressed].slice(0, 4));
      if (files.length > remainingSlots) {
        showFeedback(
          'error',
          `Only ${remainingSlots} image slot(s) remained (max 4 per banner).`
        );
      } else {
        showFeedback(
          'success',
          `Added ${compressed.length} banner image${compressed.length > 1 ? 's' : ''}.`
        );
      }
    } catch (err) {
      console.error(err);
      showFeedback('error', 'Could not process one or more selected images.');
    } finally {
      setUploadingBannerImages(false);
    }
  };

  const handleRemoveBannerImage = (index: number) => {
    setBannerImages((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSetPrimaryBannerImage = (index: number) => {
    setBannerImages((prev) => {
      if (index <= 0 || index >= prev.length) return prev;
      const next = [...prev];
      const [picked] = next.splice(index, 1);
      return [picked, ...next];
    });
  };

  const handleSaveBanner = async (e: FormEvent) => {
    e.preventDefault();
    const title = sanitizePlainText(bannerTitle, 150);
    const pendingUrl = bannerImageUrl.trim();
    const finalImages = (
      pendingUrl && bannerImages.length < 4
        ? [...bannerImages, pendingUrl].slice(0, 4)
        : bannerImages.slice(0, 4)
    ).filter((img) => isSafeImageUrl(img));

    if (!title || finalImages.length === 0) {
      showFeedback(
        'error',
        'Please enter a banner title and add at least 1 valid banner image.'
      );
      return;
    }

    setSavingBanner(true);
    try {
      if (editingBannerId) {
        await updateDoc(doc(db, 'banners', editingBannerId), {
          title,
          imageUrl: finalImages[0],
          imageUrls: finalImages,
          targetCategory: bannerTargetCategory || 'all',
          active: bannerActive,
        });
        resetBannerForm();
        showFeedback('success', `Banner "${title}" updated.`);
      } else {
        await addDoc(collection(db, 'banners'), {
          title,
          imageUrl: finalImages[0],
          imageUrls: finalImages,
          targetCategory: bannerTargetCategory || 'all',
          active: bannerActive,
          createdAt: serverTimestamp(),
        });
        resetBannerForm();
        showFeedback('success', `Banner "${title}" saved.`);
      }
    } catch (err) {
      console.error(
        'Firestore Error: ',
        JSON.stringify(
          buildFirestoreErrorInfo(
            err,
            editingBannerId ? OperationType.UPDATE : OperationType.CREATE,
            editingBannerId ? `banners/${editingBannerId}` : 'banners'
          )
        )
      );
      showFeedback(
        'error',
        'Could not save banner. Check Firestore write permissions.'
      );
    } finally {
      setSavingBanner(false);
    }
  };

  const handleToggleBannerActive = async (banner: Banner) => {
    try {
      await updateDoc(doc(db, 'banners', banner.id), {
        active: !banner.active,
      });
      showFeedback(
        'success',
        `Banner "${banner.title}" marked ${!banner.active ? 'active' : 'inactive'}.`
      );
    } catch (err) {
      console.error(
        'Firestore Error: ',
        JSON.stringify(
          buildFirestoreErrorInfo(
            err,
            OperationType.UPDATE,
            `banners/${banner.id}`
          )
        )
      );
      showFeedback('error', 'Failed to update banner visibility.');
    }
  };

  const computedTotalStock = prodInStock
    ? prodSizes.reduce((sum, size) => {
        const val = Math.floor(Number(prodSizeQuantities[size]));
        return Number.isFinite(val) && val > 0 ? sum + val : sum;
      }, 0)
    : 0;

  const resetProductForm = () => {
    setEditingProductId(null);
    setProdTitle('');
    setProdOriginalPrice('');
    setProdOfferPrice('');
    setProdImageUrl('');
    setProdImages([]);
    setProdSizes([...DRESS_SIZES]);
    setProdSizeQuantities({ S: '', M: '', L: '', XL: '' });
    setProdFabric('');
    setProdAboutItem('');
    setProdDescription('');
    setProdInStock(true);
    setProdCategory(categories[0]?.name || '');
  };

  const handleStartEditProduct = (product: Product) => {
    const outOfStock = isProductOutOfStock(product);
    const sizes = getProductSizes(product);
    setEditingProductId(product.id);
    setProdCategory(product.category);
    setProdTitle(product.title);
    setProdOriginalPrice(String(product.originalPrice));
    setProdOfferPrice(String(product.offerPrice));
    const existingImages = getProductImages(product);
    setProdImages(existingImages);
    setProdImageUrl('');
    setProdSizes(sizes);

    const nextQuantities: Record<DressSize, string> = {
      S: '',
      M: '',
      L: '',
      XL: '',
    };
    if (!outOfStock) {
      if (product.sizeQuantities) {
        for (const s of sizes) {
          const val = product.sizeQuantities[s];
          if (typeof val === 'number' && val > 0) {
            nextQuantities[s] = String(Math.floor(val));
          }
        }
      } else {
        const total =
          typeof product.stockQuantity === 'number' && product.stockQuantity > 0
            ? Math.floor(product.stockQuantity)
            : 10;
        const base = Math.floor(total / Math.max(1, sizes.length));
        const rem = total % Math.max(1, sizes.length);
        sizes.forEach((s, idx) => {
          const portion = base + (idx < rem ? 1 : 0);
          nextQuantities[s] = portion > 0 ? String(portion) : '1';
        });
      }
    }
    setProdSizeQuantities(nextQuantities);
    setProdFabric(product.fabric || '');
    setProdAboutItem(product.aboutItem || '');
    setProdDescription(product.description || '');
    setProdInStock(!outOfStock);
    setAdminSection('edit_store');
    setActiveTab('products');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleProductSize = (size: DressSize) => {
    setProdSizes((prev) => {
      const next = prev.includes(size)
        ? prev.filter((s) => s !== size)
        : [...prev, size];
      return DRESS_SIZES.filter((s) => next.includes(s));
    });
  };

  const handleAddImageUrl = () => {
    const trimmed = prodImageUrl.trim();
    if (!trimmed) return;
    if (prodImages.length >= 4) {
      showFeedback('error', 'Maximum 4 images allowed per dress.');
      return;
    }
    setProdImages((prev) => [...prev, trimmed].slice(0, 4));
    setProdImageUrl('');
  };

  const handleManualImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (files.length === 0) return;

    const remainingSlots = 4 - prodImages.length;
    if (remainingSlots <= 0) {
      showFeedback('error', 'Maximum 4 images allowed per dress.');
      return;
    }

    const selectedFiles = files.slice(0, remainingSlots);
    setUploadingImages(true);
    try {
      const compressed = await Promise.all(
        selectedFiles.map((file) => compressImageFileToDataUrl(file))
      );
      setProdImages((prev) => [...prev, ...compressed].slice(0, 4));
      if (files.length > remainingSlots) {
        showFeedback(
          'error',
          `Only ${remainingSlots} image slot(s) remained (max 4 per dress).`
        );
      } else {
        showFeedback(
          'success',
          `Added ${compressed.length} image${compressed.length > 1 ? 's' : ''}.`
        );
      }
    } catch (err) {
      console.error(err);
      showFeedback('error', 'Could not process one or more selected images.');
    } finally {
      setUploadingImages(false);
    }
  };

  const handleRemoveProductImage = (index: number) => {
    setProdImages((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSetPrimaryProductImage = (index: number) => {
    setProdImages((prev) => {
      if (index <= 0 || index >= prev.length) return prev;
      const chosen = prev[index];
      const rest = prev.filter((_, idx) => idx !== index);
      return [chosen, ...rest];
    });
  };

  const handleSaveProduct = async (e: FormEvent) => {
    e.preventDefault();
    const title = sanitizePlainText(prodTitle, 160);
    const category = sanitizePlainText(prodCategory, 80);
    const pendingUrl = prodImageUrl
      .trim()
      .replace(/^https?:\/\//i, (m) => m.toLowerCase());
    const finalImages = [
      ...prodImages.map((img) =>
        img.trim().replace(/^https?:\/\//i, (m) => m.toLowerCase())
      ),
      ...(pendingUrl && prodImages.length < 4 ? [pendingUrl] : []),
    ]
      .slice(0, 4)
      .filter((img) => isSafeImageUrl(img));

    const orderedSizes = DRESS_SIZES.filter((s) => prodSizes.includes(s));
    const fabric = sanitizePlainText(prodFabric, 160);
    const aboutItem = sanitizeMultilineText(prodAboutItem, 1500);
    const description = sanitizeMultilineText(prodDescription, 1200);
    const originalPrice = Math.round(Number(prodOriginalPrice));
    const offerPrice = Math.round(Number(prodOfferPrice));

    if (!category || !title) {
      showFeedback(
        'error',
        'Category and Dress Title are mandatory fields.'
      );
      return;
    }
    if (
      !prodOriginalPrice.trim() ||
      !prodOfferPrice.trim() ||
      !Number.isFinite(originalPrice) ||
      !Number.isFinite(offerPrice) ||
      originalPrice <= 0 ||
      offerPrice <= 0 ||
      originalPrice > 500000
    ) {
      showFeedback(
        'error',
        'Original Price (₹) and Offer Price (₹) are mandatory valid positive numbers.'
      );
      return;
    }
    if (offerPrice > originalPrice) {
      showFeedback(
        'error',
        'Offer price cannot be higher than the Original Price.'
      );
      return;
    }

    const realReviewsForEdited = editingProductId
      ? reviews.filter((r) => r.productId === editingProductId)
      : [];
    const rating =
      realReviewsForEdited.length > 0
        ? Math.round(
            (realReviewsForEdited.reduce(
              (sum, r) => sum + (Number(r.rating) || 0),
              0
            ) /
              realReviewsForEdited.length) *
              10
          ) / 10
        : 0;

    if (orderedSizes.length === 0) {
      showFeedback(
        'error',
        'Please select at least one available size (S, M, L, or XL).'
      );
      return;
    }
    if (finalImages.length === 0) {
      showFeedback(
        'error',
        'Please add at least 1 valid dress image (URL or manual upload).'
      );
      return;
    }
    if (!fabric) {
      showFeedback('error', 'Fabric / Material is a mandatory field.');
      return;
    }
    if (!aboutItem) {
      showFeedback('error', 'About this item is a mandatory field.');
      return;
    }
    if (!description) {
      showFeedback(
        'error',
        'Description & Styling Notes is a mandatory field.'
      );
      return;
    }

    const finalSizeQuantities: Record<DressSize, number> = {
      S: 0,
      M: 0,
      L: 0,
      XL: 0,
    };

    if (prodInStock) {
      for (const size of orderedSizes) {
        const rawQty = prodSizeQuantities[size].trim();
        const parsedQty = Math.floor(Number(rawQty));
        if (
          !rawQty ||
          !Number.isFinite(parsedQty) ||
          parsedQty < 1 ||
          parsedQty > 100000
        ) {
          showFeedback(
            'error',
            `Please enter a mandatory valid quantity (1 or more) for size ${size}.`
          );
          document.getElementById(`prod-size-qty-${size}`)?.focus();
          return;
        }
        finalSizeQuantities[size] = parsedQty;
      }
    }

    const totalStockQuantity = orderedSizes.reduce(
      (sum, size) => sum + finalSizeQuantities[size],
      0
    );

    setSavingProduct(true);
    try {
      const payload = {
        category,
        title,
        originalPrice,
        offerPrice,
        rating,
        imageUrl: finalImages[0],
        imageUrls: finalImages,
        sizes: orderedSizes,
        sizeQuantities: finalSizeQuantities,
        fabric,
        aboutItem,
        description,
        inStock: prodInStock && totalStockQuantity > 0,
        stockQuantity: prodInStock ? totalStockQuantity : 0,
      };

      if (editingProductId) {
        await updateDoc(doc(db, 'products', editingProductId), payload);
        showFeedback('success', `Dress "${title}" updated.`);
      } else {
        await addDoc(collection(db, 'products'), {
          ...payload,
          createdAt: serverTimestamp(),
        });
        showFeedback('success', `Dress "${title}" published to storefront.`);
      }
      setRulesSyncNeeded(false);
      resetProductForm();
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : String(err);
      const errCode =
        err && typeof err === 'object' && 'code' in err
          ? String((err as { code?: unknown }).code)
          : '';
      const isPermDenied =
        errCode === 'permission-denied' ||
        /permission|insufficient permissions/i.test(errMsg);
      if (isPermDenied) {
        setRulesSyncNeeded(true);
      }
      console.error(
        'Firestore Error: ',
        JSON.stringify(
          buildFirestoreErrorInfo(
            err,
            editingProductId ? OperationType.UPDATE : OperationType.CREATE,
            editingProductId ? `products/${editingProductId}` : 'products'
          )
        )
      );
      showFeedback(
        'error',
        isPermDenied
          ? 'Blocked by Firestore Rules. Click "Copy Latest Firestore Rules" above and publish them in Firebase Console.'
          : 'Could not save dress product. Check Firestore write permissions.'
      );
    } finally {
      setSavingProduct(false);
    }
  };

  const handleMarkProductOutOfStock = async (product: Product) => {
    setUpdatingStockProductId(product.id);
    if (stockPromptProductId === product.id) {
      setStockPromptProductId(null);
      setStockPromptSizeQtys({ S: '', M: '', L: '', XL: '' });
      setStockPromptError(null);
    }
    try {
      await updateDoc(doc(db, 'products', product.id), {
        inStock: false,
        stockQuantity: 0,
        sizeQuantities: { S: 0, M: 0, L: 0, XL: 0 },
      });
      setRulesSyncNeeded(false);
      showFeedback('success', `"${product.title}" marked Out of Stock.`);
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : String(err);
      const isPermDenied = /permission|insufficient permissions/i.test(errMsg);
      if (isPermDenied) {
        setRulesSyncNeeded(true);
      }
      console.error(
        'Firestore Error: ',
        JSON.stringify(
          buildFirestoreErrorInfo(
            err,
            OperationType.UPDATE,
            `products/${product.id}`
          )
        )
      );
      showFeedback(
        'error',
        isPermDenied
          ? 'Blocked by Firestore Rules. Click "Copy Latest Firestore Rules" above and publish them in Firebase Console.'
          : `Could not update stock for "${product.title}".`
      );
    } finally {
      setUpdatingStockProductId(null);
    }
  };

  const handleOpenInStockPrompt = (product: Product) => {
    setStockPromptProductId(product.id);
    const nextMap: Record<DressSize, string> = { S: '', M: '', L: '', XL: '' };
    const sizes = getProductSizes(product);
    if (product.sizeQuantities) {
      for (const s of sizes) {
        const val = product.sizeQuantities[s];
        if (typeof val === 'number' && val > 0) {
          nextMap[s] = String(Math.floor(val));
        }
      }
    } else if (
      typeof product.stockQuantity === 'number' &&
      product.stockQuantity > 0
    ) {
      const total = Math.floor(product.stockQuantity);
      const base = Math.floor(total / Math.max(1, sizes.length));
      const rem = total % Math.max(1, sizes.length);
      sizes.forEach((s, idx) => {
        const portion = base + (idx < rem ? 1 : 0);
        if (portion > 0) nextMap[s] = String(portion);
      });
    }
    setStockPromptSizeQtys(nextMap);
    setStockPromptError(null);
  };

  const handleConfirmInStockQuantity = async (product: Product) => {
    const sizes = getProductSizes(product);
    const nextSizeQuantities: Record<DressSize, number> = {
      S: 0,
      M: 0,
      L: 0,
      XL: 0,
    };
    for (const s of sizes) {
      const raw = stockPromptSizeQtys[s].trim();
      const parsed = Math.floor(Number(raw));
      if (!raw || !Number.isFinite(parsed) || parsed < 1 || parsed > 100000) {
        setStockPromptError(
          `Please enter a valid quantity (1 or more) for size ${s}.`
        );
        return;
      }
      nextSizeQuantities[s] = parsed;
    }

    const totalQty = sizes.reduce((sum, s) => sum + nextSizeQuantities[s], 0);
    setUpdatingStockProductId(product.id);
    setStockPromptError(null);
    try {
      await updateDoc(doc(db, 'products', product.id), {
        inStock: true,
        stockQuantity: totalQty,
        sizeQuantities: nextSizeQuantities,
      });
      setStockPromptProductId(null);
      setStockPromptSizeQtys({ S: '', M: '', L: '', XL: '' });
      setRulesSyncNeeded(false);
      showFeedback(
        'success',
        `"${product.title}" moved to In Stock with ${totalQty} unit(s).`
      );
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : String(err);
      const isPermDenied = /permission|insufficient permissions/i.test(errMsg);
      if (isPermDenied) {
        setRulesSyncNeeded(true);
      }
      console.error(
        'Firestore Error: ',
        JSON.stringify(
          buildFirestoreErrorInfo(
            err,
            OperationType.UPDATE,
            `products/${product.id}`
          )
        )
      );
      showFeedback(
        'error',
        isPermDenied
          ? 'Blocked by Firestore Rules. Click "Copy Latest Firestore Rules" above and publish them in Firebase Console.'
          : `Could not update stock for "${product.title}".`
      );
    } finally {
      setUpdatingStockProductId(null);
    }
  };

  const handleAddCoupon = async (e: FormEvent) => {
    e.preventDefault();
    const code = couponCode.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
    const discountPercent = Number(couponDiscount);
    if (
      !code ||
      code.length < 2 ||
      code.length > 32 ||
      !Number.isFinite(discountPercent) ||
      discountPercent <= 0 ||
      discountPercent > 95
    ) {
      showFeedback(
        'error',
        'Enter a valid alphanumeric coupon code (2–32 chars) and discount (1–95%).'
      );
      return;
    }

    setSavingCoupon(true);
    try {
      await addDoc(collection(db, 'coupons'), {
        code,
        discountPercent: Math.round(discountPercent),
        applicableCategory: couponCategory || 'all',
        applicablePaymentMode: couponPaymentMode,
        createdAt: serverTimestamp(),
      });
      setCouponCode('');
      setCouponDiscount('');
      setCouponCategory('all');
      setCouponPaymentMode('both');
      showFeedback('success', `Coupon "${code}" created.`);
    } catch (err) {
      console.error(
        'Firestore Error: ',
        JSON.stringify(
          buildFirestoreErrorInfo(err, OperationType.CREATE, 'coupons')
        )
      );
      showFeedback(
        'error',
        'Could not add coupon. Check Firestore write permissions.'
      );
    } finally {
      setSavingCoupon(false);
    }
  };

  const handleDeleteDoc = async (
    colName: string,
    docId: string,
    label: string
  ) => {
    try {
      await deleteDoc(doc(db, colName, docId));
      if (colName === 'products' && editingProductId === docId) {
        resetProductForm();
      }
      showFeedback('success', `Removed "${label}".`);
    } catch (err) {
      console.error(
        'Firestore Error: ',
        JSON.stringify(
          buildFirestoreErrorInfo(
            err,
            OperationType.DELETE,
            `${colName}/${docId}`
          )
        )
      );
      showFeedback('error', `Unable to delete "${label}".`);
    }
  };

  const appendDeliveryHistory = (
    existingOrder: Order | undefined,
    entry: DeliveryHistoryEntry
  ): DeliveryHistoryEntry[] => {
    const prev = Array.isArray(existingOrder?.deliveryHistory)
      ? existingOrder.deliveryHistory
      : [];
    if (prev.length === 0 && existingOrder) {
      const createdMs =
        getTimestampMillis(existingOrder.createdAt) || entry.timestamp;
      return [
        {
          status: 'Pending',
          message: 'Order placed successfully.',
          timestamp: createdMs,
        },
        entry,
      ];
    }
    return [...prev, entry];
  };

  const handleUpdateOrderStatus = async (
    orderId: string,
    newStatus: OrderStatus,
    extraFields?: { trackingUrl?: string }
  ) => {
    const existingOrder = orders.find((o) => o.id === orderId);
    const nowMs = Date.now();
    const statusMessages: Record<OrderStatus, string> = {
      Pending: 'Order placed successfully.',
      Accepted: 'Order accepted and confirmed.',
      Rejected: 'Order cancelled by the store.',
      Shipped: extraFields?.trackingUrl
        ? 'Order shipped. Now you can track your order.'
        : 'Order shipped via courier.',
      Delivered: 'Order delivered successfully.',
    };

    const nextEntry: DeliveryHistoryEntry = {
      status: newStatus,
      message: statusMessages[newStatus],
      timestamp: nowMs,
      ...(extraFields?.trackingUrl
        ? { trackingUrl: extraFields.trackingUrl }
        : {}),
    };

    setUpdatingOrderId(orderId);
    try {
      const patch: Record<string, unknown> = {
        status: newStatus,
        lastUpdatedAt: nowMs,
        deliveryHistory: appendDeliveryHistory(existingOrder, nextEntry),
      };
      if (existingOrder) {
        patch.labelNumber = getOrderLabelNumber(
          existingOrder.id,
          existingOrder.labelNumber
        );
        patch.invoiceNumber = getOrderInvoiceNumber(
          existingOrder.id,
          existingOrder.invoiceNumber
        );
      }
      if (newStatus === 'Accepted') {
        patch.acceptedAt = nowMs;
      } else if (newStatus === 'Shipped') {
        patch.shippedAt = nowMs;
      }
      if (extraFields?.trackingUrl) {
        patch.trackingUrl = extraFields.trackingUrl;
      }

      let deductedCount = 0;
      let becameOutOfStockCount = 0;

      if (
        newStatus === 'Accepted' &&
        existingOrder &&
        existingOrder.status === 'Pending'
      ) {
        const qtyByProductId = new Map<
          string,
          { total: number; bySize: Partial<Record<DressSize, number>> }
        >();
        for (const item of existingOrder.items) {
          if (!item.productId) continue;
          const itemQty = Math.max(1, Math.floor(Number(item.quantity) || 1));
          const entry = qtyByProductId.get(item.productId) || {
            total: 0,
            bySize: {},
          };
          entry.total += itemQty;
          if (DRESS_SIZES.includes(item.size)) {
            entry.bySize[item.size] = (entry.bySize[item.size] || 0) + itemQty;
          }
          qtyByProductId.set(item.productId, entry);
        }

        const orderRef = doc(db, 'orders', orderId);
        await runTransaction(db, async (tx) => {
          const orderSnap = await tx.get(orderRef);
          const productReads: {
            ref: ReturnType<typeof doc>;
            orderedQty: number;
            orderedBySize: Partial<Record<DressSize, number>>;
            snap: Awaited<ReturnType<typeof tx.get>>;
          }[] = [];

          for (const [productId, orderedInfo] of qtyByProductId.entries()) {
            const prodRef = doc(db, 'products', productId);
            const prodSnap = await tx.get(prodRef);
            productReads.push({
              ref: prodRef,
              orderedQty: orderedInfo.total,
              orderedBySize: orderedInfo.bySize,
              snap: prodSnap,
            });
          }

          const currentOrderStatus = orderSnap.exists()
            ? orderSnap.data()?.status
            : existingOrder.status;

          tx.update(orderRef, patch);

          if (currentOrderStatus === 'Pending') {
            for (const entry of productReads) {
              if (!entry.snap.exists()) continue;
              const pdata = entry.snap.data() as Record<string, unknown>;
              const rawSizeMap = pdata?.sizeQuantities as
                | Record<string, unknown>
                | undefined;

              if (rawSizeMap && typeof rawSizeMap === 'object') {
                const nextSizeQuantities: Record<DressSize, number> = {
                  S: Math.max(0, Math.floor(Number(rawSizeMap.S) || 0)),
                  M: Math.max(0, Math.floor(Number(rawSizeMap.M) || 0)),
                  L: Math.max(0, Math.floor(Number(rawSizeMap.L) || 0)),
                  XL: Math.max(0, Math.floor(Number(rawSizeMap.XL) || 0)),
                };
                for (const sz of DRESS_SIZES) {
                  const orderedForSize = entry.orderedBySize[sz] || 0;
                  if (orderedForSize > 0) {
                    nextSizeQuantities[sz] = Math.max(
                      0,
                      nextSizeQuantities[sz] - orderedForSize
                    );
                  }
                }
                const nextQty = DRESS_SIZES.reduce(
                  (sum, sz) => sum + nextSizeQuantities[sz],
                  0
                );
                tx.update(entry.ref, {
                  sizeQuantities: nextSizeQuantities,
                  stockQuantity: nextQty,
                  inStock: nextQty > 0,
                });
                deductedCount += 1;
                if (nextQty === 0) {
                  becameOutOfStockCount += 1;
                }
              } else if (typeof pdata?.stockQuantity === 'number') {
                const currentQty = Math.max(
                  0,
                  Math.floor(pdata.stockQuantity)
                );
                const nextQty = Math.max(0, currentQty - entry.orderedQty);
                tx.update(entry.ref, {
                  stockQuantity: nextQty,
                  inStock: nextQty > 0,
                });
                deductedCount += 1;
                if (nextQty === 0) {
                  becameOutOfStockCount += 1;
                }
              }
            }
          }
        });
      } else {
        await updateDoc(doc(db, 'orders', orderId), patch);
      }

      syncOrderToLocalStorage(orderId, patch as Partial<Order>);
      const stockSuffix =
        deductedCount > 0
          ? becameOutOfStockCount > 0
            ? ` Stock deducted (${becameOutOfStockCount} item(s) now Out of Stock).`
            : ' Catalog stock quantity updated.'
          : '';
      showFeedback(
        'success',
        `Order #${formatOrderDisplayId(orderId)} updated to ${newStatus}.${stockSuffix}`
      );
    } catch (err) {
      console.error(
        'Firestore Error: ',
        JSON.stringify(
          buildFirestoreErrorInfo(
            err,
            OperationType.UPDATE,
            `orders/${orderId}`
          )
        )
      );
      showFeedback('error', 'Failed to update order status.');
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const handleMoveToShippedWithTracking = async (order: Order) => {
    const raw = (trackingDrafts[order.id] ?? order.trackingUrl ?? '').trim();
    const normalized = raw ? normalizeTrackingUrl(raw) : null;
    if (!raw || !normalized) {
      const msg = !raw
        ? 'Courier tracking link is required before shipping this order.'
        : 'Please enter a valid tracking link starting with https:// or http:// (letters or numbers alone are not allowed).';
      setTrackingErrors((prev) => ({ ...prev, [order.id]: msg }));
      showFeedback('error', msg);
      const inputEl = document.getElementById(`tracking-${order.id}`);
      if (inputEl instanceof HTMLInputElement) {
        inputEl.focus();
      }
      return;
    }

    setTrackingErrors((prev) => {
      const next = { ...prev };
      delete next[order.id];
      return next;
    });
    await handleUpdateOrderStatus(order.id, 'Shipped', {
      trackingUrl: normalized,
    });
    setTrackingDrafts((prev) => {
      const next = { ...prev };
      delete next[order.id];
      return next;
    });
  };

  const handleSaveTrackingUrlOnly = async (order: Order) => {
    const raw = (trackingDrafts[order.id] ?? order.trackingUrl ?? '').trim();
    const normalized = normalizeTrackingUrl(raw);
    if (!normalized) {
      const msg =
        'Please enter a valid tracking link starting with https:// or http:// (letters or numbers alone are not allowed).';
      setTrackingErrors((prev) => ({ ...prev, [order.id]: msg }));
      showFeedback('error', msg);
      const inputEl = document.getElementById(`tracking-${order.id}`);
      if (inputEl instanceof HTMLInputElement) {
        inputEl.focus();
      }
      return;
    }
    setTrackingErrors((prev) => {
      const next = { ...prev };
      delete next[order.id];
      return next;
    });

    const nowMs = Date.now();
    const patch: Record<string, unknown> = {
      trackingUrl: normalized,
      lastUpdatedAt: nowMs,
      deliveryHistory: appendDeliveryHistory(order, {
        status: order.status,
        message: 'Tracking link updated. Now you can track your order.',
        timestamp: nowMs,
        trackingUrl: normalized,
      }),
    };

    setUpdatingOrderId(order.id);
    try {
      await updateDoc(doc(db, 'orders', order.id), patch);
      syncOrderToLocalStorage(order.id, patch as Partial<Order>);
      setTrackingDrafts((prev) => {
        const next = { ...prev };
        delete next[order.id];
        return next;
      });
      showFeedback(
        'success',
        `Courier tracking link saved for #${formatOrderDisplayId(order.id)}.`
      );
    } catch (err) {
      console.error(
        'Firestore Error: ',
        JSON.stringify(
          buildFirestoreErrorInfo(
            err,
            OperationType.UPDATE,
            `orders/${order.id}`
          )
        )
      );
      showFeedback('error', 'Failed to save courier tracking link.');
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const handleSeedStarterCatalog = async () => {
    setSeeding(true);
    try {
      if (categories.length === 0) {
        const starterCats = [
          {
            name: 'Kurtis & Anarkalis',
            imageUrl:
              '/src/assets/images/dress_ivory_anarkali_1796572506803.jpg',
          },
          {
            name: 'Midi & Western',
            imageUrl: '/src/assets/images/dress_rose_midi_1796572505063.jpg',
          },
          {
            name: 'Gowns & Evening',
            imageUrl: '/src/assets/images/dress_emerald_wrap_1796572506869.jpg',
          },
        ];
        for (const c of starterCats) {
          await addDoc(collection(db, 'categories'), {
            ...c,
            createdAt: serverTimestamp(),
          });
        }
      }

      if (banners.length === 0) {
        await addDoc(collection(db, 'banners'), {
          title: 'Festive Silk & Zari Edit — Up to 35% Off',
          imageUrl:
            '/src/assets/images/hero_festive_collection_1796572506121.jpg',
          targetCategory: 'Kurtis & Anarkalis',
          active: true,
          createdAt: serverTimestamp(),
        });
      }

      if (products.length === 0) {
        const starterProducts = [
          {
            category: 'Kurtis & Anarkalis',
            title: 'Ivory Chanderi Zari Anarkali Gown',
            originalPrice: 2999,
            offerPrice: 1899,
            rating: 0,
            sizes: [...DRESS_SIZES],
            fabric: 'Pure Chanderi Silk Blend with Cotton Lining',
            aboutItem:
              'Handcrafted antique gold zari neckline and sleeve border detailing\nBreathable pure cotton inner lining for all-day festive comfort\nFull-flared floor-length silhouette with soft drape',
            description:
              'Flared floor-length ivory Anarkali dress finished with delicate antique gold zari neckline and sleeve borders. Breathable inner lining ensures all-day festive comfort.',
            imageUrl:
              '/src/assets/images/dress_ivory_anarkali_1796572506803.jpg',
          },
          {
            category: 'Midi & Western',
            title: 'Dusty Rose Pleated Chiffon Midi Dress',
            originalPrice: 2199,
            offerPrice: 1399,
            rating: 0,
            sizes: [...DRESS_SIZES],
            fabric: 'Lightweight Georgette Chiffon',
            aboutItem:
              'Flowy knife-pleated flare with soft opaque inner lining\nSculpted elasticated waist with subtle puff sleeves\nWrinkle-resistant drape ideal for brunches and travel',
            description:
              'Knife-pleated dusty rose midi dress featuring puff sleeves and a sculpted waistband for brunches, day outings, and effortless occasion wear.',
            imageUrl: '/src/assets/images/dress_rose_midi_1796572505063.jpg',
          },
          {
            category: 'Gowns & Evening',
            title: 'Emerald Crepe Tailored Wrap Dress',
            originalPrice: 2499,
            offerPrice: 1599,
            rating: 0,
            sizes: [...DRESS_SIZES],
            fabric: 'Premium Matte Moss Crepe',
            aboutItem:
              'Adjustable side-tie wrap waist for a customized flattering fit\nRich matte moss crepe finish with fluid A-line fall\nEasy care machine washable fabric with stitched seams',
            description:
              'Rich emerald green wrap silhouette with adjustable waist tie, full sleeves, and fluid A-line fall that flatters every body type.',
            imageUrl:
              '/src/assets/images/dress_emerald_wrap_1796572506869.jpg',
          },
        ];
        for (const p of starterProducts) {
          await addDoc(collection(db, 'products'), {
            ...p,
            sizeQuantities: { S: 4, M: 4, L: 4, XL: 3 },
            inStock: true,
            stockQuantity: 15,
            createdAt: serverTimestamp(),
          });
        }
      }

      if (coupons.length === 0) {
        await addDoc(collection(db, 'coupons'), {
          code: 'KAJU15',
          discountPercent: 15,
          applicableCategory: 'all',
          createdAt: serverTimestamp(),
        });
      }

      showFeedback('success', 'Starter boutique catalog loaded into Firestore.');
      setRulesSyncNeeded(false);
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : String(err);
      const isPermDenied = /permission|insufficient permissions/i.test(errMsg);
      if (isPermDenied) {
        setRulesSyncNeeded(true);
      }
      console.error(
        'Firestore Error: ',
        JSON.stringify(
          buildFirestoreErrorInfo(err, OperationType.WRITE, 'starter-catalog')
        )
      );
      showFeedback(
        'error',
        isPermDenied
          ? 'Blocked by Firestore Rules. Click "Copy Latest Firestore Rules" above and publish them in Firebase Console.'
          : 'Could not seed starter catalog. Check Firestore write rules.'
      );
    } finally {
      setSeeding(false);
    }
  };

  if (!authReady) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center text-sm text-gray-500">
        Verifying administrator session...
      </div>
    );
  }

  // Gate 1: Not logged in
  if (!user) {
    return (
      <section className="max-w-md mx-auto px-4 py-14">
        <div className="bg-white border border-gray-200 rounded-xl p-6 sm:p-8 shadow-sm">
          <div className="w-11 h-11 rounded-full bg-[#fdf2fa] text-[#9f2089] flex items-center justify-center mb-4">
            <Lock className="w-5 h-5" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Admin Sign In</h1>
          <p className="text-sm text-gray-500 mt-1 mb-6">
            Sign in with the KAJU COLLECTION administrator email and password to
            manage categories, banners, dresses, coupons, and customer orders.
          </p>

          <form onSubmit={handleInlineLogin} className="space-y-4">
            <div>
              <label
                htmlFor="admin-login-email"
                className="block text-xs font-semibold text-gray-700 mb-1"
              >
                Administrator Email
              </label>
              <input
                id="admin-login-email"
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:bg-white focus:border-[#9f2089]"
              />
            </div>

            <div>
              <div className="flex items-center justify-between gap-2 mb-1">
                <label
                  htmlFor="admin-login-password"
                  className="block text-xs font-semibold text-gray-700"
                >
                  Password
                </label>
                <button
                  type="button"
                  disabled={loginLoading}
                  onClick={handleAdminForgotPassword}
                  className="text-xs font-semibold text-[#9f2089] hover:underline cursor-pointer disabled:opacity-60"
                >
                  Forgot password?
                </button>
              </div>
              <input
                id="admin-login-password"
                type="password"
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="Enter admin password"
                className="w-full px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:bg-white focus:border-[#9f2089]"
              />
            </div>

            {loginError && (
              <div
                role="alert"
                className="text-xs text-red-800 bg-red-50 border border-red-200 rounded-md px-3 py-2.5 space-y-2"
              >
                <p className="font-semibold leading-relaxed">{loginError}</p>
                {adminUnauthorizedDomain && (
                  <div className="bg-white border border-red-200 rounded p-2.5 space-y-2 text-[11px] text-gray-700">
                    <div className="flex items-center gap-1.5">
                      <code className="flex-1 min-w-0 truncate bg-gray-100 border border-gray-200 rounded px-2 py-1 text-[10.5px] font-mono text-gray-900 select-all">
                        {adminUnauthorizedDomain}
                      </code>
                      <button
                        type="button"
                        onClick={handleCopyAdminDomain}
                        className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold text-gray-800 bg-gray-100 hover:bg-gray-200 border border-gray-300 rounded shrink-0 cursor-pointer"
                      >
                        {adminCopiedDomain ? (
                          <>
                            <Check className="w-3 h-3 text-[#038D63]" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </div>
                    <a
                      href={`https://console.firebase.google.com/project/${FIREBASE_PROJECT_ID}/authentication/settings`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-[#9f2089] hover:underline"
                    >
                      <span>Open Firebase Authorized Domains</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                )}
              </div>
            )}

            {resetEmailSent && (
              <p className="text-xs font-semibold text-[#038D63] bg-emerald-50 border border-emerald-200 rounded-md px-3 py-2">
                {resetEmailSent}
              </p>
            )}

            <button
              type="submit"
              disabled={loginLoading || adminLockoutSeconds > 0}
              className="w-full py-2.5 px-4 min-h-[44px] text-sm font-bold text-white bg-[#9f2089] hover:bg-[#821970] disabled:opacity-60 rounded-md transition-colors cursor-pointer"
            >
              {adminLockoutSeconds > 0
                ? `Locked (${adminLockoutSeconds}s)...`
                : loginLoading
                  ? 'Signing in...'
                  : 'Sign In to Admin Panel'}
            </button>
          </form>

          <div className="mt-4 space-y-3">
            <div className="relative flex items-center justify-center">
              <span className="w-full border-t border-gray-200" />
              <span className="px-2.5 bg-white text-[11px] font-medium text-gray-400 whitespace-nowrap">
                or verified admin sign in
              </span>
              <span className="w-full border-t border-gray-200" />
            </div>
            <button
              type="button"
              disabled={loginLoading}
              onClick={handleAdminGoogleSignIn}
              className="w-full py-2.5 px-4 min-h-[44px] inline-flex items-center justify-center gap-2 text-sm font-semibold text-gray-800 bg-white hover:bg-gray-50 border border-gray-300 disabled:opacity-60 rounded-md transition-colors cursor-pointer"
            >
              <span>Continue with Google ({ADMIN_EMAIL})</span>
            </button>
          </div>
        </div>
      </section>
    );
  }

  // Gate 1.5: Email matches ADMIN_EMAIL but email is not verified yet
  if (isUnverifiedAdminEmail(user)) {
    return (
      <section className="max-w-lg mx-auto px-4 py-16">
        <div className="bg-white border border-gray-200 rounded-xl p-8 text-center space-y-4 shadow-sm">
          <div className="w-12 h-12 rounded-full bg-amber-50 text-amber-700 flex items-center justify-center mx-auto">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">
            Verify Administrator Email
          </h1>
          <p className="text-sm text-gray-600">
            For account protection against unauthorized access,{' '}
            <span className="font-semibold text-gray-900">{user.email}</span>{' '}
            must verify email ownership before unlocking the Admin Panel.
          </p>
          {verificationMessage && (
            <p className="text-xs font-semibold text-[#038D63] bg-emerald-50 border border-emerald-200 rounded-md px-3 py-2">
              {verificationMessage}
            </p>
          )}
          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
            <button
              type="button"
              disabled={verificationBusy}
              onClick={async () => {
                setVerificationBusy(true);
                try {
                  await sendEmailVerification(user);
                  setVerificationMessage(
                    `Verification link sent to ${user.email}. Click it in your inbox, then tap "Refresh Status".`
                  );
                } catch {
                  setVerificationMessage(
                    'Could not send verification email right now. Please try signing in with Google instead.'
                  );
                } finally {
                  setVerificationBusy(false);
                }
              }}
              className="px-4 py-2.5 text-sm font-bold text-white bg-[#9f2089] hover:bg-[#821970] disabled:opacity-60 rounded-md cursor-pointer"
            >
              Send Verification Email
            </button>
            <button
              type="button"
              disabled={verificationBusy}
              onClick={async () => {
                setVerificationBusy(true);
                try {
                  await user.reload();
                  await auth.currentUser?.getIdToken(true);
                  if (!auth.currentUser?.emailVerified) {
                    setVerificationMessage(
                      'Email is still unverified. Click the link in your inbox or sign in with Google.'
                    );
                  }
                } finally {
                  setVerificationBusy(false);
                }
              }}
              className="px-4 py-2.5 text-sm font-semibold text-gray-800 border border-gray-300 hover:bg-gray-100 rounded-md cursor-pointer"
            >
              Refresh Status
            </button>
            <button
              type="button"
              onClick={() => signOut(auth)}
              className="px-4 py-2.5 text-sm font-semibold text-red-600 border border-red-200 hover:bg-red-50 rounded-md cursor-pointer"
            >
              Sign Out
            </button>
          </div>
        </div>
      </section>
    );
  }

  // Gate 2: Logged in as non-admin email -> Access Denied
  if (!authorized) {
    return (
      <section className="max-w-lg mx-auto px-4 py-16">
        <div className="bg-white border border-gray-200 rounded-xl p-8 text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-red-50 text-red-700 flex items-center justify-center mx-auto">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Access Denied</h1>
          <p className="text-sm text-gray-600">
            Signed in as{' '}
            <span className="font-semibold text-gray-900">{user.email}</span>.
            Only verified <span className="font-semibold">{ADMIN_EMAIL}</span>{' '}
            is authorized to access the KAJU COLLECTION Admin Panel.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={onBackToStore}
              className="px-4 py-2.5 text-sm font-semibold text-gray-800 border border-gray-300 hover:bg-gray-100 rounded-md cursor-pointer"
            >
              Return to Storefront
            </button>
            <button
              type="button"
              onClick={() => signOut(auth)}
              className="px-4 py-2.5 text-sm font-bold text-white bg-[#9f2089] hover:bg-[#821970] rounded-md cursor-pointer"
            >
              Sign Out
            </button>
          </div>
        </div>
      </section>
    );
  }

  const previewDiscount = calculateDiscountPercent(
    Number(prodOriginalPrice),
    Number(prodOfferPrice)
  );

  const editStoreTabs: { id: EditStoreTab; label: string; count: number }[] = [
    { id: 'products', label: 'Dress Products', count: products.length },
    { id: 'categories', label: 'Categories', count: categories.length },
    { id: 'banners', label: 'Promo Banners', count: banners.length },
    { id: 'coupons', label: 'Discount Coupons', count: coupons.length },
  ];

  const formatDate = (ts: unknown): string => {
    if (!ts || typeof ts !== 'object') return 'Just now';
    const maybeTs = ts as { toDate?: () => Date };
    if (typeof maybeTs.toDate === 'function') {
      return maybeTs.toDate().toLocaleString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    }
    return 'Recent';
  };

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-7 space-y-6">
      {/* Top Admin Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-gray-200 pb-5">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#9f2089]">
            Seller &amp; Store Management
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 mt-1">
            KAJU COLLECTION Admin Panel
          </h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Signed in as {user.email}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              const next = !alertSoundEnabled;
              setAdminAlertEnabled(next);
              setAlertSoundEnabled(next);
              if (next) {
                unlockAdminAudio();
              }
              showFeedback(
                'success',
                next
                  ? 'Order alert chime and vibration enabled.'
                  : 'Order alert chime and vibration muted.'
              );
            }}
            aria-pressed={alertSoundEnabled}
            className={`inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] text-xs font-semibold border rounded-md transition-colors cursor-pointer ${
              alertSoundEnabled
                ? 'bg-[#fdf2fa] border-[#f2c6ea] text-[#9f2089] hover:bg-[#fae6f5]'
                : 'bg-gray-50 border-gray-300 text-gray-600 hover:bg-gray-100'
            }`}
          >
            {alertSoundEnabled ? (
              <Volume2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            ) : (
              <VolumeX className="w-4 h-4 shrink-0" aria-hidden="true" />
            )}
            <span>{alertSoundEnabled ? 'Order Alerts: ON' : 'Order Alerts: Muted'}</span>
          </button>

          <button
            type="button"
            onClick={async () => {
              unlockAdminAudio();
              const res = await triggerAdminNewOrderAlert(true);
              showFeedback(
                'success',
                res.vibrated
                  ? 'Played KAJU order chime and triggered device vibration.'
                  : 'Played KAJU order chime (vibration unavailable on this device/browser).'
              );
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] text-xs font-semibold text-gray-800 bg-white border border-gray-300 hover:bg-gray-50 rounded-md transition-colors cursor-pointer"
          >
            <BellRing className="w-4 h-4 text-[#9f2089] shrink-0" aria-hidden="true" />
            <span>Test Sound &amp; Vibration</span>
          </button>

          {notifPermission === 'default' && (
            <button
              type="button"
              onClick={async () => {
                try {
                  const perm = await window.Notification.requestPermission();
                  setNotifPermission(perm);
                  showFeedback(
                    perm === 'granted' ? 'success' : 'error',
                    perm === 'granted'
                      ? 'Browser order notifications enabled.'
                      : 'Browser notification permission was not granted.'
                  );
                } catch {
                  setNotifPermission('unsupported');
                }
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] text-xs font-semibold text-[#038D63] bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 rounded-md transition-colors cursor-pointer"
            >
              <Bell className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Enable Browser Alerts</span>
            </button>
          )}

          {products.length === 0 && categories.length === 0 && (
            <button
              type="button"
              onClick={handleSeedStarterCatalog}
              disabled={seeding}
              className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] text-xs sm:text-sm font-semibold text-gray-800 bg-white border border-gray-300 hover:bg-gray-50 rounded-md transition-colors cursor-pointer disabled:opacity-60"
            >
              <Sparkles className="w-4 h-4 text-[#9f2089]" aria-hidden="true" />
              <span>{seeding ? 'Loading...' : 'Load Starter Catalog'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowFirebaseSetup((prev) => !prev)}
            aria-expanded={showFirebaseSetup}
            className={`inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] text-xs font-semibold border rounded-md transition-colors cursor-pointer ${
              showFirebaseSetup
                ? 'bg-[#fdf2fa] border-[#9f2089] text-[#9f2089]'
                : 'bg-white border-gray-300 text-gray-800 hover:bg-gray-50'
            }`}
          >
            <ShieldAlert className="w-4 h-4 text-[#9f2089] shrink-0" aria-hidden="true" />
            <span>Firebase Setup</span>
          </button>

          <button
            type="button"
            onClick={onBackToStore}
            className="px-4 py-2 min-h-[40px] text-xs sm:text-sm font-semibold text-white bg-gray-900 hover:bg-gray-800 rounded-md transition-colors cursor-pointer"
          >
            View Storefront
          </button>
        </div>
      </div>

      {/* Transient Feedback Banner */}
      {statusMessage && (
        <div
          role="status"
          className={`px-4 py-3 rounded-lg border text-sm font-semibold ${
            statusMessage.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-[#038D63]'
              : 'bg-red-50 border-red-200 text-red-700'
          }`}
        >
          {statusMessage.text}
        </div>
      )}

      {rulesSyncNeeded && (
        <div className="bg-amber-50 border border-amber-300 rounded-xl p-4 space-y-2.5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs sm:text-sm font-bold text-amber-950">
                Update Required in Firebase Console → Firestore Rules
              </p>
              <p className="text-xs text-amber-900 mt-1">
                Your Firebase project ({FIREBASE_PROJECT_ID}) blocked this write
                because its published Firestore rules need the latest product
                schema (allowing per-size{' '}
                <code className="font-mono font-bold">sizeQuantities</code>).
              </p>
            </div>
            <button
              type="button"
              onClick={() => setRulesSyncNeeded(false)}
              aria-label="Dismiss rules notice"
              className="p-1 text-amber-800 hover:text-amber-950 cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(latestFirestoreRules);
                  setCopiedRules(true);
                  window.setTimeout(() => setCopiedRules(false), 3000);
                } catch {
                  // Clipboard unavailable
                }
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-white bg-[#9f2089] hover:bg-[#821970] rounded-md cursor-pointer"
            >
              {copiedRules ? (
                <Check className="w-3.5 h-3.5" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              <span>
                {copiedRules
                  ? 'Copied Latest Firestore Rules!'
                  : 'Copy Latest Firestore Rules'}
              </span>
            </button>
            <a
              href={`https://console.firebase.google.com/project/${FIREBASE_PROJECT_ID}/firestore/rules`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-amber-950 bg-white border border-amber-400 hover:bg-amber-100 rounded-md"
            >
              <span>Open Firebase Rules &amp; Publish</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      )}

      {showFirebaseSetup && (() => {
        const currentHost =
          typeof window !== 'undefined'
            ? window.location.hostname || window.location.host
            : '';
        return (
          <div className="bg-white border border-[#e7b5df] rounded-xl p-4 sm:p-5 space-y-4 shadow-xs">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-sm sm:text-base font-bold text-gray-900">
                  Firebase Console Setup ({FIREBASE_PROJECT_ID})
                </h2>
                <p className="text-xs text-gray-600 mt-0.5">
                  Configure Authorized Domains for Google Sign-In and keep
                  Firestore Rules published in Firebase Console.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowFirebaseSetup(false)}
                aria-label="Close Firebase Setup panel"
                className="p-1 text-gray-400 hover:text-gray-700 cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-[#F8F8FA] border border-gray-200 rounded-lg p-3.5 space-y-2.5">
                <p className="text-xs font-bold text-gray-900">
                  1. Enable Google Sign-In (Authorized Domains)
                </p>
                <p className="text-[11px] text-gray-600 leading-relaxed">
                  Add this domain under Firebase Console → Authentication →
                  Settings → Authorized domains, and ensure Google is enabled
                  under Sign-in method:
                </p>
                {currentHost && (
                  <div className="flex items-center gap-1.5">
                    <code className="flex-1 min-w-0 truncate bg-white border border-gray-200 rounded px-2.5 py-1.5 text-[11px] font-mono text-gray-900 select-all">
                      {currentHost}
                    </code>
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          await navigator.clipboard.writeText(currentHost);
                          setCopiedCurrentDomain(true);
                          window.setTimeout(
                            () => setCopiedCurrentDomain(false),
                            2500
                          );
                        } catch {
                          // Clipboard unavailable
                        }
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-bold text-gray-800 bg-white hover:bg-gray-100 border border-gray-300 rounded cursor-pointer shrink-0"
                    >
                      {copiedCurrentDomain ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#038D63]" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                )}
                <a
                  href={`https://console.firebase.google.com/project/${FIREBASE_PROJECT_ID}/authentication/settings`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#9f2089] hover:underline"
                >
                  <span>Open Authentication Settings</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>

              <div className="bg-[#F8F8FA] border border-gray-200 rounded-lg p-3.5 space-y-2.5">
                <p className="text-xs font-bold text-gray-900">
                  2. Publish Latest Firestore Security Rules
                </p>
                <p className="text-[11px] text-gray-600 leading-relaxed">
                  Copy the latest working rules and paste them into Firebase
                  Console → Firestore Database → Rules, then click Publish.
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(
                          latestFirestoreRules
                        );
                        setCopiedRules(true);
                        window.setTimeout(() => setCopiedRules(false), 3000);
                      } catch {
                        // Clipboard unavailable
                      }
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-white bg-[#9f2089] hover:bg-[#821970] rounded-md cursor-pointer"
                  >
                    {copiedRules ? (
                      <Check className="w-3.5 h-3.5" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>
                      {copiedRules ? 'Copied Rules!' : 'Copy Full Rules'}
                    </span>
                  </button>
                  <a
                    href={`https://console.firebase.google.com/project/${FIREBASE_PROJECT_ID}/firestore/rules`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#9f2089] hover:underline"
                  >
                    <span>Open Firestore Rules</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Primary Admin Split: Orders Management vs Edit Store */}
      <div className="grid grid-cols-2 sm:inline-flex gap-3">
        <button
          type="button"
          onClick={() => setAdminSection('orders')}
          className={`inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[46px] text-xs sm:text-sm font-bold rounded-xl border transition-colors cursor-pointer ${
            adminSection === 'orders'
              ? 'bg-[#9f2089] border-[#9f2089] text-white shadow-xs'
              : 'bg-white border-gray-200 text-gray-800 hover:bg-gray-50'
          }`}
        >
          <Package className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Orders Management</span>
          <span
            className={`tabular-nums text-xs ${
              adminSection === 'orders' ? 'text-white/85' : 'text-gray-500'
            }`}
          >
            ({orders.length})
          </span>
        </button>

        <button
          type="button"
          onClick={() => setAdminSection('edit_store')}
          className={`inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[46px] text-xs sm:text-sm font-bold rounded-xl border transition-colors cursor-pointer ${
            adminSection === 'edit_store'
              ? 'bg-[#9f2089] border-[#9f2089] text-white shadow-xs'
              : 'bg-white border-gray-200 text-gray-800 hover:bg-gray-50'
          }`}
        >
          <Store className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Edit Store</span>
        </button>
      </div>

      {/* Edit Store Sub-Tabs */}
      {adminSection === 'edit_store' && (
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 border-b border-gray-200">
          {editStoreTabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 min-h-[38px] text-xs sm:text-sm font-semibold rounded-lg whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#fdf2fa] text-[#9f2089] border border-[#9f2089]'
                    : 'bg-white text-gray-800 border border-gray-200 hover:bg-gray-50'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`tabular-nums text-xs ${
                    active ? 'text-[#9f2089]' : 'text-gray-500'
                  }`}
                >
                  ({tab.count})
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* SECTION 1: ADD / EDIT CATEGORY */}
      {adminSection === 'edit_store' && activeTab === 'categories' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleSaveCategory}
            className="lg:col-span-5 bg-white border border-gray-200 rounded-xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <FolderPlus className="w-5 h-5 text-[#9f2089]" aria-hidden="true" />
                <h2 className="text-xl font-bold text-gray-900">
                  {editingCategoryId ? 'Edit Category' : 'Add Category'}
                </h2>
              </div>
              {editingCategoryId && (
                <button
                  type="button"
                  onClick={resetCategoryForm}
                  className="text-xs font-semibold text-gray-500 hover:text-gray-800 underline cursor-pointer"
                >
                  Cancel Edit
                </button>
              )}
            </div>

            <div>
              <label
                htmlFor="cat-name"
                className="block text-xs font-semibold text-gray-700 mb-1"
              >
                Category Name
              </label>
              <input
                id="cat-name"
                type="text"
                required
                value={catName}
                onChange={(e) => setCatName(e.target.value)}
                placeholder="e.g., Kurtis & Anarkalis"
                className="w-full px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:bg-white focus:border-[#9f2089]"
              />
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="cat-image"
                  className="block text-xs font-semibold text-gray-700"
                >
                  Category Image
                </label>
                <span className="text-[11px] font-semibold text-[#9f2089]">
                  Best Ratio: 1:1 Square
                </span>
              </div>

              <div className="bg-[#fdf2fa] border border-[#f2c6ea] rounded-lg px-3 py-2 text-[11px] text-gray-700">
                <span className="font-semibold text-[#9f2089]">
                  Recommended Image Ratio: 1:1 Square
                </span>{' '}
                (e.g., 500×500 px) — displayed in a circular category icon on
                the storefront.
              </div>

              <input
                id="cat-image"
                type="url"
                value={catImageUrl.startsWith('data:') ? '' : catImageUrl}
                onChange={(e) => setCatImageUrl(e.target.value)}
                placeholder="Paste image URL (https://example.com/category.jpg)"
                className="w-full px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:bg-white focus:border-[#9f2089]"
              />

              <div>
                <input
                  ref={catFileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleManualCategoryImageUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={uploadingCategoryImage}
                  onClick={() => catFileInputRef.current?.click()}
                  className="w-full py-2.5 px-4 min-h-[42px] inline-flex items-center justify-center gap-2 text-xs sm:text-sm font-semibold text-gray-800 bg-[#F8F8FA] hover:bg-gray-100 border border-dashed border-gray-300 hover:border-[#9f2089] disabled:opacity-50 rounded-md transition-colors cursor-pointer"
                >
                  <Upload className="w-4 h-4 text-[#9f2089]" aria-hidden="true" />
                  <span>
                    {uploadingCategoryImage
                      ? 'Compressing Image...'
                      : catImageUrl
                        ? 'Change Uploaded Category Image'
                        : 'Upload Category Image Manually'}
                  </span>
                </button>
              </div>

              {catImageUrl && (
                <div className="flex items-center justify-between gap-3 bg-[#F8F8FA] border border-gray-200 rounded-lg p-2.5">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-14 h-14 rounded-full overflow-hidden border border-[#f2c6ea] bg-white shrink-0">
                      <ResilientImage
                        src={catImageUrl}
                        alt={catName || 'Category preview'}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-gray-900">
                        Storefront Circular Preview
                      </p>
                      <p className="text-[11px] text-gray-500 truncate">
                        {catImageUrl.startsWith('data:')
                          ? 'Uploaded image ready'
                          : catImageUrl}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setCatImageUrl('')}
                    aria-label="Remove category image"
                    className="p-1.5 text-gray-400 hover:text-red-600 rounded-md cursor-pointer shrink-0"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={savingCat || uploadingCategoryImage}
              className="w-full py-2.5 px-4 min-h-[44px] inline-flex items-center justify-center gap-2 text-sm font-bold text-white bg-[#9f2089] hover:bg-[#821970] disabled:opacity-60 rounded-md transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>
                {savingCat
                  ? 'Saving...'
                  : editingCategoryId
                    ? 'Save Category Changes'
                    : 'Add Category'}
              </span>
            </button>
          </form>

          <div className="lg:col-span-7 bg-white border border-gray-200 rounded-xl p-6 space-y-4">
            <h3 className="text-xl font-bold text-gray-900">
              Existing Categories
            </h3>
            {categories.length === 0 ? (
              <p className="text-sm text-gray-500">
                No categories added yet. Create your first dress category on the
                left.
              </p>
            ) : (
              <div className="divide-y divide-gray-200">
                {categories.map((cat) => (
                  <div
                    key={cat.id}
                    className="py-3 flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-12 h-12 rounded-full overflow-hidden bg-gray-100 shrink-0">
                        <ResilientImage
                          src={cat.imageUrl}
                          alt={cat.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-gray-900 truncate">
                          {cat.name}
                        </p>
                        <p className="text-xs text-gray-500 truncate">
                          {cat.imageUrl.startsWith('data:')
                            ? 'Uploaded image'
                            : cat.imageUrl}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleStartEditCategory(cat)}
                        aria-label={`Edit category ${cat.name}`}
                        className="p-2 text-gray-400 hover:text-[#9f2089] rounded-md cursor-pointer"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (editingCategoryId === cat.id) {
                            resetCategoryForm();
                          }
                          handleDeleteDoc('categories', cat.id, cat.name);
                        }}
                        aria-label={`Delete category ${cat.name}`}
                        className="p-2 text-gray-400 hover:text-red-600 rounded-md cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* SECTION 2: ADD / EDIT PROMOTIONAL BANNER */}
      {adminSection === 'edit_store' && activeTab === 'banners' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleSaveBanner}
            className="lg:col-span-5 bg-white border border-gray-200 rounded-xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ImageIcon className="w-5 h-5 text-[#9f2089]" aria-hidden="true" />
                <h2 className="text-xl font-bold text-gray-900">
                  {editingBannerId
                    ? 'Edit Promotional Banner'
                    : 'Add Promotional Banner'}
                </h2>
              </div>
              {editingBannerId && (
                <button
                  type="button"
                  onClick={resetBannerForm}
                  className="text-xs font-semibold text-gray-500 hover:text-gray-800 underline cursor-pointer"
                >
                  Cancel Edit
                </button>
              )}
            </div>

            <div>
              <label
                htmlFor="banner-title"
                className="block text-xs font-semibold text-gray-700 mb-1"
              >
                Banner Title
              </label>
              <input
                id="banner-title"
                type="text"
                required
                value={bannerTitle}
                onChange={(e) => setBannerTitle(e.target.value)}
                placeholder="e.g., Festive Anarkali Edit — Flat 30% Off"
                className="w-full px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:bg-white focus:border-[#9f2089]"
              />
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="banner-image"
                  className="block text-xs font-semibold text-gray-700"
                >
                  Banner Images ({bannerImages.length}/4)
                </label>
                <span className="text-[11px] text-gray-500">
                  Auto-slides up to 4 images
                </span>
              </div>

              <div className="flex gap-2">
                <input
                  id="banner-image"
                  type="url"
                  value={bannerImageUrl}
                  onChange={(e) => setBannerImageUrl(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && bannerImageUrl.trim()) {
                      e.preventDefault();
                      handleAddBannerImageUrl();
                    }
                  }}
                  placeholder="https://example.com/banner.jpg"
                  disabled={bannerImages.length >= 4}
                  className="flex-1 min-w-0 px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:bg-white focus:border-[#9f2089] disabled:opacity-60"
                />
                <button
                  type="button"
                  onClick={handleAddBannerImageUrl}
                  disabled={!bannerImageUrl.trim() || bannerImages.length >= 4}
                  className="px-3.5 py-2 text-xs font-bold text-[#9f2089] border border-[#9f2089] hover:bg-[#fdf2fa] disabled:opacity-40 rounded-md whitespace-nowrap cursor-pointer"
                >
                  Add URL
                </button>
              </div>

              <div>
                <input
                  ref={bannerFileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleManualBannerImageUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={uploadingBannerImages || bannerImages.length >= 4}
                  onClick={() => bannerFileInputRef.current?.click()}
                  className="w-full py-2.5 px-4 min-h-[42px] inline-flex items-center justify-center gap-2 text-xs sm:text-sm font-semibold text-gray-800 bg-[#F8F8FA] hover:bg-gray-100 border border-dashed border-gray-300 hover:border-[#9f2089] disabled:opacity-50 rounded-md transition-colors cursor-pointer"
                >
                  <Upload className="w-4 h-4 text-[#9f2089]" aria-hidden="true" />
                  <span>
                    {uploadingBannerImages
                      ? 'Compressing Banner Images...'
                      : bannerImages.length >= 4
                        ? '4 / 4 Banner Images Added'
                        : `Upload Banner Images (${4 - bannerImages.length} left)`}
                  </span>
                </button>
              </div>

              {bannerImages.length > 0 && (
                <div className="grid grid-cols-2 gap-2 pt-1">
                  {bannerImages.map((imgSrc, idx) => (
                    <div
                      key={`${imgSrc.slice(0, 24)}-${idx}`}
                      className="relative aspect-video rounded-md overflow-hidden border border-gray-200 bg-gray-100 group"
                    >
                      <ResilientImage
                        src={imgSrc}
                        alt={`Banner preview ${idx + 1}`}
                        className="w-full h-full object-cover object-center"
                      />
                      {idx === 0 ? (
                        <span className="absolute bottom-1 left-1 px-1.5 py-0.5 text-[10px] font-bold bg-[#9f2089] text-white rounded-xs">
                          Slide 1
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleSetPrimaryBannerImage(idx)}
                          className="absolute bottom-1 left-1 px-1.5 py-0.5 text-[10px] font-semibold bg-black/70 text-white rounded-xs opacity-90 hover:opacity-100 cursor-pointer"
                        >
                          Make Slide 1
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleRemoveBannerImage(idx)}
                        aria-label={`Remove banner image ${idx + 1}`}
                        className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/70 hover:bg-red-600 text-white flex items-center justify-center cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <label
                htmlFor="banner-category"
                className="block text-xs font-semibold text-gray-700 mb-1"
              >
                Target Category
              </label>
              <select
                id="banner-category"
                value={bannerTargetCategory}
                onChange={(e) => setBannerTargetCategory(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:bg-white focus:border-[#9f2089]"
              >
                <option value="all">All Collections</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <label className="flex items-center gap-2.5 text-sm text-gray-800 cursor-pointer">
              <input
                type="checkbox"
                checked={bannerActive}
                onChange={(e) => setBannerActive(e.target.checked)}
                className="w-4 h-4 accent-[#9f2089] rounded"
              />
              <span>Active on Storefront</span>
            </label>

            <button
              type="submit"
              disabled={savingBanner || uploadingBannerImages}
              className="w-full py-2.5 px-4 min-h-[44px] inline-flex items-center justify-center gap-2 text-sm font-bold text-white bg-[#9f2089] hover:bg-[#821970] disabled:opacity-60 rounded-md transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>
                {savingBanner
                  ? 'Saving...'
                  : editingBannerId
                    ? 'Save Banner Changes'
                    : 'Add Banner'}
              </span>
            </button>
          </form>

          <div className="lg:col-span-7 bg-white border border-gray-200 rounded-xl p-6 space-y-4">
            <h3 className="text-xl font-bold text-gray-900">
              Promotional Banners
            </h3>
            {banners.length === 0 ? (
              <p className="text-sm text-gray-500">
                No promotional banners added yet.
              </p>
            ) : (
              <div className="space-y-3">
                {banners.map((b) => {
                  const imgs = getBannerImages(b);
                  return (
                    <div
                      key={b.id}
                      className="border border-gray-200 rounded-lg p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div className="relative w-24 h-14 rounded-md overflow-hidden bg-gray-100 shrink-0">
                          <ResilientImage
                            src={imgs[0] || b.imageUrl}
                            alt={b.title}
                            className="w-full h-full object-cover"
                          />
                          {imgs.length > 1 && (
                            <span className="absolute bottom-1 right-1 px-1.5 py-0.5 text-[10px] font-bold bg-black/75 text-white rounded-xs">
                              {imgs.length} slides
                            </span>
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-gray-900 truncate">
                            {b.title}
                          </p>
                          <p className="text-xs text-gray-500 mt-0.5">
                            Target: {b.targetCategory || 'all'} ·{' '}
                            <span
                              className={
                                b.active
                                  ? 'text-[#038D63] font-semibold'
                                  : 'text-gray-500'
                              }
                            >
                              {b.active ? 'Active' : 'Hidden'}
                            </span>
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleToggleBannerActive(b)}
                          className="px-3 py-1.5 text-xs font-semibold border border-gray-300 bg-gray-50 hover:bg-gray-100 rounded-md cursor-pointer"
                        >
                          {b.active ? 'Pause' : 'Activate'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleStartEditBanner(b)}
                          aria-label={`Edit banner ${b.title}`}
                          className="p-2 text-gray-400 hover:text-[#9f2089] rounded-md cursor-pointer"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (editingBannerId === b.id) {
                              resetBannerForm();
                            }
                            handleDeleteDoc('banners', b.id, b.title);
                          }}
                          aria-label={`Delete banner ${b.title}`}
                          className="p-2 text-gray-400 hover:text-red-600 rounded-md cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* SECTION 3: ADD / EDIT DRESS PRODUCT */}
      {adminSection === 'edit_store' && activeTab === 'products' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleSaveProduct}
            className="lg:col-span-5 bg-white border border-gray-200 rounded-xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Package className="w-5 h-5 text-[#9f2089]" aria-hidden="true" />
                <h2 className="text-xl font-bold text-gray-900">
                  {editingProductId ? 'Edit Dress Product' : 'Add Dress Product'}
                </h2>
              </div>
              {editingProductId && (
                <button
                  type="button"
                  onClick={resetProductForm}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-gray-600 hover:text-gray-900 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Cancel</span>
                </button>
              )}
            </div>

            <p className="text-[11px] font-medium text-gray-500">
              All fields marked <span className="text-red-500 font-bold">*</span>{' '}
              are mandatory.
            </p>

            <div>
              <label
                htmlFor="prod-category"
                className="block text-xs font-semibold text-gray-700 mb-1"
              >
                Category <span className="text-red-500">*</span>
              </label>
              {categories.length > 0 ? (
                <select
                  id="prod-category"
                  required
                  value={prodCategory}
                  onChange={(e) => setProdCategory(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:bg-white focus:border-[#9f2089]"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  id="prod-category"
                  type="text"
                  required
                  value={prodCategory}
                  onChange={(e) => setProdCategory(e.target.value)}
                  placeholder="Add a category first or type name"
                  className="w-full px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:bg-white focus:border-[#9f2089]"
                />
              )}
            </div>

            <div>
              <label
                htmlFor="prod-title"
                className="block text-xs font-semibold text-gray-700 mb-1"
              >
                Dress Title <span className="text-red-500">*</span>
              </label>
              <input
                id="prod-title"
                type="text"
                required
                value={prodTitle}
                onChange={(e) => setProdTitle(e.target.value)}
                placeholder="e.g., Mulberry Silk Embroidered Kurti Gown"
                className="w-full px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:bg-white focus:border-[#9f2089]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="prod-orig-price"
                  className="block text-xs font-semibold text-gray-700 mb-1"
                >
                  Original Price (₹) <span className="text-red-500">*</span>
                </label>
                <input
                  id="prod-orig-price"
                  type="number"
                  min={1}
                  required
                  value={prodOriginalPrice}
                  onChange={(e) => setProdOriginalPrice(e.target.value)}
                  placeholder="2499"
                  className="w-full px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-300 rounded-md tabular-nums focus:outline-none focus:bg-white focus:border-[#9f2089]"
                />
              </div>

              <div>
                <label
                  htmlFor="prod-offer-price"
                  className="block text-xs font-semibold text-gray-700 mb-1"
                >
                  Offer Price (₹) <span className="text-red-500">*</span>
                </label>
                <input
                  id="prod-offer-price"
                  type="number"
                  min={1}
                  required
                  value={prodOfferPrice}
                  onChange={(e) => setProdOfferPrice(e.target.value)}
                  placeholder="1499"
                  className="w-full px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-300 rounded-md tabular-nums focus:outline-none focus:bg-white focus:border-[#9f2089]"
                />
              </div>
            </div>

            {previewDiscount > 0 && (
              <p className="text-xs font-bold text-[#038D63] tabular-nums">
                Auto-calculated discount: {previewDiscount}% OFF
              </p>
            )}

            {/* Mandatory Dress Sizes (S, M, L, XL) with Quantity Box Below Each */}
            <div className="space-y-2.5 bg-[#F8F8FA] border border-gray-200 rounded-lg p-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="block text-xs font-semibold text-gray-800">
                  Sizes &amp; Stock Quantity (S, M, L, XL){' '}
                  <span className="text-red-500">*</span>
                </span>
                <button
                  type="button"
                  onClick={() => setProdSizes([...DRESS_SIZES])}
                  className="text-[11px] font-semibold text-[#9f2089] hover:underline cursor-pointer"
                >
                  Select All
                </button>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {DRESS_SIZES.map((size) => {
                  const selected = prodSizes.includes(size);
                  const qtyActive = selected && prodInStock;
                  return (
                    <div key={size} className="flex flex-col gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleToggleProductSize(size)}
                        aria-pressed={selected}
                        className={`h-10 text-xs font-bold rounded-md border transition-colors cursor-pointer ${
                          selected
                            ? 'bg-[#fdf2fa] border-[#9f2089] text-[#9f2089]'
                            : 'bg-white border-gray-300 text-gray-600 hover:border-gray-400'
                        }`}
                      >
                        {size}
                      </button>
                      <div>
                        <label
                          htmlFor={`prod-size-qty-${size}`}
                          className="block text-[10px] font-bold text-gray-700 text-center mb-0.5"
                        >
                          {size} Qty{' '}
                          {qtyActive && <span className="text-red-500">*</span>}
                        </label>
                        <input
                          id={`prod-size-qty-${size}`}
                          type="number"
                          min={qtyActive ? 1 : 0}
                          max={100000}
                          required={qtyActive}
                          disabled={!qtyActive}
                          value={qtyActive ? prodSizeQuantities[size] : ''}
                          onChange={(e) =>
                            setProdSizeQuantities((prev) => ({
                              ...prev,
                              [size]: e.target.value,
                            }))
                          }
                          placeholder={qtyActive ? 'Qty *' : '—'}
                          className={`w-full px-2 py-2 text-xs text-center font-bold rounded-md border tabular-nums focus:outline-none ${
                            qtyActive
                              ? 'bg-white border-gray-300 text-gray-900 focus:border-[#9f2089]'
                              : 'bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed'
                          }`}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
              {prodSizes.length === 0 ? (
                <p className="text-[11px] font-semibold text-red-600">
                  Select at least 1 size (S, M, L, or XL) and fill its quantity.
                </p>
              ) : (
                <p className="text-[11px] text-gray-600">
                  Enter mandatory stock quantity in the box below each selected size.
                </p>
              )}
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="prod-image"
                  className="block text-xs font-semibold text-gray-700"
                >
                  Dress Images ({prodImages.length}/4){' '}
                  <span className="text-red-500">*</span>
                </label>
                <span className="text-[11px] text-gray-500">
                  Min 1 required · URL or upload
                </span>
              </div>

              <div className="flex gap-2">
                <input
                  id="prod-image"
                  type="url"
                  value={prodImageUrl}
                  onChange={(e) => setProdImageUrl(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && prodImageUrl.trim()) {
                      e.preventDefault();
                      handleAddImageUrl();
                    }
                  }}
                  placeholder="https://example.com/dress.jpg"
                  disabled={prodImages.length >= 4}
                  className="flex-1 min-w-0 px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:bg-white focus:border-[#9f2089] disabled:opacity-60"
                />
                <button
                  type="button"
                  onClick={handleAddImageUrl}
                  disabled={!prodImageUrl.trim() || prodImages.length >= 4}
                  className="px-3.5 py-2 text-xs font-bold text-[#9f2089] border border-[#9f2089] hover:bg-[#fdf2fa] disabled:opacity-40 rounded-md whitespace-nowrap cursor-pointer"
                >
                  Add URL
                </button>
              </div>

              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleManualImageUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={uploadingImages || prodImages.length >= 4}
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full py-2.5 px-4 min-h-[42px] inline-flex items-center justify-center gap-2 text-xs sm:text-sm font-semibold text-gray-800 bg-[#F8F8FA] hover:bg-gray-100 border border-dashed border-gray-300 hover:border-[#9f2089] disabled:opacity-50 rounded-md transition-colors cursor-pointer"
                >
                  <Upload className="w-4 h-4 text-[#9f2089]" aria-hidden="true" />
                  <span>
                    {uploadingImages
                      ? 'Compressing Images...'
                      : prodImages.length >= 4
                        ? '4 / 4 Images Added'
                        : `Upload Images Manually (${4 - prodImages.length} left)`}
                  </span>
                </button>
              </div>

              {prodImages.length > 0 && (
                <div className="grid grid-cols-4 gap-2 pt-1">
                  {prodImages.map((imgSrc, idx) => (
                    <div
                      key={`${imgSrc.slice(0, 24)}-${idx}`}
                      className="relative aspect-[3/4] rounded-md overflow-hidden border border-gray-200 bg-gray-100 group"
                    >
                      <ResilientImage
                        src={imgSrc}
                        alt={`Dress preview ${idx + 1}`}
                        className="w-full h-full object-cover object-top"
                      />
                      {idx === 0 ? (
                        <span className="absolute bottom-1 left-1 px-1.5 py-0.5 text-[10px] font-bold bg-[#9f2089] text-white rounded-xs">
                          Main
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleSetPrimaryProductImage(idx)}
                          className="absolute bottom-1 left-1 px-1.5 py-0.5 text-[10px] font-semibold bg-black/70 text-white rounded-xs opacity-90 hover:opacity-100 cursor-pointer"
                        >
                          Set Main
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleRemoveProductImage(idx)}
                        aria-label={`Remove image ${idx + 1}`}
                        className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/70 hover:bg-red-600 text-white flex items-center justify-center cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <label
                htmlFor="prod-fabric"
                className="block text-xs font-semibold text-gray-700 mb-1"
              >
                Fabric / Material <span className="text-red-500">*</span>
              </label>
              <input
                id="prod-fabric"
                type="text"
                required
                value={prodFabric}
                onChange={(e) => setProdFabric(e.target.value)}
                placeholder="e.g., Pure Rayon Cotton / Georgette"
                className="w-full px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:bg-white focus:border-[#9f2089]"
              />
            </div>

            <div>
              <label
                htmlFor="prod-about-item"
                className="block text-xs font-semibold text-gray-700 mb-1"
              >
                About this item <span className="text-red-500">*</span>
              </label>
              <textarea
                id="prod-about-item"
                rows={3}
                required
                value={prodAboutItem}
                onChange={(e) => setProdAboutItem(e.target.value)}
                placeholder="Enter key highlights (one bullet per line), e.g.&#10;Soft breathable cotton lining for all-day wear&#10;Intricate zari neckline detailing"
                className="w-full px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:bg-white focus:border-[#9f2089]"
              />
            </div>

            <div>
              <label
                htmlFor="prod-description"
                className="block text-xs font-semibold text-gray-700 mb-1"
              >
                Description &amp; Styling Notes{' '}
                <span className="text-red-500">*</span>
              </label>
              <textarea
                id="prod-description"
                rows={3}
                required
                value={prodDescription}
                onChange={(e) => setProdDescription(e.target.value)}
                placeholder="Highlight fit, embroidery, lining, and occasion details..."
                className="w-full px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:bg-white focus:border-[#9f2089]"
              />
            </div>

            {/* Stock Availability & Auto-Calculated Total Quantity */}
            <div className="bg-[#F8F8FA] border border-gray-200 rounded-lg p-3.5 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-gray-700">
                  Stock Availability <span className="text-red-500">*</span>
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setProdInStock(true)}
                    className={`px-3 py-1 text-xs font-bold rounded-md border transition-colors cursor-pointer ${
                      prodInStock
                        ? 'bg-emerald-50 border-emerald-400 text-[#038D63]'
                        : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    In Stock
                  </button>
                  <button
                    type="button"
                    onClick={() => setProdInStock(false)}
                    className={`px-3 py-1 text-xs font-bold rounded-md border transition-colors cursor-pointer ${
                      !prodInStock
                        ? 'bg-red-50 border-red-400 text-red-700'
                        : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    Out of Stock
                  </button>
                </div>
              </div>

              {prodInStock ? (
                <div className="flex items-center justify-between gap-2 text-xs bg-white border border-gray-200 rounded-md px-3 py-2">
                  <span className="font-medium text-gray-600">
                    Total Stock (from S / M / L / XL):
                  </span>
                  <span className="font-extrabold text-[#038D63] tabular-nums">
                    {computedTotalStock} units
                  </span>
                </div>
              ) : (
                <p className="text-xs font-semibold text-red-700">
                  This product will show as Out of Stock on the storefront.
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={savingProduct}
              className="w-full py-2.5 px-4 min-h-[44px] inline-flex items-center justify-center gap-2 text-sm font-bold text-white bg-[#9f2089] hover:bg-[#821970] disabled:opacity-60 rounded-md transition-colors cursor-pointer"
            >
              {editingProductId ? (
                <span>{savingProduct ? 'Updating...' : 'Save Changes'}</span>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  <span>
                    {savingProduct ? 'Publishing...' : 'Add Dress Product'}
                  </span>
                </>
              )}
            </button>
          </form>

          <div className="lg:col-span-7 bg-white border border-gray-200 rounded-xl p-6 space-y-4">
            <h3 className="text-xl font-bold text-gray-900">
              Catalog Products ({products.length})
            </h3>
            {products.length === 0 ? (
              <p className="text-sm text-gray-500">
                No dresses in catalog yet.
              </p>
            ) : (
              <div className="divide-y divide-gray-200">
                {products.map((p) => {
                  const outOfStock = isProductOutOfStock(p);
                  const isPromptOpen = stockPromptProductId === p.id;
                  const isUpdatingStock = updatingStockProductId === p.id;
                  const productReviews = reviews.filter(
                    (r) => r.productId === p.id
                  );
                  const realReviewCount = productReviews.length;
                  const realAvgRating =
                    realReviewCount > 0
                      ? productReviews.reduce(
                          (sum, r) => sum + (Number(r.rating) || 0),
                          0
                        ) / realReviewCount
                      : 0;

                  return (
                    <div key={p.id} className="py-3.5 space-y-3">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-3.5 min-w-0">
                          <div className="w-12 h-16 rounded-md overflow-hidden bg-gray-100 shrink-0">
                            <ResilientImage
                              src={p.imageUrl}
                              alt={p.title}
                              className="w-full h-full object-cover object-top"
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-medium text-gray-500">
                              {p.category} ·{' '}
                              {realReviewCount > 0
                                ? `${realAvgRating.toFixed(1)} ★ (${realReviewCount} ${realReviewCount === 1 ? 'rating' : 'ratings'})`
                                : 'No ratings yet'}
                              {p.fabric ? ` · ${p.fabric}` : ''} · Sizes:{' '}
                              {p.sizeQuantities
                                ? getProductSizes(p)
                                    .map(
                                      (s) =>
                                        `${s}:${p.sizeQuantities?.[s] ?? 0}`
                                    )
                                    .join(', ')
                                : getProductSizes(p).join(', ')}
                            </p>
                            <p className="text-sm font-semibold text-gray-900 truncate">
                              {p.title}
                            </p>
                            <div className="flex flex-wrap items-center gap-2 mt-1">
                              <p className="text-xs tabular-nums text-gray-900">
                                <span className="font-bold">
                                  {formatINR(p.offerPrice)}
                                </span>{' '}
                                <span className="line-through text-gray-400">
                                  {formatINR(p.originalPrice)}
                                </span>
                              </p>
                              {outOfStock ? (
                                <span className="inline-flex items-center px-2 py-0.5 text-[11px] font-bold rounded bg-red-50 border border-red-200 text-red-700">
                                  Out of Stock
                                </span>
                              ) : (
                                <span className="inline-flex items-center px-2 py-0.5 text-[11px] font-bold rounded bg-emerald-50 border border-emerald-200 text-[#038D63] tabular-nums">
                                  {typeof p.stockQuantity === 'number'
                                    ? `In Stock · ${p.stockQuantity} qty`
                                    : 'In Stock'}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            disabled={isUpdatingStock}
                            onClick={() => handleOpenInStockPrompt(p)}
                            className={`px-2.5 py-1.5 text-xs font-bold rounded-md border transition-colors cursor-pointer disabled:opacity-50 ${
                              !outOfStock
                                ? 'bg-emerald-50 border-emerald-400 text-[#038D63]'
                                : 'bg-white border-gray-300 text-gray-700 hover:border-[#038D63] hover:text-[#038D63]'
                            }`}
                          >
                            In Stock
                          </button>
                          <button
                            type="button"
                            disabled={isUpdatingStock || outOfStock}
                            onClick={() => handleMarkProductOutOfStock(p)}
                            className={`px-2.5 py-1.5 text-xs font-bold rounded-md border transition-colors disabled:opacity-60 ${
                              outOfStock
                                ? 'bg-red-50 border-red-400 text-red-700 cursor-default'
                                : 'bg-white border-gray-300 text-gray-700 hover:border-red-500 hover:text-red-600 cursor-pointer'
                            }`}
                          >
                            Out of Stock
                          </button>
                          <button
                            type="button"
                            onClick={() => handleStartEditProduct(p)}
                            aria-label={`Edit product ${p.title}`}
                            className="p-2 text-gray-500 hover:text-[#9f2089] rounded-md cursor-pointer"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              handleDeleteDoc('products', p.id, p.title)
                            }
                            aria-label={`Delete product ${p.title}`}
                            className="p-2 text-gray-400 hover:text-red-600 rounded-md cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {isPromptOpen && (
                        <div className="bg-[#F8F8FA] border border-[#f2c6ea] rounded-lg p-3.5 space-y-3">
                          <p className="block text-xs font-bold text-gray-800">
                            Enter stock quantity per size for &ldquo;{p.title}
                            &rdquo; <span className="text-red-500">*</span>
                          </p>
                          <div className="grid grid-cols-4 gap-2">
                            {getProductSizes(p).map((s) => (
                              <div key={s} className="flex flex-col gap-1">
                                <span className="h-8 flex items-center justify-center text-xs font-bold rounded-md bg-[#fdf2fa] border border-[#9f2089] text-[#9f2089]">
                                  {s}
                                </span>
                                <input
                                  id={`restock-qty-${p.id}-${s}`}
                                  type="number"
                                  min={1}
                                  max={100000}
                                  required
                                  value={stockPromptSizeQtys[s]}
                                  onChange={(e) => {
                                    setStockPromptSizeQtys((prev) => ({
                                      ...prev,
                                      [s]: e.target.value,
                                    }));
                                    if (stockPromptError) {
                                      setStockPromptError(null);
                                    }
                                  }}
                                  placeholder="Qty *"
                                  className="w-full px-2 py-1.5 text-xs text-center font-bold bg-white border border-gray-300 rounded-md tabular-nums focus:outline-none focus:border-[#9f2089]"
                                />
                              </div>
                            ))}
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              disabled={isUpdatingStock}
                              onClick={() => handleConfirmInStockQuantity(p)}
                              className="px-4 py-2 min-h-[36px] text-xs font-bold text-white bg-[#038D63] hover:bg-[#027350] disabled:opacity-60 rounded-md whitespace-nowrap cursor-pointer"
                            >
                              {isUpdatingStock ? 'Saving...' : 'Move to In Stock'}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setStockPromptProductId(null);
                                setStockPromptSizeQtys({
                                  S: '',
                                  M: '',
                                  L: '',
                                  XL: '',
                                });
                                setStockPromptError(null);
                              }}
                              className="px-3 py-2 min-h-[36px] text-xs font-semibold text-gray-700 bg-white border border-gray-300 hover:bg-gray-50 rounded-md cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                          {stockPromptError && (
                            <p className="text-xs font-semibold text-red-600">
                              {stockPromptError}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* SECTION 4: ADD COUPON */}
      {adminSection === 'edit_store' && activeTab === 'coupons' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleAddCoupon}
            className="lg:col-span-5 bg-white border border-gray-200 rounded-xl p-6 space-y-4"
          >
            <div className="flex items-center gap-2">
              <Tag className="w-5 h-5 text-[#9f2089]" aria-hidden="true" />
              <h2 className="text-xl font-bold text-gray-900">
                Add Discount Coupon
              </h2>
            </div>

            <div>
              <label
                htmlFor="coupon-code"
                className="block text-xs font-semibold text-gray-700 mb-1"
              >
                Coupon Code
              </label>
              <input
                id="coupon-code"
                type="text"
                required
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                placeholder="e.g., FESTIVE20"
                className="w-full px-3.5 py-2.5 text-sm uppercase bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:bg-white focus:border-[#9f2089]"
              />
            </div>

            <div>
              <label
                htmlFor="coupon-discount"
                className="block text-xs font-semibold text-gray-700 mb-1"
              >
                Discount Percentage (%)
              </label>
              <input
                id="coupon-discount"
                type="number"
                min={1}
                max={95}
                required
                value={couponDiscount}
                onChange={(e) => setCouponDiscount(e.target.value)}
                placeholder="20"
                className="w-full px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-300 rounded-md tabular-nums focus:outline-none focus:bg-white focus:border-[#9f2089]"
              />
            </div>

            <div>
              <label
                htmlFor="coupon-category"
                className="block text-xs font-semibold text-gray-700 mb-1"
              >
                Applicable Category
              </label>
              <select
                id="coupon-category"
                value={couponCategory}
                onChange={(e) => setCouponCategory(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:bg-white focus:border-[#9f2089]"
              >
                <option value="all">all (All Dresses)</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="coupon-payment-mode"
                className="block text-xs font-semibold text-gray-700 mb-1"
              >
                Valid Payment Method
              </label>
              <select
                id="coupon-payment-mode"
                value={couponPaymentMode}
                onChange={(e) =>
                  setCouponPaymentMode(e.target.value as CouponPaymentScope)
                }
                className="w-full px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:bg-white focus:border-[#9f2089]"
              >
                <option value="both">Both (Online UPI &amp; Cash on Delivery)</option>
                <option value="online_only">Online Payment Only (UPI)</option>
                <option value="cod_only">Cash on Delivery Only (COD)</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={savingCoupon}
              className="w-full py-2.5 px-4 min-h-[44px] inline-flex items-center justify-center gap-2 text-sm font-bold text-white bg-[#9f2089] hover:bg-[#821970] disabled:opacity-60 rounded-md transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{savingCoupon ? 'Creating...' : 'Create Coupon'}</span>
            </button>
          </form>

          <div className="lg:col-span-7 bg-white border border-gray-200 rounded-xl p-6 space-y-4">
            <h3 className="text-xl font-bold text-gray-900">Active Coupons</h3>
            {coupons.length === 0 ? (
              <p className="text-sm text-gray-500">
                No discount coupons created yet.
              </p>
            ) : (
              <div className="divide-y divide-gray-200">
                {coupons.map((cp) => {
                  const payLabel =
                    cp.applicablePaymentMode === 'online_only'
                      ? 'Online Payment Only (UPI)'
                      : cp.applicablePaymentMode === 'cod_only'
                        ? 'Cash on Delivery Only'
                        : 'Both (Online & COD)';
                  return (
                    <div
                      key={cp.id}
                      className="py-3 flex items-center justify-between gap-4"
                    >
                      <div>
                        <p className="text-sm font-bold text-gray-900 font-mono">
                          {cp.code}
                        </p>
                        <p className="text-xs text-gray-500 tabular-nums">
                          {cp.discountPercent}% off · Category:{' '}
                          {cp.applicableCategory} · {payLabel}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          handleDeleteDoc('coupons', cp.id, cp.code)
                        }
                        aria-label={`Delete coupon ${cp.code}`}
                        className="p-2 text-gray-400 hover:text-red-600 rounded-md cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* SECTION 5: ORDERS MANAGEMENT */}
      {adminSection === 'orders' && (() => {
        const orderSectionTabs: {
          id: 'All' | OrderStatus;
          label: string;
          count: number;
        }[] = [
          { id: 'All', label: 'All Orders', count: orders.length },
          {
            id: 'Pending',
            label: 'Pending',
            count: orders.filter((o) => o.status === 'Pending').length,
          },
          {
            id: 'Accepted',
            label: 'Accepted',
            count: orders.filter((o) => o.status === 'Accepted').length,
          },
          {
            id: 'Shipped',
            label: 'Shipped',
            count: orders.filter((o) => o.status === 'Shipped').length,
          },
          {
            id: 'Delivered',
            label: 'Delivered',
            count: orders.filter((o) => o.status === 'Delivered').length,
          },
          {
            id: 'Rejected',
            label: 'Rejected',
            count: orders.filter((o) => o.status === 'Rejected').length,
          },
        ];

        const filteredOrders =
          orderSectionFilter === 'All'
            ? orders
            : orders.filter((o) => o.status === orderSectionFilter);

        return (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <h2 className="text-xl font-bold text-gray-900">
                Incoming Customer Orders
              </h2>
              <span className="text-xs font-semibold text-gray-500 tabular-nums">
                {filteredOrders.length} shown · {orders.length} total
              </span>
            </div>

            {/* Order Status Section Pills */}
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 border-b border-gray-200">
              {orderSectionTabs.map((sec) => {
                const active = orderSectionFilter === sec.id;
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => setOrderSectionFilter(sec.id)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] text-xs sm:text-sm font-semibold rounded-lg whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#fdf2fa] text-[#9f2089] border border-[#9f2089]'
                        : 'bg-white text-gray-800 border border-gray-200 hover:bg-gray-50'
                    }`}
                  >
                    <span>{sec.label}</span>
                    <span
                      className={`tabular-nums text-xs ${
                        active ? 'text-[#9f2089]' : 'text-gray-500'
                      }`}
                    >
                      ({sec.count})
                    </span>
                  </button>
                );
              })}
            </div>

            {ordersError && (
              <div className="bg-red-50 border border-red-200 text-red-800 rounded-xl p-4 text-sm">
                {ordersError}
              </div>
            )}

            {ordersLoading ? (
              <div className="bg-white border border-gray-200 rounded-xl p-8 text-center text-sm text-gray-500">
                Loading customer orders...
              </div>
            ) : filteredOrders.length === 0 ? (
              <div className="bg-white border border-gray-200 rounded-xl p-10 text-center space-y-2">
                <Package
                  className="w-9 h-9 text-gray-300 mx-auto"
                  aria-hidden="true"
                />
                <p className="text-lg font-bold text-gray-900">
                  {orders.length === 0
                    ? 'No orders received yet'
                    : `No ${orderSectionFilter.toLowerCase()} orders`}
                </p>
                <p className="text-sm text-gray-500">
                  {orders.length === 0
                    ? 'New orders placed from the Checkout page will appear here automatically.'
                    : 'Switch order sections above to view other customer orders.'}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredOrders.map((order) => {
                  const trackingVal =
                    trackingDrafts[order.id] ?? order.trackingUrl ?? '';
                  const trackingError = trackingErrors[order.id];
                  const labelRef = getOrderLabelNumber(
                    order.id,
                    order.labelNumber
                  );
                  const invoiceRef = getOrderInvoiceNumber(
                    order.id,
                    order.invoiceNumber
                  );

                  return (
                    <article
                      key={order.id}
                      className="bg-white border border-gray-200 rounded-xl p-5 sm:p-6 space-y-4"
                    >
                      {/* Top Order Meta + Primary Actions */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-gray-200">
                        <div>
                          <div className="flex flex-wrap items-center gap-2 text-xs text-gray-500">
                            <span className="font-mono font-bold text-gray-900">
                              #{formatOrderDisplayId(order.id)}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{formatDate(order.createdAt)}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-semibold text-gray-900">
                              {order.paymentMode}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono text-[11px] font-semibold text-[#9f2089] bg-[#fdf2fa] border border-[#f2c6ea] px-2 py-0.5 rounded">
                              Auto Label: {labelRef}
                            </span>
                          </div>
                          <h3 className="text-base font-bold text-gray-900 mt-1">
                            {order.customerName}
                          </h3>
                        </div>

                        {/* Status Badge & Quick Action Buttons */}
                        <div className="flex flex-wrap items-center gap-2">
                          {order.status === 'Pending' && (
                            <>
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold rounded-full bg-[#fdf2fa] border border-[#f2c6ea] text-[#9f2089]">
                                <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>Pending</span>
                              </span>
                              <button
                                type="button"
                                disabled={updatingOrderId === order.id}
                                onClick={() =>
                                  handleUpdateOrderStatus(order.id, 'Accepted')
                                }
                                className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] text-xs font-bold text-white bg-[#038D63] hover:bg-[#027350] disabled:opacity-60 rounded-md transition-colors cursor-pointer"
                              >
                                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                                <span>Accept Order</span>
                              </button>
                              <button
                                type="button"
                                disabled={updatingOrderId === order.id}
                                onClick={() =>
                                  handleUpdateOrderStatus(order.id, 'Rejected')
                                }
                                className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] text-xs font-bold text-white bg-red-600 hover:bg-red-700 disabled:opacity-60 rounded-md transition-colors cursor-pointer"
                              >
                                <XCircle className="w-4 h-4" aria-hidden="true" />
                                <span>Reject Order</span>
                              </button>
                            </>
                          )}

                          {order.status === 'Accepted' && (
                            <>
                              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-md bg-emerald-50 border border-emerald-300 text-[#038D63]">
                                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>Accepted</span>
                              </span>
                              <button
                                type="button"
                                disabled={updatingOrderId === order.id}
                                onClick={() =>
                                  handleMoveToShippedWithTracking(order)
                                }
                                className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] text-xs font-bold text-white bg-gray-900 hover:bg-gray-800 disabled:opacity-60 rounded-md transition-colors cursor-pointer"
                              >
                                <Truck className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>Move to Shipped</span>
                              </button>
                            </>
                          )}

                          {order.status === 'Rejected' && (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-md bg-red-50 border border-red-300 text-red-700">
                              <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Rejected</span>
                            </span>
                          )}

                          {order.status === 'Shipped' && (
                            <>
                              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-md bg-gray-900 text-white">
                                <Truck className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>Shipped</span>
                              </span>
                              <button
                                type="button"
                                disabled={updatingOrderId === order.id}
                                onClick={() =>
                                  handleUpdateOrderStatus(order.id, 'Delivered')
                                }
                                className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] text-xs font-bold text-white bg-[#038D63] hover:bg-[#027350] disabled:opacity-60 rounded-md transition-colors cursor-pointer"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>Mark Delivered</span>
                              </button>
                            </>
                          )}

                          {order.status === 'Delivered' && (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-md bg-emerald-50 border border-emerald-300 text-[#038D63]">
                              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Delivered</span>
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Accept / Reject Visual Status Box */}
                      {order.status === 'Accepted' && (
                        <div className="bg-emerald-50 border border-emerald-200 rounded-lg px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-[#038D63]">
                          <div className="flex items-center gap-2">
                            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                            <span>
                              Accepted — Ready to print A4 label &amp; tax
                              invoice. Enter courier tracking link below to
                              ship.
                            </span>
                          </div>
                          <span className="font-mono text-[11px] bg-white border border-emerald-200 px-2.5 py-0.5 rounded-md text-[#038D63]">
                            Invoice: {invoiceRef}
                          </span>
                        </div>
                      )}

                      {order.status === 'Rejected' && (
                        <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-2.5 flex items-center gap-2 text-xs font-semibold text-red-700">
                          <XCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                          <span>
                            Rejected — Order marked as Rejected in customer
                            order details.
                          </span>
                        </div>
                      )}

                      {/* Shipping Label & Tax Invoice Download Bar (Accepted section only) */}
                      {order.status === 'Accepted' && (
                        <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-gray-200 rounded-lg px-4 py-3">
                          <div className="text-xs text-gray-600">
                            <p className="font-bold text-gray-900">
                              Dispatch Documents
                            </p>
                            <p className="tabular-nums text-[11px] text-gray-500 mt-0.5">
                              Label: {labelRef} · Invoice: {invoiceRef}
                            </p>
                          </div>
                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() => downloadShippingLabelPdf(order)}
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] text-xs font-bold text-[#9f2089] bg-[#fdf2fa] border border-[#f2c6ea] hover:bg-[#fae6f5] rounded-md transition-colors cursor-pointer"
                            >
                              <Download className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Download Label</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => downloadTaxInvoicePdf(order)}
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] text-xs font-bold text-gray-900 bg-gray-100 border border-gray-300 hover:bg-gray-200 rounded-md transition-colors cursor-pointer"
                            >
                              <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Download Invoice</span>
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Courier Tracking Link Box (for Accepted, Shipped, Delivered) */}
                      {(order.status === 'Accepted' ||
                        order.status === 'Shipped' ||
                        order.status === 'Delivered') && (
                        <div className="bg-[#F8F8FA] border border-gray-200 rounded-lg p-3.5 space-y-2">
                          <label
                            htmlFor={`tracking-${order.id}`}
                            className="flex items-center justify-between gap-2 text-xs font-bold text-gray-800"
                          >
                            <span className="inline-flex items-center gap-1.5">
                              <Link2 className="w-3.5 h-3.5 text-[#9f2089]" aria-hidden="true" />
                              <span>
                                Courier Tracking Link{' '}
                                {order.status === 'Accepted' && (
                                  <span className="text-[#9f2089]">
                                    (Required to Ship)
                                  </span>
                                )}
                              </span>
                            </span>
                            {isSafeHttpUrl(order.trackingUrl) && (
                              <a
                                href={order.trackingUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-[#9f2089] hover:underline font-semibold"
                              >
                                <span>Open Saved Link</span>
                                <ExternalLink className="w-3 h-3" aria-hidden="true" />
                              </a>
                            )}
                          </label>
                          <div className="flex flex-col sm:flex-row gap-2">
                            <input
                              id={`tracking-${order.id}`}
                              type="url"
                              required={order.status === 'Accepted'}
                              value={trackingVal}
                              onChange={(e) => {
                                const val = e.target.value;
                                setTrackingDrafts((prev) => ({
                                  ...prev,
                                  [order.id]: val,
                                }));
                                if (trackingErrors[order.id]) {
                                  setTrackingErrors((prev) => {
                                    const next = { ...prev };
                                    delete next[order.id];
                                    return next;
                                  });
                                }
                              }}
                              placeholder="https://track.delhivery.com/..."
                              className={`flex-1 min-w-0 px-3 py-2 text-xs sm:text-sm bg-white border rounded-md focus:outline-none ${
                                trackingError
                                  ? 'border-red-500 focus:border-red-600'
                                  : 'border-gray-300 focus:border-[#9f2089]'
                              }`}
                            />
                            <button
                              type="button"
                              disabled={updatingOrderId === order.id}
                              onClick={() =>
                                order.status === 'Accepted'
                                  ? handleMoveToShippedWithTracking(order)
                                  : handleSaveTrackingUrlOnly(order)
                              }
                              className="px-4 py-2 min-h-[38px] text-xs font-bold text-white bg-[#9f2089] hover:bg-[#821970] disabled:opacity-60 rounded-md whitespace-nowrap cursor-pointer"
                            >
                              {order.status === 'Accepted'
                                ? 'Ship & Save Link'
                                : 'Save Tracking Link'}
                            </button>
                          </div>
                          {trackingError && (
                            <p className="text-xs font-semibold text-red-600">
                              {trackingError}
                            </p>
                          )}
                        </div>
                      )}

                      {/* Customer Address + Ordered Items */}
                      <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
                        <div className="md:col-span-5 text-sm space-y-1.5">
                          <p className="text-xs font-bold uppercase tracking-wider text-gray-500">
                            Delivery Details
                          </p>
                          <p className="text-gray-900 font-semibold tabular-nums">
                            Phone: {order.phoneNumber || order.whatsappNumber}
                          </p>
                          {order.whatsappNumber &&
                            (!order.phoneNumber ||
                              order.whatsappNumber !== order.phoneNumber ||
                              order.paymentMode === 'Pay Online via UPI') && (
                              <p className="text-gray-700 text-xs font-semibold tabular-nums">
                                WhatsApp: {order.whatsappNumber}
                              </p>
                            )}
                          <p className="text-gray-600 text-xs leading-relaxed">
                            {order.houseStreet
                              ? `${order.houseStreet}, ${order.city || ''}, ${order.state || ''}`
                              : order.address}
                          </p>
                          <p className="text-xs font-semibold text-gray-900 tabular-nums">
                            PIN Code: {order.pinCode}
                          </p>
                        </div>

                        <div className="md:col-span-7 space-y-2.5">
                          <p className="text-xs font-bold uppercase tracking-wider text-gray-500">
                            Ordered Dresses
                          </p>
                          <div className="space-y-2">
                            {order.items.map((item, idx) => (
                              <div
                                key={`${item.productId}-${item.size}-${idx}`}
                                className="flex items-center justify-between gap-3 text-sm bg-gray-50 border border-gray-200 rounded-lg p-2.5"
                              >
                                <div className="flex items-center gap-3 min-w-0">
                                  <div className="w-10 h-13 rounded overflow-hidden bg-gray-100 shrink-0">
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
                                    <p className="text-xs text-gray-500 tabular-nums">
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

                          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-gray-200 text-sm tabular-nums">
                            <div className="text-xs text-gray-500">
                              Subtotal {formatINR(order.subtotal)}
                              {order.couponCode && order.discountAmount > 0 && (
                                <>
                                  {' '}
                                  · Coupon {order.couponCode} (-
                                  {formatINR(order.discountAmount)})
                                </>
                              )}
                            </div>
                            <div className="font-bold text-[#9f2089]">
                              Total: {formatINR(order.totalAmount)}
                            </div>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        );
      })()}
    </div>
  );
}
