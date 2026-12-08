import { User } from 'firebase/auth';
import { Banner, DeliveryHistoryEntry, DRESS_SIZES, DressSize, Product } from '../types';

export function formatINR(amount: number): string {
  const safeAmount = Number.isFinite(amount) ? Math.max(0, Math.round(amount)) : 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(safeAmount);
}

export function calculateDiscountPercent(
  originalPrice: number,
  offerPrice: number
): number {
  if (!Number.isFinite(originalPrice) || !Number.isFinite(offerPrice)) return 0;
  if (originalPrice <= 0 || offerPrice >= originalPrice) return 0;
  return Math.round(((originalPrice - offerPrice) / originalPrice) * 100);
}

const SAFE_RASTER_DATA_URI_RE =
  /^data:image\/(png|jpeg|jpg|webp|gif);base64,[a-z0-9+/=]+$/i;

function isPrivateOrLoopbackHost(hostname: string): boolean {
  const host = hostname.toLowerCase();
  if (
    host === 'localhost' ||
    host === '0.0.0.0' ||
    host === '[::1]' ||
    host === '::1' ||
    host.endsWith('.local') ||
    host.endsWith('.internal')
  ) {
    return true;
  }
  const ipv4Match = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (ipv4Match) {
    const [, a, b] = ipv4Match.map(Number);
    if (
      a === 127 ||
      a === 10 ||
      a === 0 ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168)
    ) {
      return true;
    }
  }
  return false;
}

export function isSafeImageUrl(url: string | undefined | null): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  if (!trimmed || trimmed.length > 500000 || /[\r\n\0]/.test(trimmed)) {
    return false;
  }
  if (trimmed.startsWith('/src/assets/')) {
    return !trimmed.includes('..') && !/\s/.test(trimmed);
  }
  if (SAFE_RASTER_DATA_URI_RE.test(trimmed)) {
    return true;
  }
  return parseStrictWebUrl(trimmed) !== null;
}

function parseStrictWebUrl(raw: string | undefined | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 2048 || /[\s\0]/.test(trimmed)) {
    return null;
  }
  if (!/^https?:\/\//i.test(trimmed)) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null;
    }
    // Reject URLs containing embedded username/password credentials (phishing vector)
    if (parsed.username || parsed.password) {
      return null;
    }
    const host = parsed.hostname.toLowerCase();
    if (
      !host ||
      isPrivateOrLoopbackHost(host) ||
      host.startsWith('.') ||
      host.endsWith('.') ||
      host.includes('..')
    ) {
      return null;
    }
    const parts = host.split('.');
    if (parts.length < 2) return null;
    const tld = parts[parts.length - 1];
    if (!/^[a-z]{2,}$/i.test(tld)) return null;
    if (
      !parts.every(
        (part) =>
          /^[a-z0-9-]+$/i.test(part) &&
          !part.startsWith('-') &&
          !part.endsWith('-')
      )
    ) {
      return null;
    }
    return trimmed;
  } catch {
    return null;
  }
}

export function isSafeHttpUrl(url: string | undefined | null): boolean {
  return parseStrictWebUrl(url) !== null;
}

export function normalizeTrackingUrl(raw: string): string | null {
  return parseStrictWebUrl(raw);
}

export function sanitizePlainText(raw: string, maxLength = 200): string {
  return raw
    .replace(/[\u0000-\u001F\u007F<>]/g, '')
    .trim()
    .slice(0, maxLength);
}

export function sanitizeMultilineText(raw: string, maxLength = 1500): string {
  return raw
    .replace(/\r\n?/g, '\n')
    .replace(/[\u0000-\u0009\u000B-\u001F\u007F<>]/g, '')
    .trim()
    .slice(0, maxLength);
}

export function validateStrongPassword(password: string): string | null {
  if (password.length < 8) {
    return 'Password must be at least 8 characters long.';
  }
  if (!/[a-z]/.test(password) || !/[A-Z]/.test(password) || !/[0-9]/.test(password)) {
    return 'Password must include uppercase, lowercase letters, and at least one number.';
  }
  return null;
}

