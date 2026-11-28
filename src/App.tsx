import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { SUPPORTED_LANGUAGES, TRANSLATIONS } from './i18n/translations';
import type {
  LanguageCode,
  ReferenceProduct,
  SiteContactSettings,
} from './types/baglongfan';
import { buildQuotePagePath, parseRoute, type AppRoute } from './utils/router';
import {
  DEFAULT_SITE_SETTINGS,
  normalizeLanguageCode,
  resolveEnabledLanguages,
  resolveWhatsAppNumber,
} from './utils/siteSettings';
import { initMetaPixel, trackMetaPixelEvent } from './utils/metaPixel';
import { initGoogleAnalytics, trackPageView, GA_EVENTS } from './utils/googleAnalytics';
import { usePageSeo, type SeoExtra } from './utils/seoHead';
import { findProductByModelCode, REFERENCE_PRODUCTS } from './data/catalog';
import { findGuideBySlug } from './data/editorial';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { MobileBottomNav } from './components/MobileBottomNav';
import { FloatingWhatsAppButton } from './components/FloatingWhatsAppButton';
const AdminDashboard = lazy(() =>
  import('./components/AdminDashboard').then((m) => ({ default: m.AdminDashboard }))
);
import { HomePage } from './pages/HomePage';
import { ProductsPage } from './pages/ProductsPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { WhyUsPage } from './pages/WhyUsPage';
import { ProcessPage } from './pages/ProcessPage';
import { ResourcesPage } from './pages/ResourcesPage';
import { GuideDetailPage } from './pages/GuideDetailPage';
import { FaqPage } from './pages/FaqPage';
import { ContactPage } from './pages/ContactPage';
import { QuotePage } from './pages/QuotePage';
import { NotFoundPage } from './pages/NotFoundPage';

const LANGUAGE_STORAGE_KEY = 'baglongfan_lang';

function getSavedUserLanguage(): LanguageCode | null {
  if (typeof window === 'undefined') return null;
  try {
    const saved = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (saved && SUPPORTED_LANGUAGES.some((l) => l.code === saved)) {
      return saved as LanguageCode;
    }
  } catch {
    // Ignore storage access errors in sandboxed iframes
  }
  return null;
}

function resolveInitialLanguage(): LanguageCode {
  return getSavedUserLanguage() ?? 'en';
}

function getCurrentRoute(): AppRoute {
  if (typeof window === 'undefined') return { page: 'home' };
  return parseRoute(window.location.pathname, window.location.search, window.location.hash);
}

