export interface SeoOrganizationConfig {
  name: string;
  alternateName: string;
  email: string;
  country: string;
  priceRange: string;
  currenciesAccepted: string;
  paymentAccepted: string;
  logoPath: string;
  developer: {
    name: string;
    founderName: string;
    url: string;
  };
}

export interface SitemapRouteEntry {
  path: string;
  changefreq: 'daily' | 'weekly' | 'monthly';
  priority: string;
}

export const SEO_CONFIG = {
  siteName: 'KAJU COLLECTION',
  alternateNames: ['kajucollection', 'Kaju Collection', 'Kaju Collection Dresses'],
  productionDomain: 'https://kajucollection.unaux.com',
  alternateProductionDomains: ['https://kajucollection.netlify.app'],
  defaultTitle: "KAJU COLLECTION — Women's Boutique Dresses Online",
  titleTemplate: '%s — KAJU COLLECTION',
  defaultDescription:
    "Shop KAJU COLLECTION for curated women's Kurtis, Sarees, Gowns, and festive dresses across India with free delivery and Cash on Delivery.",
  defaultKeywords:
    "KAJU COLLECTION, kajucollection, Kaju Collection, women's boutique dresses, kurtis online, sarees online, festive gowns, ethnic wear India",
  defaultSocialImage: '/og-cover.jpg',
  defaultSocialImageWidth: 1200,
  defaultSocialImageHeight: 630,
  defaultFavicon: '/favicon.svg?v=2',
  locale: 'en_IN',
  language: 'en',
  themeColor: '#9f2089',
  organization: {
    name: 'KAJU COLLECTION',
    alternateName: 'kajucollection',
    email: 'kajucollection0@gmail.com',
    country: 'India',
    priceRange: '₹₹',
    currenciesAccepted: 'INR',
    paymentAccepted: 'Cash on Delivery, UPI',
    logoPath: '/favicon-512x512.png',
    developer: {
      name: 'Codeweave Technology',
      founderName: 'Kanheilal Behera',
      url: 'https://codeweavetechnology.blogspot.com/',
    },
  } satisfies SeoOrganizationConfig,
  // Add verified official profile URLs here when available
  socialProfiles: [] as string[],
  analytics: {
    gaMeasurementId: (import.meta.env.VITE_GA_MEASUREMENT_ID || '').trim(),
    gtmId: (import.meta.env.VITE_GTM_ID || '').trim(),
    googleSiteVerification: (
      import.meta.env.VITE_GSC_VERIFICATION || ''
    ).trim(),
    bingSiteVerification: (
      import.meta.env.VITE_BING_VERIFICATION || ''
    ).trim(),
  },
  sitemap: {
    publicRoutes: [
      {
        path: '/',
        changefreq: 'daily',
        priority: '1.0',
      },
    ] satisfies SitemapRouteEntry[],
    productPathPrefix: '/product/',
    excludedViews: ['admin', 'orders', 'checkout', 'not_found'] as const,
    excludedPaths: ['/admin', '/orders', '/checkout', '/login'] as const,
  },
} as const;

export function getActiveOrigin(): string {
  if (typeof window !== 'undefined' && window.location?.origin) {
    return window.location.origin;
  }
  return SEO_CONFIG.productionDomain;
}
