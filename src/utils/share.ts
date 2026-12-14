import { Product, ProductReview } from '../types';
import {
  calculateDiscountPercent,
  formatINR,
  getProductImages,
  getProductSizes,
  isProductOutOfStock,
  isSizeOutOfStock,
} from './format';

export interface SharePayload {
  kind: 'product' | 'store';
  title: string;
  subtitle: string;
  description: string;
  priceText?: string;
  originalPriceText?: string;
  discountPercent?: number;
  rating?: number;
  reviewCount?: number;
  sizesText?: string;
  imageUrl: string;
  url: string;
  richMessage: string;
  shortSocialText: string;
  whatsappHref: string;
  facebookHref: string;
  twitterHref: string;
  telegramHref: string;
  linkedinHref: string;
}

function getBaseOriginAndPath(): { origin: string; pathname: string } {
  if (typeof window === 'undefined') {
    return { origin: 'https://kajucollection.unaux.com', pathname: '/' };
  }
  const rawPath = window.location.pathname || '/';
  const cleanPath = rawPath === '/index.html' ? '/' : rawPath;
  return {
    origin: window.location.origin,
    pathname: cleanPath,
  };
}

export function getStoreShareUrl(): string {
  const { origin, pathname } = getBaseOriginAndPath();
  return `${origin}${pathname}`;
}

export function getCategoryShareUrl(category: string): string {
  const base = getStoreShareUrl();
  const cleanCat = category.trim();
  if (!cleanCat || cleanCat.toLowerCase() === 'all') return base;
  return `${base}?category=${encodeURIComponent(cleanCat)}`;
}

export function getProductShareUrl(productId: string): string {
  const { origin, pathname } = getBaseOriginAndPath();
  const encoded = encodeURIComponent(productId);
  return `${origin}${pathname}?product=${encoded}`;
}

function cleanSnippet(text: string | undefined, maxLen = 155): string {
  const normalized = (text || '').replace(/\s+/g, ' ').trim();
  if (!normalized) return '';
  if (normalized.length <= maxLen) return normalized;
  return `${normalized.slice(0, maxLen - 1).trimEnd()}…`;
}

function buildSocialLinks(url: string, richMessage: string, shortSocialText: string) {
  const encodedUrl = encodeURIComponent(url);
  const encodedRich = encodeURIComponent(richMessage);
  const encodedShort = encodeURIComponent(shortSocialText);

  return {
    whatsappHref: `https://wa.me/?text=${encodedRich}`,
    facebookHref: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}&quote=${encodedShort}`,
    twitterHref: `https://twitter.com/intent/tweet?text=${encodedShort}&url=${encodedUrl}`,
    telegramHref: `https://t.me/share/url?url=${encodedUrl}&text=${encodedShort}`,
    linkedinHref: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
  };
}

export function buildProductSharePayload(
  product: Product,
  reviews: ProductReview[] = []
): SharePayload {
  const productReviews = reviews.filter((r) => r.productId === product.id);
  const reviewCount = productReviews.length;
  const avgRating =
    reviewCount > 0
      ? Math.min(
          5,
          Math.max(
            1,
            productReviews.reduce((sum, r) => sum + (Number(r.rating) || 0), 0) /
              reviewCount
          )
        )
      : 0;

  const discountPercent = calculateDiscountPercent(
    product.originalPrice,
    product.offerPrice
  );
  const images = getProductImages(product);
  const primaryImage = images[0] || product.imageUrl || '/og-cover.jpg';

  const availableSizes = getProductSizes(product).filter(
    (s) => !isSizeOutOfStock(product, s)
  );
  const outOfStock = isProductOutOfStock(product);
  const sizesText = outOfStock
    ? 'Currently Out of Stock'
    : availableSizes.length > 0
      ? `Sizes: ${availableSizes.join(', ')}`
      : '';

  const priceText = formatINR(product.offerPrice);
  const originalPriceText =
    product.originalPrice > product.offerPrice
      ? formatINR(product.originalPrice)
      : undefined;

  const rawDesc =
    product.description ||
    product.aboutItem ||
    (product.fabric
      ? `Crafted in ${product.fabric} — curated ${product.category || 'boutique dress'} from KAJU COLLECTION.`
      : `Curated ${product.category || 'women’s boutique dress'} from KAJU COLLECTION with Free Delivery across India.`);
  const description = cleanSnippet(rawDesc, 165);

  const ratingLine =
    reviewCount > 0
      ? `⭐ Rating: ${avgRating.toFixed(1)}/5 (${reviewCount} verified ${reviewCount === 1 ? 'review' : 'reviews'})`
      : '✨ Boutique Featured Arrival';

  const priceLine = originalPriceText
    ? `💰 Offer Price: ${priceText} (MRP ${originalPriceText}${discountPercent > 0 ? ` · ${discountPercent}% OFF` : ''})`
    : `💰 Price: ${priceText}`;

  const url = getProductShareUrl(product.id);

  const messageLines = [
    `✨ *KAJU COLLECTION*`,
    `*${product.title}*`,
    priceLine,
    ratingLine,
    sizesText ? `👗 ${sizesText}` : '',
    description ? `📝 ${description}` : '',
    `🚚 Free Delivery Across India · COD & UPI Available`,
    `🛍️ Order here: ${url}`,
  ].filter(Boolean);

  const richMessage = messageLines.join('\n');

  const shortParts = [
    `${product.title} — ${priceText}`,
    discountPercent > 0 ? `(${discountPercent}% OFF)` : '',
    reviewCount > 0 ? `· ★ ${avgRating.toFixed(1)}/5 (${reviewCount})` : '',
    description ? `— ${cleanSnippet(rawDesc, 85)}` : '',
    'at KAJU COLLECTION',
  ].filter(Boolean);
  const shortSocialText = shortParts.join(' ');

  const links = buildSocialLinks(url, richMessage, shortSocialText);

  return {
    kind: 'product',
    title: product.title,
    subtitle: product.category || 'Boutique Collection',
    description,
    priceText,
    originalPriceText,
    discountPercent,
    rating: reviewCount > 0 ? avgRating : undefined,
    reviewCount,
    sizesText,
    imageUrl: primaryImage,
    url,
    richMessage,
    shortSocialText,
    ...links,
  };
}

