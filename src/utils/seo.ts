import { AppView } from '../components/Header';
import { getActiveOrigin, SEO_CONFIG } from '../config/seo.config';
import { Product, ProductReview } from '../types';
import { trackSeoPageView } from './analytics';
import { formatINR, getProductImages, isProductOutOfStock } from './format';
import {
  getCategoryShareUrl,
  getProductShareUrl,
  getStoreShareUrl,
} from './share';

const INDEX_ROBOTS =
  'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';
const NOINDEX_ROBOTS = 'noindex, nofollow';

function setMetaContent(
  selector: string,
  attrName: 'name' | 'property',
  attrValue: string,
  content: string
): void {
  let el = document.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.content = content;
}

function removeMetaIfExists(selector: string): void {
  const el = document.querySelector(selector);
  if (el) el.remove();
}

function getAbsoluteShareImage(
  rawUrl: string | undefined,
  origin: string
): string {
  if (!rawUrl) return `${origin}${SEO_CONFIG.defaultSocialImage}`;
  const trimmed = rawUrl.trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (trimmed.startsWith('/')) return `${origin}${trimmed}`;
  // Data URIs are not readable by external social/search crawlers; fall back to 1200x630 cover
  return `${origin}${SEO_CONFIG.defaultSocialImage}`;
}

function truncateSeo(text: string, maxLen: number): string {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (cleaned.length <= maxLen) return cleaned;
  return `${cleaned.slice(0, maxLen - 1).trimEnd()}…`;
}

