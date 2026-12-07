import { User } from 'firebase/auth';
import { Banner, Product } from '../types';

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

export function isSafeImageUrl(url: string | undefined | null): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  return (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('/src/assets/') ||
    trimmed.startsWith('data:image/')
  );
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