export function buildStoreSharePayload(): SharePayload {
  const url = getStoreShareUrl();
  const title = "KAJU COLLECTION — Women's Boutique Dresses Online";
  const description =
    "Explore curated women's Kurtis, Sarees, Gowns, and festive ethnic wear with Free Delivery across India, Cash on Delivery, and UPI payments.";

  const richMessage = [
    '✨ *KAJU COLLECTION — Women’s Boutique Dresses*',
    '👗 Curated Kurtis, Sarees, Gowns & Festive Ethnic Wear',
    '🚚 Free Delivery Across India · Cash on Delivery & Instant UPI',
    '🔁 7-Day Easy Returns & Size Exchanges',
    `🛍️ Shop Now: ${url}`,
  ].join('\n');

  const shortSocialText =
    "Shop KAJU COLLECTION for curated women's Kurtis, Sarees, Gowns & festive dresses with Free Delivery across India & COD!";

  const links = buildSocialLinks(url, richMessage, shortSocialText);

  return {
    kind: 'store',
    title,
    subtitle: 'Official Boutique Store',
    description,
    imageUrl: '/og-cover.jpg',
    url,
    richMessage,
    shortSocialText,
    ...links,
  };
}

function sanitizeFileSlug(value: string): string {
  const cleaned = value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return cleaned || 'kaju-collection-dress';
}

export async function createShareImageFile(
  imageUrl: string,
  title: string
): Promise<File | null> {
  if (!imageUrl || typeof window === 'undefined' || typeof File === 'undefined') {
    return null;
  }

  let objectUrl: string | null = null;
  try {
    let imgSrc = imageUrl;

    if (!imageUrl.startsWith('data:') && !imageUrl.startsWith('blob:')) {
      try {
        const response = await fetch(imageUrl, { mode: 'cors' });
        if (response.ok) {
          const blob = await response.blob();
          if (blob.type.startsWith('image/')) {
            objectUrl = URL.createObjectURL(blob);
            imgSrc = objectUrl;
          }
        }
      } catch {
        // Fallback to Image element directly if fetch fails
      }
    }

    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      if (!imgSrc.startsWith('data:') && !imgSrc.startsWith('blob:')) {
        el.crossOrigin = 'anonymous';
      }
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Image decode failed'));
      el.src = imgSrc;
    });

    const maxSide = 1200;
    const scale = Math.min(
      1,
      maxSide / Math.max(img.naturalWidth || 1, img.naturalHeight || 1)
    );
    const width = Math.max(1, Math.round((img.naturalWidth || 800) * scale));
    const height = Math.max(1, Math.round((img.naturalHeight || 800) * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);

    const jpegBlob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/jpeg', 0.9)
    );
    if (!jpegBlob) return null;

    return new File([jpegBlob], `${sanitizeFileSlug(title)}.jpg`, {
      type: 'image/jpeg',
    });
  } catch {
    return null;
  } finally {
    if (objectUrl) {
      URL.revokeObjectURL(objectUrl);
    }
  }
}
