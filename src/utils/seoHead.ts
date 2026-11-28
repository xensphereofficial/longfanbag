import { useEffect, useRef } from 'react';
import type { LanguageCode } from '../types/baglongfan';

/**
 * Dynamic <head> SEO manager for SPA.
 * Updates document title, meta description, keywords, canonical URL,
 * Open Graph, Twitter cards, and page-specific JSON-LD structured data
 * (Product schema on product pages, Article schema on sourcing guides)
 * on every route change.
 */

export interface SeoExtra {
  modelCode?: string;
  productName?: string;
  productDescription?: string;
  productImage?: string;
  productPriceUsd?: number;
  productPriceMaxUsd?: number;
  productMaterials?: string;
  slug?: string;
  guideTitle?: string;
  guideExcerpt?: string;
  guideImage?: string;
  guideCategory?: string;
  language?: LanguageCode;
}

interface SeoConfig {
  title: string;
  description: string;
  keywords?: string;
  canonicalPath: string;
  ogImage?: string;
  ogType?: string;
  noIndex?: boolean;
  jsonLd?: Record<string, unknown>;
}

const DEFAULT_DOMAIN = 'https://baglongfan.com';
const SITE_NAME = 'Baglongfan';
const DYNAMIC_JSONLD_ATTR = 'data-baglongfan-dynamic-seo';

const LOCALE_MAP: Record<LanguageCode, string> = {
  en: 'en_US',
  zh: 'zh_CN',
  hi: 'hi_IN',
  ur: 'ur_PK',
  fa: 'fa_IR',
  ar: 'ar_SA',
  es: 'es_ES',
  de: 'de_DE',
  fr: 'fr_FR',
  id: 'id_ID',
  th: 'th_TH',
  ms: 'ms_MY',
  ru: 'ru_RU',
};

export function resolveSiteBaseUrl(): string {
  const envSite = (import.meta.env.VITE_SITE_URL as string | undefined)?.trim();
  if (envSite && envSite !== 'MY_APP_URL') {
    const clean = /^https?:\/\//i.test(envSite) ? envSite : `https://${envSite}`;
    return clean.replace(/\/+$/, '');
  }
  if (typeof window !== 'undefined') {
    const host = window.location.hostname;
    if (host && host !== 'localhost' && host !== '127.0.0.1') {
      return window.location.origin.replace(/\/+$/, '');
    }
  }
  return DEFAULT_DOMAIN;
}