export function updateDynamicSeo(params: {
  currentView: AppView;
  activeProduct: Product | null;
  products: Product[];
  reviews: ProductReview[];
  selectedCategory: string;
  searchQuery?: string;
}): void {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;

  const {
    currentView,
    activeProduct,
    products,
    reviews,
    selectedCategory,
    searchQuery = '',
  } = params;
  const origin = getActiveOrigin();

  let pageTitle: string = SEO_CONFIG.defaultTitle;
  let pageDescription: string = SEO_CONFIG.defaultDescription;
  let canonicalUrl = getStoreShareUrl();
  let ogType = 'website';
  let ogImage = `${origin}${SEO_CONFIG.defaultSocialImage}`;
  let ogImageAlt: string = SEO_CONFIG.defaultTitle;
  let robotsDirective = INDEX_ROBOTS;

  if (currentView === 'product') {
    if (activeProduct) {
      const productReviews = reviews.filter(
        (r) => r.productId === activeProduct.id
      );
      const reviewCount = productReviews.length;
      const avgRating =
        reviewCount > 0
          ? Math.min(
              5,
              Math.max(
                1,
                productReviews.reduce(
                  (s, r) => s + (Number(r.rating) || 0),
                  0
                ) / reviewCount
              )
            )
          : 0;

      const priceLabel = formatINR(activeProduct.offerPrice);
      const ratingSuffix =
        reviewCount > 0 ? ` · ★ ${avgRating.toFixed(1)} (${reviewCount})` : '';

      pageTitle = truncateSeo(
        `${activeProduct.title} (${priceLabel}) — ${SEO_CONFIG.siteName}`,
        65
      );

      const rawDesc =
        activeProduct.description ||
        activeProduct.aboutItem ||
        `Buy ${activeProduct.title} at ${priceLabel}${ratingSuffix} from ${SEO_CONFIG.siteName}.`;
      pageDescription = truncateSeo(
        `${rawDesc} ${priceLabel}${ratingSuffix} · Free Delivery & Cash on Delivery.`,
        160
      );

      canonicalUrl = getProductShareUrl(activeProduct.id);
      ogType = 'product';
      const images = getProductImages(activeProduct);
      ogImage = getAbsoluteShareImage(
        images[0] || activeProduct.imageUrl,
        origin
      );
      ogImageAlt = `${activeProduct.title} — ${SEO_CONFIG.siteName}`;

      setMetaContent(
        'meta[property="product:price:amount"]',
        'property',
        'product:price:amount',
        String(activeProduct.offerPrice)
      );
      setMetaContent(
        'meta[property="product:price:currency"]',
        'property',
        'product:price:currency',
        SEO_CONFIG.organization.currenciesAccepted
      );
    } else {
      robotsDirective = NOINDEX_ROBOTS;
      pageTitle = `Dress Not Found — ${SEO_CONFIG.siteName}`;
      pageDescription =
        'This dress is no longer available. Browse all curated Kurtis, Sarees, and Gowns at KAJU COLLECTION.';
      removeMetaIfExists('meta[property="product:price:amount"]');
      removeMetaIfExists('meta[property="product:price:currency"]');
    }
  } else {
    removeMetaIfExists('meta[property="product:price:amount"]');
    removeMetaIfExists('meta[property="product:price:currency"]');

    if (currentView === 'storefront') {
      const cleanQuery = searchQuery.trim();
      const hasCategory =
        selectedCategory && selectedCategory.toLowerCase() !== 'all';

      if (cleanQuery.length > 0) {
        robotsDirective = 'noindex, follow';
        canonicalUrl = hasCategory
          ? getCategoryShareUrl(selectedCategory)
          : getStoreShareUrl();
        pageTitle = truncateSeo(
          `Search: ${cleanQuery} — ${SEO_CONFIG.siteName}`,
          65
        );
        pageDescription = truncateSeo(
          `Browse search results for "${cleanQuery}" at ${SEO_CONFIG.siteName} with Free Delivery across India and Cash on Delivery.`,
          160
        );
      } else if (hasCategory) {
        canonicalUrl = getCategoryShareUrl(selectedCategory);
        pageTitle = truncateSeo(
          `${selectedCategory} Dresses Online — ${SEO_CONFIG.siteName}`,
          60
        );
        pageDescription = truncateSeo(
          `Shop curated ${selectedCategory} dresses at ${SEO_CONFIG.siteName} with Free Delivery across India, Cash on Delivery, and UPI.`,
          160
        );
      }
    } else if (currentView === 'orders') {
      robotsDirective = NOINDEX_ROBOTS;
      pageTitle = `My Orders & Delivery Tracking — ${SEO_CONFIG.siteName}`;
      pageDescription =
        'Track your KAJU COLLECTION dress orders, shipment status, and invoices.';
    } else if (currentView === 'checkout') {
      robotsDirective = NOINDEX_ROBOTS;
      pageTitle = `Secure Checkout — ${SEO_CONFIG.siteName}`;
      pageDescription =
        'Complete your KAJU COLLECTION order securely with Cash on Delivery or UPI.';
    } else if (currentView === 'admin') {
      robotsDirective = NOINDEX_ROBOTS;
      pageTitle = `Store Administration — ${SEO_CONFIG.siteName}`;
      pageDescription = `Private store management console for ${SEO_CONFIG.siteName}.`;
    } else if (currentView === 'not_found') {
      robotsDirective = NOINDEX_ROBOTS;
      pageTitle = `Page Not Found (404) — ${SEO_CONFIG.siteName}`;
      pageDescription =
        'The page you requested could not be found. Explore women’s Kurtis, Sarees, and Gowns at KAJU COLLECTION.';
      canonicalUrl = `${origin}/`;
    }
  }

  document.title = pageTitle;

  let canonicalLink = document.querySelector<HTMLLinkElement>(
    'link[rel="canonical"]'
  );
  if (!canonicalLink) {
    canonicalLink = document.createElement('link');
    canonicalLink.rel = 'canonical';
    document.head.appendChild(canonicalLink);
  }
  canonicalLink.href = canonicalUrl;

  setMetaContent('meta[name="robots"]', 'name', 'robots', robotsDirective);
  setMetaContent(
    'meta[name="googlebot"]',
    'name',
    'googlebot',
    robotsDirective
  );
  setMetaContent(
    'meta[name="description"]',
    'name',
    'description',
    pageDescription
  );
  setMetaContent('meta[property="og:type"]', 'property', 'og:type', ogType);
  setMetaContent('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
  setMetaContent('meta[property="og:title"]', 'property', 'og:title', pageTitle);
  setMetaContent(
    'meta[property="og:description"]',
    'property',
    'og:description',
    pageDescription
  );
  setMetaContent('meta[property="og:image"]', 'property', 'og:image', ogImage);
  setMetaContent(
    'meta[property="og:image:secure_url"]',
    'property',
    'og:image:secure_url',
    ogImage
  );
  setMetaContent(
    'meta[property="og:image:alt"]',
    'property',
    'og:image:alt',
    ogImageAlt
  );

  setMetaContent(
    'meta[name="twitter:title"]',
    'name',
    'twitter:title',
    pageTitle
  );
  setMetaContent(
    'meta[name="twitter:description"]',
    'name',
    'twitter:description',
    pageDescription
  );
  setMetaContent(
    'meta[name="twitter:image"]',
    'name',
    'twitter:image',
    ogImage
  );
  setMetaContent(
    'meta[name="twitter:image:alt"]',
    'name',
    'twitter:image:alt',
    ogImageAlt
  );

  // Dynamic Schema.org JSON-LD (only for public indexable views; avoids private data exposure)
  const scriptId = 'kaju-dynamic-jsonld';
  let jsonLdScript = document.getElementById(
    scriptId
  ) as HTMLScriptElement | null;
  if (!jsonLdScript) {
    jsonLdScript = document.createElement('script');
    jsonLdScript.id = scriptId;
    jsonLdScript.type = 'application/ld+json';
    document.head.appendChild(jsonLdScript);
  }

  if (robotsDirective === NOINDEX_ROBOTS) {
    jsonLdScript.textContent = '';
  } else if (currentView === 'product' && activeProduct) {
    const productReviews = reviews.filter(
      (r) => r.productId === activeProduct.id
    );
    const reviewCount = productReviews.length;
    const avgRating =
      reviewCount > 0
        ? Math.min(
            5,
            Math.max(
              1,
              productReviews.reduce(
                (s, r) => s + (Number(r.rating) || 0),
                0
              ) / reviewCount
            )
          )
        : 0;
    const outOfStock = isProductOutOfStock(activeProduct);
    const images = getProductImages(activeProduct).map((img) =>
      getAbsoluteShareImage(img, origin)
    );

    const productSchema: Record<string, unknown> = {
      '@type': 'Product',
      name: activeProduct.title,
      description:
        activeProduct.description ||
        activeProduct.aboutItem ||
        `${activeProduct.title} from ${SEO_CONFIG.siteName}`,
      sku: activeProduct.id,
      category: activeProduct.category || "Women's Dresses",
      image:
        images.length > 0
          ? images
          : [`${origin}${SEO_CONFIG.defaultSocialImage}`],
      brand: {
        '@type': 'Brand',
        name: SEO_CONFIG.siteName,
      },
      offers: {
        '@type': 'Offer',
        url: canonicalUrl,
        priceCurrency: SEO_CONFIG.organization.currenciesAccepted,
        price: String(activeProduct.offerPrice),
        availability: outOfStock
          ? 'https://schema.org/OutOfStock'
          : 'https://schema.org/InStock',
        itemCondition: 'https://schema.org/NewCondition',
        seller: {
          '@type': 'Organization',
          name: SEO_CONFIG.siteName,
        },
      },
    };

    if (reviewCount > 0) {
      productSchema.aggregateRating = {
        '@type': 'AggregateRating',
        ratingValue: avgRating.toFixed(1),
        reviewCount: String(reviewCount),
        bestRating: '5',
        worstRating: '1',
      };
      productSchema.review = productReviews.slice(0, 5).map((r) => ({
        '@type': 'Review',
        author: {
          '@type': 'Person',
          name: r.customerName || 'Verified Customer',
        },
        reviewRating: {
          '@type': 'Rating',
          ratingValue: String(r.rating),
          bestRating: '5',
          worstRating: '1',
        },
        ...(r.comment ? { reviewBody: r.comment } : {}),
      }));
    }

    const breadcrumbSchema = {
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Home',
          item: getStoreShareUrl(),
        },
        ...(activeProduct.category
          ? [
              {
                '@type': 'ListItem',
                position: 2,
                name: activeProduct.category,
                item: getCategoryShareUrl(activeProduct.category),
              },
            ]
          : []),
        {
          '@type': 'ListItem',
          position: activeProduct.category ? 3 : 2,
          name: activeProduct.title,
          item: canonicalUrl,
        },
      ],
    };

    jsonLdScript.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebPage',
          name: pageTitle,
          description: pageDescription,
          url: canonicalUrl,
          inLanguage: 'en-IN',
        },
        productSchema,
        breadcrumbSchema,
      ],
    });
  } else if (currentView === 'storefront') {
    const itemListElements = products.slice(0, 20).map((item, idx) => {
      const itemReviews = reviews.filter((r) => r.productId === item.id);
      const count = itemReviews.length;
      const avg =
        count > 0
          ? Math.min(
              5,
              Math.max(
                1,
                itemReviews.reduce((s, r) => s + (Number(r.rating) || 0), 0) /
                  count
              )
            )
          : 0;
      const itemImages = getProductImages(item);
      const itemOutOfStock = isProductOutOfStock(item);

      return {
        '@type': 'ListItem',
        position: idx + 1,
        item: {
          '@type': 'Product',
          name: item.title,
          url: getProductShareUrl(item.id),
          image: getAbsoluteShareImage(itemImages[0] || item.imageUrl, origin),
          category: item.category || "Women's Dresses",
          brand: {
            '@type': 'Brand',
            name: SEO_CONFIG.siteName,
          },
          offers: {
            '@type': 'Offer',
            priceCurrency: SEO_CONFIG.organization.currenciesAccepted,
            price: String(item.offerPrice),
            availability: itemOutOfStock
              ? 'https://schema.org/OutOfStock'
              : 'https://schema.org/InStock',
          },
          ...(count > 0
            ? {
                aggregateRating: {
                  '@type': 'AggregateRating',
                  ratingValue: avg.toFixed(1),
                  reviewCount: String(count),
                  bestRating: '5',
                  worstRating: '1',
                },
              }
            : {}),
        },
      };
    });

    const hasCategory =
      selectedCategory && selectedCategory.toLowerCase() !== 'all';

    jsonLdScript.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'CollectionPage',
          name: pageTitle,
          description: pageDescription,
          url: canonicalUrl,
          inLanguage: 'en-IN',
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            {
              '@type': 'ListItem',
              position: 1,
              name: 'Home',
              item: getStoreShareUrl(),
            },
            ...(hasCategory
              ? [
                  {
                    '@type': 'ListItem',
                    position: 2,
                    name: selectedCategory,
                    item: getCategoryShareUrl(selectedCategory),
                  },
                ]
              : []),
          ],
        },
        ...(itemListElements.length > 0
          ? [
              {
                '@type': 'ItemList',
                name: hasCategory
                  ? `${SEO_CONFIG.siteName} ${selectedCategory}`
                  : `${SEO_CONFIG.siteName} Boutique Dress Catalog`,
                numberOfItems: products.length,
                itemListElement: itemListElements,
              },
            ]
          : []),
      ],
    });
  } else {
    jsonLdScript.textContent = '';
  }

  trackSeoPageView(canonicalUrl, pageTitle);
}
