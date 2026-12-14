import { SEO_CONFIG } from '../config/seo.config';

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

let initialized = false;

function isConfiguredToken(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  const upper = trimmed.toUpperCase();
  return (
    !upper.includes('MY_') &&
    !upper.includes('YOUR_') &&
    !upper.includes('PLACEHOLDER') &&
    !upper.includes('XXXX')
  );
}

function setVerificationMeta(name: string, content: string): void {
  if (typeof document === 'undefined' || !isConfiguredToken(content)) return;
  let el = document.querySelector<HTMLMetaElement>(`meta[name="${name}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.name = name;
    document.head.appendChild(el);
  }
  el.content = content;
}

export function initAnalyticsAndVerification(): void {
  if (initialized || typeof window === 'undefined' || typeof document === 'undefined') {
    return;
  }
  initialized = true;

  const {
    googleSiteVerification,
    bingSiteVerification,
    gaMeasurementId,
    gtmId,
  } = SEO_CONFIG.analytics;

  setVerificationMeta('google-site-verification', googleSiteVerification);
  setVerificationMeta('msvalidate.01', bingSiteVerification);

  if (isConfiguredToken(gtmId) && /^GTM-[A-Z0-9]+$/i.test(gtmId)) {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({
      'gtm.start': Date.now(),
      event: 'gtm.js',
    });
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(gtmId)}`;
    document.head.appendChild(script);
  }

  if (
    isConfiguredToken(gaMeasurementId) &&
    /^G-[A-Z0-9]+$/i.test(gaMeasurementId)
  ) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag(...args: unknown[]) {
      window.dataLayer?.push(args);
    };
    window.gtag('js', new Date());
    window.gtag('config', gaMeasurementId, { send_page_view: false });

    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaMeasurementId)}`;
    document.head.appendChild(script);
  }
}

export function trackSeoPageView(pageUrl: string, pageTitle: string): void {
  if (typeof window === 'undefined') return;
  const { gaMeasurementId } = SEO_CONFIG.analytics;
  if (
    typeof window.gtag === 'function' &&
    isConfiguredToken(gaMeasurementId) &&
    /^G-[A-Z0-9]+$/i.test(gaMeasurementId)
  ) {
    window.gtag('event', 'page_view', {
      page_title: pageTitle,
      page_location: pageUrl,
    });
  }
}
