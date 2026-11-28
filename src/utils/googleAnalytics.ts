/**
 * Google Analytics 4 integration for Baglongfan.
 *
 * To activate:
 *   1. Create a GA4 property at https://analytics.google.com
 *   2. Set VITE_GA_MEASUREMENT_ID="G-XXXXXXXXXX" in .env (or Vercel Environment Variables)
 *
 * Tracks SPA page views on initial load and route changes, plus custom
 * B2B events (quote submissions, catalog downloads, WhatsApp clicks, etc.).
 */

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

let initializedId: string | null = null;

function isValidGa4MeasurementId(raw: string): boolean {
  const clean = raw.trim();
  if (!clean || /^G-X+$/i.test(clean)) return false;
  return /^G-[A-Z0-9]{4,}$/i.test(clean);
}

/**
 * Initialize GA4 from VITE_GA_MEASUREMENT_ID or explicit measurementId.
 * Safe to call multiple times — injects script tag once per measurement ID.
 */
export function initGoogleAnalytics(measurementId?: string): boolean {
  if (typeof window === 'undefined') return false;

  const id = (
    measurementId ??
    (import.meta.env.VITE_GA_MEASUREMENT_ID as string | undefined) ??
    ''
  ).trim();

  if (!isValidGa4MeasurementId(id)) {
    return false;
  }

  if (initializedId === id) return true;

  window.dataLayer = window.dataLayer || [];
  if (!window.gtag) {
    window.gtag = function gtag(...args: unknown[]) {
      window.dataLayer!.push(args);
    };
  }

  if (!document.querySelector(`script[data-ga-id="${id}"]`)) {
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
    script.setAttribute('data-ga-id', id);
    document.head.appendChild(script);
  }

  window.gtag('js', new Date());
  window.gtag('config', id, {
    send_page_view: false, // Tracked explicitly on initial mount and route changes
    cookie_flags: 'SameSite=None;Secure',
  });

  initializedId = id;
  return true;
}

export function isGoogleAnalyticsActive(): boolean {
  return initializedId !== null;
}

/**
 * Track a virtual page view on initial load or SPA navigation.
 */
export function trackPageView(pagePath: string, pageTitle?: string): void {
  if (typeof window === 'undefined' || !window.gtag || !initializedId) return;
  try {
    window.gtag('event', 'page_view', {
      page_path: pagePath,
      page_title: pageTitle || document.title,
      page_location: window.location.href,
    });
  } catch {
    // Ignore ad-blocker or sandbox restrictions
  }
}

/**
 * Track a custom B2B event (quote submission, catalog download, WhatsApp click, etc.)
 */
export function trackGAEvent(
  eventName: string,
  params?: Record<string, string | number | boolean>
): void {
  if (typeof window === 'undefined' || !window.gtag || !initializedId) return;
  try {
    window.gtag('event', eventName, params ?? {});
  } catch {
    // Ignore ad-blocker restrictions
  }
}

// Pre-built B2B event helpers for Baglongfan
export const GA_EVENTS = {
  /** Buyer submitted a wholesale quote request */
  quoteSubmitted: (quoteType: string, referenceCode: string) =>
    trackGAEvent('generate_lead', {
      event_category: 'Quote',
      event_label: quoteType,
      value: 1,
      quote_type: quoteType,
      reference_code: referenceCode,
    }),

  /** Buyer downloaded the PDF catalog */
  catalogDownloaded: (source: string) =>
    trackGAEvent('file_download', {
      event_category: 'Catalog',
      event_label: source,
      file_name: 'Baglongfan-Reference-Catalog.pdf',
    }),

  /** Buyer clicked WhatsApp to chat */
  whatsAppClicked: (source: string) =>
    trackGAEvent('contact', {
      event_category: 'WhatsApp',
      event_label: source,
      method: 'whatsapp',
    }),

  /** Buyer viewed a specific product detail page */
  productViewed: (modelCode: string, productName: string) =>
    trackGAEvent('view_item', {
      event_category: 'Product',
      event_label: modelCode,
      item_name: productName,
      item_id: modelCode,
    }),

  /** Buyer submitted a contact inquiry */
  contactSubmitted: () =>
    trackGAEvent('generate_lead', {
      event_category: 'Contact',
      event_label: 'contact_form',
    }),

  /** Buyer changed language */
  languageChanged: (langCode: string) =>
    trackGAEvent('select_content', {
      event_category: 'Language',
      event_label: langCode,
      content_type: 'language',
    }),
} as const;