function toAbsoluteUrl(urlOrPath: string | undefined, baseUrl: string): string {
  const raw = (urlOrPath || '').trim();
  if (!raw) {
    return `${baseUrl}/src/assets/images/hero_travertine_bags_panoramic_1795420958163.jpg`;
  }
  if (/^https?:\/\//i.test(raw)) return raw;
  return `${baseUrl}${raw.startsWith('/') ? raw : `/${raw}`}`;
}

function setMeta(name: string, content: string, isProperty = false): void {
  const attr = isProperty ? 'property' : 'name';
  let el = document.querySelector(`meta[${attr}="${name}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, name);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function setCanonical(href: string): void {
  let el = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', 'canonical');
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

function setDynamicJsonLd(data?: Record<string, unknown>): void {
  const existing = document.querySelector(`script[${DYNAMIC_JSONLD_ATTR}="true"]`);
  if (!data) {
    if (existing) existing.remove();
    return;
  }
  const script = (existing as HTMLScriptElement | null) ?? document.createElement('script');
  script.type = 'application/ld+json';
  script.setAttribute(DYNAMIC_JSONLD_ATTR, 'true');
  script.textContent = JSON.stringify(data);
  if (!existing) {
    document.head.appendChild(script);
  }
}

export function updateHeadSeo(config: SeoConfig, language: LanguageCode = 'en'): void {
  const baseUrl = resolveSiteBaseUrl();
  const fullTitle = config.title.includes(SITE_NAME)
    ? config.title
    : `${config.title} | ${SITE_NAME}`;
  document.title = fullTitle;

  const canonicalUrl = `${baseUrl}${config.canonicalPath}`;
  setCanonical(canonicalUrl);

  const absImage = toAbsoluteUrl(config.ogImage, baseUrl);

  setMeta('description', config.description);
  if (config.keywords) {
    setMeta('keywords', config.keywords);
  }
  setMeta(
    'robots',
    config.noIndex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large'
  );

  setMeta('og:title', fullTitle, true);
  setMeta('og:description', config.description, true);
  setMeta('og:url', canonicalUrl, true);
  setMeta('og:type', config.ogType ?? 'website', true);
  setMeta('og:image', absImage, true);
  setMeta('og:locale', LOCALE_MAP[language] ?? 'en_US', true);

  setMeta('twitter:title', fullTitle);
  setMeta('twitter:description', config.description);
  setMeta('twitter:image', absImage);

  setDynamicJsonLd(config.jsonLd);
}

/**
 * Returns the SEO config for each page route.
 */
export function getSeoForRoute(routePage: string, extra?: SeoExtra): SeoConfig {
  const baseUrl = resolveSiteBaseUrl();

  switch (routePage) {
    case 'home':
      return {
        title:
          'Baglongfan — Global B2B Wholesale Bag Sourcing Partner from China | OEM & ODM Backpacks, Totes & Custom Bags',
        description:
          'Guangzhou, China-based B2B wholesale bag sourcing partner. Custom OEM & ODM backpacks, totes, laptop bags, and travel duffels. Factory-direct pricing, per-order QC inspection, and worldwide export.',
        keywords:
          'wholesale bags China, China bag sourcing partner, Guangzhou bag factory, OEM backpack manufacturer, ODM bag supplier, custom bags China, Baglongfan',
        canonicalPath: '/',
      };

    case 'products':
      return {
        title: 'Wholesale Bags Catalog — OEM & ODM Backpacks, Totes & Duffels from China',
        description:
          "Browse Baglongfan's China wholesale bag reference catalog. Custom backpacks, school bags, laptop packs, totes & travel duffels manufactured in Guangzhou for global brands.",
        keywords:
          'wholesale backpacks China, bulk tote bags China, OEM laptop backpack supplier, custom school bag factory Guangzhou, China bag catalog',
        canonicalPath: '/products',
      };

    case 'product-detail': {
      const code = extra?.modelCode ?? '';
      const name = extra?.productName ?? code ?? 'Wholesale Bag';
      const priceText =
        typeof extra?.productPriceUsd === 'number'
          ? ` Starting from $${extra.productPriceUsd.toFixed(2)} USD wholesale.`
          : '';
      const matText = extra?.productMaterials ? ` Materials: ${extra.productMaterials}.` : '';
      const desc = extra?.productDescription
        ? `${extra.productDescription}${priceText}${matText} Custom OEM/ODM sourcing from Guangzhou, China.`
        : `${name} (${code}) wholesale bag available for custom OEM/ODM manufacturing in Guangzhou, China.${priceText}`;
      const absProductImg = toAbsoluteUrl(extra?.productImage, baseUrl);
      const canonicalPath = `/products/${encodeURIComponent(code)}`;

      const offer =
        typeof extra?.productPriceUsd === 'number'
          ? extra.productPriceMaxUsd && extra.productPriceMaxUsd > extra.productPriceUsd
            ? {
                '@type': 'AggregateOffer',
                priceCurrency: 'USD',
                lowPrice: extra.productPriceUsd.toFixed(2),
                highPrice: extra.productPriceMaxUsd.toFixed(2),
                availability: 'https://schema.org/InStock',
              }
            : {
                '@type': 'Offer',
                priceCurrency: 'USD',
                price: extra.productPriceUsd.toFixed(2),
                availability: 'https://schema.org/InStock',
              }
          : undefined;

      return {
        title: `${name} (${code}) — China Wholesale & OEM/ODM Bag Sourcing`,
        description: desc,
        keywords: `${name} wholesale China, ${code} backpack supplier, custom ${name} OEM ODM Guangzhou, Baglongfan`,
        canonicalPath,
        ogImage: absProductImg,
        ogType: 'product',
        jsonLd: {
          '@context': 'https://schema.org',
          '@type': 'Product',
          name,
          sku: code,
          mpn: code,
          image: absProductImg,
          description: desc,
          brand: {
            '@type': 'Brand',
            name: 'Baglongfan',
          },
          countryOfOrigin: 'CN',
          url: `${baseUrl}${canonicalPath}`,
          ...(offer ? { offers: offer } : {}),
        },
      };
    }

    case 'why-us':
      return {
        title: 'Why Baglongfan — Guangzhou, China Bag Sourcing & OEM/ODM Partner',
        description:
          'Discover why global brands partner with Baglongfan in Shiling Leather City, Guangzhou, China. Pattern drafting, material library, per-order QC inspection, and export shipping.',
        keywords:
          'China bag sourcing agent, Guangzhou Shiling bag factory, OEM ODM bag partner, China quality inspection bags',
        canonicalPath: '/why-us',
      };

    case 'process':
      return {
        title: '5-Step China Bag Sourcing Process — From Quote & Sample to Global Delivery',
        description:
          "Baglongfan's transparent 5-step China bag sourcing workflow: Brief Review, Sample Development, Bulk Production, Pre-Shipment QC, and International Freight Delivery.",
        keywords:
          'how to source bags from China, custom bag sampling process China, OEM bag manufacturing steps, China export logistics',
        canonicalPath: '/process',
      };

    case 'resources':
      return {
        title: 'China Bag Sourcing Guides & Export Market Playbooks — Baglongfan',
        description:
          'Practical B2B guides on sourcing custom bags from China: tech pack alternatives, bag fabrics & hardware comparison, QC inspection checklists, and US/EU/UK/Middle East freight planning.',
        keywords:
          'China bag sourcing guide, 600D Oxford vs nylon bags, wholesale bag QC checklist, importing bags from China',
        canonicalPath: '/resources',
      };

    case 'resource-detail': {
      const slug = extra?.slug ?? '';
      const fallbackTitle = slug
        .replace(/-/g, ' ')
        .replace(/\b\w/g, (c) => c.toUpperCase());
      const title = extra?.guideTitle || fallbackTitle || 'Sourcing Guide';
      const description =
        extra?.guideExcerpt ||
        `Expert B2B bag sourcing guide from Baglongfan, Guangzhou, China: ${title}.`;
      const absGuideImg = toAbsoluteUrl(extra?.guideImage, baseUrl);
      const canonicalPath = `/resources/${encodeURIComponent(slug)}`;

      return {
        title: `${title} — Baglongfan China Sourcing Insights`,
        description,
        canonicalPath,
        ogImage: absGuideImg,
        ogType: 'article',
        jsonLd: {
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: title,
          description,
          image: absGuideImg,
          articleSection: extra?.guideCategory || 'China Bag Sourcing',
          author: {
            '@type': 'Organization',
            name: 'Baglongfan',
          },
          publisher: {
            '@type': 'Organization',
            name: 'Baglongfan',
            logo: {
              '@type': 'ImageObject',
              url: `${baseUrl}/assets/aistudio/image_ad8345d7.png`,
            },
          },
          mainEntityOfPage: `${baseUrl}${canonicalPath}`,
        },
      };
    }

    case 'faq':
      return {
        title: 'Wholesale Bag Sourcing FAQ — MOQ, Lead Times, Samples & China Shipping',
        description:
          'Frequently asked questions about sourcing wholesale and custom OEM/ODM bags from China with Baglongfan: MOQ, sample turnaround, fabrics, QC, and export freight.',
        canonicalPath: '/faq',
      };

    case 'contact':
      return {
        title: 'Contact Baglongfan — Guangzhou, China Wholesale Bag Sourcing Desk',
        description:
          'Contact Baglongfan in Shiling Leather City, Guangzhou, China for wholesale bag sourcing inquiries. Reach us via contact form, email, or direct WhatsApp.',
        canonicalPath: '/contact',
      };

    case 'quote':
      return {
        title: 'Request a Wholesale Bag Quote from China — OEM, ODM & Custom Reference',
        description:
          'Submit a custom bag brief, upload inspiration photos or tech packs, or select a reference model for itemized factory-direct wholesale pricing from China.',
        canonicalPath: '/quote?mode=custom',
      };

    case 'admin':
      return {
        title: 'Owner Admin Dashboard — Baglongfan',
        description: 'Baglongfan owner administration portal.',
        canonicalPath: '/admin',
        noIndex: true,
      };

    case 'not-found':
      return {
        title: '404 — Page Not Found | Baglongfan',
        description:
          'The page you requested could not be found. Explore Baglongfan wholesale bags from China or request a custom quote.',
        canonicalPath: '/404',
        noIndex: true,
      };

    default:
      return {
        title: 'Baglongfan — Global B2B Wholesale Bag Sourcing Partner from China',
        description:
          'Guangzhou, China-based wholesale bag sourcing partner for global brands. OEM & ODM backpacks, totes, duffels.',
        canonicalPath: '/',
      };
  }
}

/**
 * React hook that updates <head> SEO tags whenever the route or entity data changes.
 */
export function usePageSeo(routePage: string, extra?: SeoExtra): void {
  const prevKey = useRef('');
  const lang = extra?.language ?? 'en';

  useEffect(() => {
    const key = [
      routePage,
      lang,
      extra?.modelCode ?? '',
      extra?.productName ?? '',
      extra?.productImage ?? '',
      extra?.productPriceUsd ?? '',
      extra?.slug ?? '',
      extra?.guideTitle ?? '',
    ].join('|');

    if (key === prevKey.current) return;
    prevKey.current = key;

    const seo = getSeoForRoute(routePage, extra);
    updateHeadSeo(seo, lang);
  }, [
    routePage,
    lang,
    extra?.modelCode,
    extra?.productName,
    extra?.productDescription,
    extra?.productImage,
    extra?.productPriceUsd,
    extra?.productPriceMaxUsd,
    extra?.productMaterials,
    extra?.slug,
    extra?.guideTitle,
    extra?.guideExcerpt,
    extra?.guideImage,
    extra?.guideCategory,
  ]);
}