export default function App() {
  const [language, setLanguage] = useState<LanguageCode>(resolveInitialLanguage);
  const [route, setRoute] = useState<AppRoute>(getCurrentRoute);
  const [siteSettings, setSiteSettings] = useState<SiteContactSettings>(DEFAULT_SITE_SETTINGS);
  const [products, setProducts] = useState<ReferenceProduct[]>(REFERENCE_PRODUCTS);

  const enabledLanguages = resolveEnabledLanguages(siteSettings);
  const t = TRANSLATIONS[language] ?? TRANSLATIONS.en;
  const envWhatsApp = (import.meta.env.VITE_OWNER_WHATSAPP as string | undefined) || '';
  const ownerWhatsApp = resolveWhatsAppNumber(siteSettings, envWhatsApp);

  const handleUserLanguageChange = useCallback((nextLang: LanguageCode) => {
    setLanguage(nextLang);
    GA_EVENTS.languageChanged(nextLang);
    try {
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, nextLang);
    } catch {
      // Ignore storage restrictions
    }
  }, []);

  const refreshProducts = useCallback(async () => {
    try {
      const res = await fetch('/api/products');
      if (!res.ok) return;
      const data = (await res.json()) as { products?: ReferenceProduct[] };
      if (Array.isArray(data.products)) {
        setProducts(data.products);
      }
    } catch {
      // Keep current catalog if temporarily offline
    }
  }, []);

  // Initialize Meta Pixel & Google Analytics once
  useEffect(() => {
    initMetaPixel();
    initGoogleAnalytics();
  }, []);

  // Resolve active product/guide for dynamic SEO & 404 detection
  const matchedProduct =
    route.page === 'product-detail' ? findProductByModelCode(route.modelCode, products) : undefined;
  const matchedGuide =
    route.page === 'resource-detail' ? findGuideBySlug(route.slug, language) : undefined;

  const effectiveSeoPage =
    (route.page === 'product-detail' && !matchedProduct) ||
    (route.page === 'resource-detail' && !matchedGuide)
      ? 'not-found'
      : route.page;

  const seoExtra: SeoExtra =
    route.page === 'product-detail' && matchedProduct
      ? {
          modelCode: matchedProduct.modelCode,
          productName: t.products[matchedProduct.id]?.name ?? matchedProduct.defaultName,
          productDescription: t.products[matchedProduct.id]?.note ?? matchedProduct.description,
          productImage: matchedProduct.imageUrl,
          productPriceUsd: matchedProduct.startingPriceUsd,
          productPriceMaxUsd: matchedProduct.priceMaxUsd,
          productMaterials: matchedProduct.typicalMaterials,
          language,
        }
      : route.page === 'resource-detail' && matchedGuide
        ? {
            slug: matchedGuide.slug,
            guideTitle: matchedGuide.title,
            guideExcerpt: matchedGuide.excerpt,
            guideImage: matchedGuide.imageUrl,
            guideCategory: matchedGuide.category,
            language,
          }
        : { language };

  usePageSeo(effectiveSeoPage, seoExtra);

  // Track initial load and client-side route changes in GA4 (excluding /admin)
  useEffect(() => {
    if (route.page === 'admin' || typeof window === 'undefined') return;
    trackPageView(`${window.location.pathname}${window.location.search}`, document.title);
  }, [route, effectiveSeoPage]);

  // Load live business contact settings and published products from backend
  useEffect(() => {
    let active = true;
    fetch('/api/site-settings')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { settings?: SiteContactSettings } | null) => {
        if (active && data?.settings) {
          const loaded = data.settings;
          setSiteSettings(loaded);
          const allowed = resolveEnabledLanguages(loaded);
          const defaultLang = normalizeLanguageCode(loaded.defaultLanguage);
          const savedUserLang = getSavedUserLanguage();
          if (!savedUserLang || !allowed.includes(savedUserLang)) {
            setLanguage(defaultLang);
          }
        }
      })
      .catch(() => {
        // Keep clean placeholder defaults if offline
      });

    fetch('/api/products')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { products?: ReferenceProduct[] } | null) => {
        if (active && Array.isArray(data?.products)) {
          setProducts(data.products);
        }
      })
      .catch(() => {
        // Keep initial reference products if offline
      });

    return () => {
      active = false;
    };
  }, []);

  // Sync <html lang> and RTL direction when language or route changes (keep Admin LTR)
  useEffect(() => {
    const langMeta = SUPPORTED_LANGUAGES.find((l) => l.code === language) ?? SUPPORTED_LANGUAGES[0];
    if (route.page === 'admin') {
      document.documentElement.lang = 'en';
      document.documentElement.dir = 'ltr';
    } else {
      document.documentElement.lang = language;
      document.documentElement.dir = langMeta.dir;
    }
  }, [language, route.page]);

  // Listen to browser back/forward navigation
  useEffect(() => {
    const syncRoute = () => {
      setRoute(getCurrentRoute());
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('popstate', syncRoute);
    window.addEventListener('hashchange', syncRoute);
    return () => {
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('hashchange', syncRoute);
    };
  }, []);

  const navigate = useCallback((path: string) => {
    const target = path.startsWith('/') ? path : `/${path}`;
    const url = new URL(target, 'https://baglongfan.local');
    const nextRoute = parseRoute(url.pathname, url.search, url.hash);
    setRoute(nextRoute);

    if (typeof window !== 'undefined') {
      try {
        window.history.pushState({}, '', `${url.pathname}${url.search}${url.hash}`);
      } catch {
        // Ignore SecurityError in restricted iframe/sandbox environments; React route state is already updated
      }
      try {
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
      } catch {
        window.scrollTo(0, 0);
      }
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
      trackMetaPixelEvent('PageView');
    }
  }, []);

  // Always navigate to the dedicated /quote page (separate from /products)
  const openProductQuotePage = useCallback(
    (product: ReferenceProduct, color: string) => {
      trackMetaPixelEvent('ViewContent', { content_name: product.modelCode });
      GA_EVENTS.productViewed(product.modelCode, product.defaultName);
      navigate(buildQuotePagePath('reference', product.modelCode, color));
    },
    [navigate]
  );

  if (route.page === 'admin') {
    return (
      <Suspense
        fallback={
          <div className="min-h-screen flex items-center justify-center bg-[#F9FAF8] text-sm text-[#58625D]">
            Loading Baglongfan Admin…
          </div>
        }
      >
        <AdminDashboard
          activeSection={route.section}
          onSelectSection={(section) => navigate(`/admin/${section}`)}
          onBackToSite={() => {
            void refreshProducts();
            navigate('/');
          }}
          initialSiteSettings={siteSettings}
          onSiteSettingsSaved={(saved) => {
            const prevDefault = normalizeLanguageCode(siteSettings.defaultLanguage);
            const nextDefault = normalizeLanguageCode(saved.defaultLanguage);
            const nextEnabled = resolveEnabledLanguages(saved);
            setSiteSettings(saved);
            if (nextDefault !== prevDefault || !nextEnabled.includes(language)) {
              handleUserLanguageChange(nextDefault);
            }
          }}
          onProductsChanged={() => {
            void refreshProducts();
          }}
          onPreviewLanguage={(lang) => {
            handleUserLanguageChange(lang);
            navigate('/');
          }}
        />
      </Suspense>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#172027]">
      <Header
        t={t}
        language={language}
        enabledLanguages={enabledLanguages}
        currentRoute={route}
        onLanguageChange={handleUserLanguageChange}
        onNavigate={navigate}
        ownerWhatsApp={ownerWhatsApp}
        siteSettings={siteSettings}
      />

      <main className="flex-1">
        {route.page === 'home' && (
          <HomePage
            t={t}
            language={language}
            products={products}
            onNavigate={navigate}
            onOpenQuickQuote={openProductQuotePage}
          />
        )}

        {route.page === 'products' && (
          <ProductsPage
            t={t}
            products={products}
            onNavigate={navigate}
            onOpenQuickQuote={openProductQuotePage}
          />
        )}

        {route.page === 'product-detail' && (
          <ProductDetailPage
            modelCode={route.modelCode}
            products={products}
            t={t}
            ownerWhatsApp={ownerWhatsApp}
            onNavigate={navigate}
            onOpenQuickQuote={openProductQuotePage}
          />
        )}

        {route.page === 'why-us' && (
          <WhyUsPage t={t} onNavigate={navigate} />
        )}

        {route.page === 'process' && (
          <ProcessPage t={t} onNavigate={navigate} />
        )}

        {route.page === 'resources' && (
          <ResourcesPage t={t} language={language} onNavigate={navigate} />
        )}

        {route.page === 'resource-detail' && (
          <GuideDetailPage
            slug={route.slug}
            language={language}
            t={t}
            ownerWhatsApp={ownerWhatsApp}
            onNavigate={navigate}
          />
        )}

        {route.page === 'faq' && (
          <FaqPage
            t={t}
            ownerWhatsApp={ownerWhatsApp}
            onNavigate={navigate}
          />
        )}

        {route.page === 'contact' && (
          <ContactPage
            t={t}
            language={language}
            ownerWhatsApp={ownerWhatsApp}
            siteSettings={siteSettings}
            onNavigate={navigate}
          />
        )}

        {route.page === 'quote' && (
          <QuotePage
            key={`${route.mode}-${route.modelCode ?? ''}-${route.color ?? ''}-${route.market ?? ''}`}
            initialMode={route.mode}
            initialModelCode={route.modelCode}
            initialColor={route.color}
            initialMarket={route.market}
            products={products}
            language={language}
            t={t}
            ownerWhatsApp={ownerWhatsApp}
            onNavigate={navigate}
          />
        )}

        {route.page === 'not-found' && (
          <NotFoundPage
            t={t}
            ownerWhatsApp={ownerWhatsApp}
            onNavigate={navigate}
          />
        )}
      </main>

      <Footer
        t={t}
        products={products}
        language={language}
        enabledLanguages={enabledLanguages}
        onLanguageChange={handleUserLanguageChange}
        onNavigate={navigate}
        ownerWhatsApp={ownerWhatsApp}
        siteSettings={siteSettings}
      />

      <MobileBottomNav
        t={t}
        currentRoute={route}
        onNavigate={navigate}
      />

      <FloatingWhatsAppButton
        ownerWhatsApp={ownerWhatsApp}
        label={t.headerWhatsApp}
        ariaLabel={t.ui.chatOnWhatsApp}
        defaultMessage={
          siteSettings.whatsappGreeting ||
          'Hello Longfan Bags, I would like to inquire about wholesale bag sourcing.'
        }
      />
    </div>
  );
}