export function getCustomerDeliveryMessage(
  entry: DeliveryHistoryEntry
): string {
  switch (entry.status) {
    case 'Pending':
      return 'Order placed successfully.';
    case 'Accepted':
      return entry.trackingUrl
        ? 'Tracking link updated. Now you can track your order.'
        : 'Order accepted and confirmed.';
    case 'Rejected':
      return 'Order cancelled by the store.';
    case 'Shipped':
      return entry.trackingUrl
        ? 'Order shipped. Now you can track your order.'
        : 'Order shipped via courier.';
    case 'Delivered':
      return entry.trackingUrl && /tracking/i.test(entry.message || '')
        ? 'Tracking link updated. Now you can track your order.'
        : 'Order delivered successfully.';
    default:
      return 'Order status updated.';
  }
}

export function getProductImages(product: Product): string[] {
  const list = Array.isArray(product.imageUrls)
    ? product.imageUrls.map((u) => u.trim()).filter(Boolean)
    : [];
  if (list.length > 0) {
    return list.slice(0, 4);
  }
  return product.imageUrl?.trim() ? [product.imageUrl.trim()] : [];
}

export function getProductSizes(product: Product): DressSize[] {
  if (Array.isArray(product.sizes) && product.sizes.length > 0) {
    const valid = DRESS_SIZES.filter((size) => product.sizes!.includes(size));
    if (valid.length > 0) return valid;
  }
  return [...DRESS_SIZES];
}

export function getSizeStockQuantity(
  product: Product,
  size: DressSize
): number | null {
  if (product.inStock === false) return 0;
  if (
    product.sizeQuantities &&
    typeof product.sizeQuantities[size] === 'number' &&
    Number.isFinite(product.sizeQuantities[size])
  ) {
    return Math.max(0, Math.floor(product.sizeQuantities[size]!));
  }
  if (
    typeof product.stockQuantity === 'number' &&
    Number.isFinite(product.stockQuantity)
  ) {
    return Math.max(0, Math.floor(product.stockQuantity));
  }
  return null;
}

export function isSizeOutOfStock(product: Product, size: DressSize): boolean {
  if (isProductOutOfStock(product)) return true;
  if (
    product.sizeQuantities &&
    typeof product.sizeQuantities[size] === 'number'
  ) {
    return product.sizeQuantities[size]! <= 0;
  }
  return false;
}

export function getBannerImages(banner: Banner): string[] {
  const list = Array.isArray(banner.imageUrls)
    ? banner.imageUrls.map((u) => u.trim()).filter(Boolean)
    : [];
  if (list.length > 0) {
    return list.slice(0, 4);
  }
  return banner.imageUrl?.trim() ? [banner.imageUrl.trim()] : [];
}

export function getProductReviewCount(product: Product): number {
  if (typeof product.reviewCount === 'number' && product.reviewCount > 0) {
    return product.reviewCount;
  }
  let hash = 0;
  for (let i = 0; i < product.id.length; i++) {
    hash = (hash * 31 + product.id.charCodeAt(i)) % 1000;
  }
  return 64 + (hash % 320);
}

export function compressImageFileToDataUrl(
  file: File,
  maxDimension = 900,
  quality = 0.78
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (!result) {
        reject(new Error('Empty image data.'));
        return;
      }

      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file.'));
      img.onload = () => {
        const scale = Math.min(
          1,
          maxDimension / Math.max(img.width || 1, img.height || 1)
        );
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(result);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
  });
}

export function generateKajuOrderId(): string {
  const timePart = String(Date.now()).slice(-5);
  const randPart = String(Math.floor(100 + Math.random() * 900));
  return `KAJU${timePart}${randPart}`;
}

export function formatOrderDisplayId(orderId: string): string {
  const upper = orderId.trim().toUpperCase();
  if (upper.startsWith('KAJU')) return upper;
  return `KAJU${upper.slice(0, 8)}`;
}

export function getOrderLabelNumber(
  orderId: string,
  existing?: string | null
): string {
  if (existing?.trim()) return existing.trim().toUpperCase();
  return `LBL-${formatOrderDisplayId(orderId)}`;
}

export function getOrderInvoiceNumber(
  orderId: string,
  existing?: string | null
): string {
  if (existing?.trim()) return existing.trim().toUpperCase();
  return `INV-${formatOrderDisplayId(orderId)}`;
}

export function numberToIndianWords(amount: number): string {
  const n = Math.max(0, Math.round(amount));
  if (n === 0) return 'Zero Rupees Only';

  const ones = [
    '',
    'One',
    'Two',
    'Three',
    'Four',
    'Five',
    'Six',
    'Seven',
    'Eight',
    'Nine',
    'Ten',
    'Eleven',
    'Twelve',
    'Thirteen',
    'Fourteen',
    'Fifteen',
    'Sixteen',
    'Seventeen',
    'Eighteen',
    'Nineteen',
  ];
  const tens = [
    '',
    '',
    'Twenty',
    'Thirty',
    'Forty',
    'Fifty',
    'Sixty',
    'Seventy',
    'Eighty',
    'Ninety',
  ];

  const twoDigits = (num: number): string => {
    if (num === 0) return '';
    if (num < 20) return ones[num];
    const t = Math.floor(num / 10);
    const o = num % 10;
    return o ? `${tens[t]} ${ones[o]}` : tens[t];
  };

  const parts: string[] = [];
  const crore = Math.floor(n / 10000000);
  const lakh = Math.floor((n % 10000000) / 100000);
  const thousand = Math.floor((n % 100000) / 1000);
  const hundred = Math.floor((n % 1000) / 100);
  const rest = n % 100;

  if (crore > 0) parts.push(`${twoDigits(crore)} Crore`);
  if (lakh > 0) parts.push(`${twoDigits(lakh)} Lakh`);
  if (thousand > 0) parts.push(`${twoDigits(thousand)} Thousand`);
  if (hundred > 0) parts.push(`${ones[hundred]} Hundred`);
  if (rest > 0) parts.push(twoDigits(rest));

  return `${parts.join(' ')} Rupees Only`;
}

export function getUserDisplayName(user: User | null | undefined): string {
  if (!user) return 'User';
  if (user.displayName?.trim()) return user.displayName.trim();

  const providerName = user.providerData
    ?.find((p) => p.displayName?.trim())
    ?.displayName?.trim();
  if (providerName) return providerName;

  if (user.email?.trim()) {
    const localPart = user.email.split('@')[0] || '';
    const words = localPart
      .replace(/[._-]+/g, ' ')
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1));
    if (words.length > 0) return words.join(' ');
  }

  return 'User';
}

export function getUserPhotoUrl(user: User | null | undefined): string | null {
  if (!user) return null;
  const direct = user.photoURL?.trim();
  if (isSafeImageUrl(direct)) return direct!;

  const providerPhoto = user.providerData
    ?.find((p) => isSafeImageUrl(p.photoURL))
    ?.photoURL?.trim();
  return providerPhoto || null;
}

export function getUserInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function isProductOutOfStock(product: Product): boolean {
  if (product.inStock === false) return true;
  if (
    typeof product.stockQuantity === 'number' &&
    product.stockQuantity <= 0
  ) {
    return true;
  }
  if (product.sizeQuantities) {
    const offered = getProductSizes(product);
    const hasTrackedSizes = offered.some(
      (size) => typeof product.sizeQuantities?.[size] === 'number'
    );
    if (
      hasTrackedSizes &&
      offered.every((size) => (product.sizeQuantities?.[size] ?? 0) <= 0)
    ) {
      return true;
    }
  }
  return false;
}
