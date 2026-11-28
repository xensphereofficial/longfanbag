import { useState } from 'react';
import {
  ArrowRight,
  Box,
  CheckCircle2,
  ClipboardList,
  Clock,
  Download,
  Globe,
  Minus,
  PenTool,
  Plus,
  SearchCheck,
  ShieldCheck,
  SlidersHorizontal,
  Truck,
  Upload,
  Users,
} from 'lucide-react';
import {
  BANNER_PORT_LOGISTICS_IMAGE,
  EDITORIAL_PATTERN_ATELIER,
  HERO_PANORAMIC_IMAGE,
} from '../data/catalog';
import { getDestinationMarkets, getSourcingGuides } from '../data/editorial';
import type { TranslationDict } from '../i18n/translations';
import type { LanguageCode, ReferenceProduct } from '../types/baglongfan';
import { ProductCard } from '../components/ProductCard';
import { buildQuotePagePath } from '../utils/router';
import { GA_EVENTS } from '../utils/googleAnalytics';
import { trackMetaPixelEvent } from '../utils/metaPixel';

interface HomePageProps {
  t: TranslationDict;
  language: LanguageCode;
  products: ReferenceProduct[];
  onNavigate: (path: string) => void;
  onOpenQuickQuote: (product: ReferenceProduct, color: string) => void;
}

const VALUE_ICONS = [Globe, SlidersHorizontal, ShieldCheck, Truck, Users];
const PROCESS_ICONS = [ClipboardList, PenTool, Box, SearchCheck, Truck];
const FEATURED_HOME_COUNT = 6;

export function HomePage({ t, language, products, onNavigate, onOpenQuickQuote }: HomePageProps) {
  const destinationMarkets = getDestinationMarkets(language);
  const sourcingGuides = getSourcingGuides(language);
  const [heroImageError, setHeroImageError] = useState(false);
  const [atelierImageError, setAtelierImageError] = useState(false);
  const [bannerImageError, setBannerImageError] = useState(false);
  const [showAllHomeProducts, setShowAllHomeProducts] = useState(false);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  const navClick = (path: string) => (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    onNavigate(path);
  };

  const visibleProducts = showAllHomeProducts
    ? products
    : products.slice(0, FEATURED_HOME_COUNT);
  const hasMoreProducts = products.length > FEATURED_HOME_COUNT;

  // 5-pillar horizontal value strip covering all core wholesale value props
  const heroPillars = [
    t.valueProps[0] ?? 'Global Sourcing from China',
    `${t.valueProps[1] ?? 'OEM & ODM'} ${t.valueProps[2] ?? 'Customization'}`,
    t.valueProps[3] ?? 'Quality Planning for Each Order',
    t.valueProps[4] ?? 'Delivery Planning Worldwide',
    t.valueProps[5] ?? 'Supplier Coordination',
  ];

  return (
    <>
      {/* 1. ARCHITECTURAL EDITORIAL HERO */}
      <section className="relative bg-[#F5F4F0] overflow-hidden border-b border-[#E6E8E2]">
        {/* Desktop Full-Bleed Background Studio Photograph */}
        {!heroImageError && (
          <img
            src={HERO_PANORAMIC_IMAGE}
            alt="Baglongfan curated backpacks, structured tote, olive canvas duffel, and pouch arranged on travertine plinths"
            referrerPolicy="no-referrer"
            onError={() => setHeroImageError(true)}
            className="hidden lg:block absolute inset-0 w-full h-full object-cover object-center"
          />
        )}
        {/* Desktop RTL-Aware Alabaster Scrim for Crisp Headline Contrast */}
        <div
          aria-hidden="true"
          className="hidden lg:block absolute inset-0 ltr:bg-gradient-to-r rtl:bg-gradient-to-l from-[#F6F5F1] via-[#F6F5F1]/82 to-[#F6F5F1]/10"
        />

        {/* Mobile / Tablet Studio Hero Photograph — Centers the bag arrangement on mobile */}
        {!heroImageError && (
          <div className="lg:hidden relative w-full aspect-[5/4] sm:aspect-[21/9] bg-[#ECEAE4] overflow-hidden border-b border-[#E6E8E2]">
            <img
              src={HERO_PANORAMIC_IMAGE}
              alt="Baglongfan curated backpacks, structured tote, olive canvas duffel, and pouch arranged on travertine plinths"
              referrerPolicy="no-referrer"
              onError={() => setHeroImageError(true)}
              className="absolute right-0 -bottom-2 w-[202%] max-w-none h-auto sm:static sm:w-full sm:h-full sm:object-cover sm:object-center"
            />
            <div
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-[#F5F4F0] via-[#F5F4F0]/30 to-transparent"
            />
          </div>
        )}

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-7 pb-10 sm:py-16 lg:py-24 xl:py-28">
          <div className="max-w-xl lg:max-w-[570px]">
            <p className="inline-flex items-center gap-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#303C2B] mb-3.5 sm:mb-5">
              <span aria-hidden="true" className="w-6 h-px bg-[#303C2B] shrink-0" />
              <span>{t.heroEyebrow}</span>
            </p>
            <h1 className="text-[28px] sm:text-4xl lg:text-[48px] font-bold text-[#172027] leading-[1.13] tracking-[-0.018em]">
              {t.heroHeadline}
            </h1>
            <p className="text-[14.5px] sm:text-[16px] text-[#3F4944] mt-4 sm:mt-6 leading-[1.68] max-w-[530px]">
              {t.heroSubtext}
            </p>

            {/* Primary CTAs */}
            <div className="grid grid-cols-1 sm:flex sm:flex-wrap items-center gap-2.5 sm:gap-3 mt-7 sm:mt-8">
              <a
                href={buildQuotePagePath('custom')}
                onClick={navClick(buildQuotePagePath('custom'))}
                className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#303C2B] hover:bg-[#232D20] shadow-[0_6px_18px_rgba(48,60,43,0.16)] rounded-[2px] transition-all whitespace-nowrap"
              >
                <span>{t.heroPrimaryCta}</span>
                <ArrowRight className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
              </a>

              <a
                href="/products"
                onClick={navClick('/products')}
                className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-[#172027] bg-white/95 hover:bg-white border border-[#CFD4C9] hover:border-[#172027] rounded-[2px] transition-colors whitespace-nowrap"
              >
                <span>{t.ui.exploreProducts}</span>
              </a>
            </div>

            {/* Quiet Secondary Quick Actions */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mt-5 pt-4 border-t border-[#172027]/10 text-xs font-medium text-[#39423E]">
              <a
                href={buildQuotePagePath('upload')}
                onClick={navClick(buildQuotePagePath('upload'))}
                className="inline-flex items-center gap-1.5 py-1 hover:text-[#172027] transition-colors"
              >
                <Upload className="w-3.5 h-3.5 text-[#303C2B]" aria-hidden="true" />
                <span>{t.heroSecondaryCta}</span>
              </a>
              <span aria-hidden="true" className="hidden sm:inline text-[#C5CBC0]">
                ·
              </span>
              <a
                href="/api/catalog.pdf"
                download="Baglongfan-Reference-Catalog.pdf"
                onClick={() => {
                  trackMetaPixelEvent('ViewContent', { content_name: 'hero_pdf_catalog' });
                  GA_EVENTS.catalogDownloaded('hero');
                }}
                className="inline-flex items-center gap-1.5 py-1 hover:text-[#172027] transition-colors"
              >
                <Download className="w-3.5 h-3.5 text-[#303C2B]" aria-hidden="true" />
                <span>{t.heroCatalogCta}</span>
              </a>
            </div>

            <p className="text-[12px] text-[#58625D] mt-3 leading-relaxed max-w-md">
              {t.heroNoCartNote}
            </p>
          </div>
        </div>
      </section>

      {/* ATTACHED 5-PILLAR TRUST BAR */}
      <div className="bg-white border-b border-[#E6E8E2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-5">
          <ul className="flex overflow-x-auto snap-x snap-mandatory no-scrollbar gap-2.5 -mx-4 px-4 sm:mx-0 sm:px-0 sm:grid sm:grid-cols-3 lg:grid-cols-5 sm:gap-5 lg:gap-0 lg:divide-x divide-[#E6E8E2]">
            {heroPillars.map((label, idx) => {
              const Icon = VALUE_ICONS[idx % VALUE_ICONS.length];
              return (
                <li
                  key={label}
                  className="snap-start shrink-0 min-w-[186px] sm:min-w-0 flex items-center gap-2.5 sm:gap-3 px-3.5 py-2.5 sm:p-0 lg:px-5 lg:first:ps-0 lg:last:pe-0 bg-[#F5F6F3] sm:bg-transparent border border-[#E6E8E2] sm:border-0 rounded-[2px] text-[12px] sm:text-[13px] font-medium text-[#2A332E]"
                >
                  <Icon
                    className="w-4 h-4 sm:w-[18px] sm:h-[18px] text-[#303C2B] shrink-0 stroke-[1.6]"
                    aria-hidden="true"
                  />
                  <span className="leading-snug">{label}</span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      {/* 2. TWO WAYS TO BEGIN — Clean Editorial Hairline Split */}
      <section className="py-16 sm:py-20 lg:py-24 bg-white border-b border-[#E6E8E2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-9 sm:mb-14">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5D6661] mb-2.5">
              {t.twoWaysEyebrow}
            </p>
            <h2 className="text-[26px] sm:text-[36px] font-bold text-[#172027] leading-[1.18] tracking-[-0.015em]">
              {t.twoWaysHeading}
            </h2>
            <p className="text-[14px] sm:text-[15.5px] text-[#58625D] mt-3 leading-relaxed">
              {t.twoWaysSubtext}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 md:gap-0 md:border-t md:border-b border-[#E6E8E2] md:divide-x divide-[#E6E8E2]">
            {/* 01 · Reference Collection */}
            <article className="p-6 bg-[#F9FAF8] border border-[#E6E8E2] rounded-[2px] md:bg-transparent md:border-0 md:rounded-none md:py-11 md:px-0 md:pe-12 flex flex-col">
              <div className="flex items-center gap-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5D6661] mb-3.5">
                <span className="font-mono text-xs text-[#303C2B]">{t.way1Index}</span>
                <span aria-hidden="true">·</span>
                <span>{t.way1Tag}</span>
              </div>
              <h3
                className="text-[22px] sm:text-[26px] font-bold text-[#172027] leading-snug mb-4"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {t.way1Title}
              </h3>
              <ul className="space-y-2.5 text-[13.5px] sm:text-sm text-[#4A534E] mb-7 md:mb-9 flex-1 list-disc ps-5 marker:text-[#303C2B]">
                {t.way1Points.map((pt) => (
                  <li key={pt} className="leading-relaxed">
                    {pt}
                  </li>
                ))}
              </ul>
              <div className="space-y-2.5">
                <a
                  href="/products"
                  onClick={navClick('/products')}
                  className="w-full sm:w-auto min-h-[46px] inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#303C2B] hover:bg-[#232D20] rounded-[2px] transition-colors whitespace-nowrap"
                >
                  <span>{t.way1Cta}</span>
                  <ArrowRight className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
                </a>
                <p className="text-[11.5px] text-[#727C77] leading-relaxed">{t.collectionNotice}</p>
              </div>
            </article>

            {/* 02 · Custom Development */}
            <article className="p-6 bg-[#F9FAF8] border border-[#E6E8E2] rounded-[2px] md:bg-transparent md:border-0 md:rounded-none md:py-11 md:px-0 md:ps-12 flex flex-col">
              <div className="flex items-center gap-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5D6661] mb-3.5">
                <span className="font-mono text-xs text-[#303C2B]">{t.way2Index}</span>
                <span aria-hidden="true">·</span>
                <span>{t.way2Tag}</span>
              </div>
              <h3
                className="text-[22px] sm:text-[26px] font-bold text-[#172027] leading-snug mb-4"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {t.way2Title}
              </h3>
              <ul className="space-y-2.5 text-[13.5px] sm:text-sm text-[#4A534E] mb-7 md:mb-9 flex-1 list-disc ps-5 marker:text-[#303C2B]">
                {t.way2Points.map((pt) => (
                  <li key={pt} className="leading-relaxed">
                    {pt}
                  </li>
                ))}
              </ul>
              <div className="space-y-2.5">
                <div className="grid grid-cols-1 sm:flex sm:flex-wrap gap-2.5 sm:gap-3">
                  <a
                    href={buildQuotePagePath('custom')}
                    onClick={navClick(buildQuotePagePath('custom'))}
                    className="w-full sm:w-auto min-h-[46px] inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#303C2B] hover:bg-[#232D20] rounded-[2px] transition-colors whitespace-nowrap"
                  >
                    <span>{t.way2Cta}</span>
                    <ArrowRight className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
                  </a>
                  <a
                    href={buildQuotePagePath('upload')}
                    onClick={navClick(buildQuotePagePath('upload'))}
                    className="w-full sm:w-auto min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-[#172027] bg-white border border-[#CFD4C9] hover:border-[#172027] rounded-[2px] transition-colors whitespace-nowrap"
                  >
                    <Upload className="w-4 h-4 text-[#303C2B]" aria-hidden="true" />
                    <span>{t.briefUploadBtn}</span>
                  </a>
                </div>
                <p className="text-[11.5px] text-[#727C77] leading-relaxed">{t.ui.way2Note}</p>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* 3. CURATED REFERENCE COLLECTION + ARCHITECTURAL PARTNER STATEMENT */}
      <section className="py-16 sm:py-20 lg:py-24 bg-[#F5F6F3] border-b border-[#E6E8E2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-9 sm:mb-11">
            <div className="max-w-2xl">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5D6661] mb-2.5">
                {t.collectionEyebrow}
              </p>
              <h2 className="text-[26px] sm:text-[36px] font-bold text-[#172027] leading-[1.18] tracking-[-0.015em]">
                {t.collectionHeading}
              </h2>
              <p className="text-[14px] sm:text-[15.5px] text-[#58625D] mt-2.5 leading-relaxed">
                {t.collectionSubtext}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between sm:justify-start gap-3 sm:gap-4 w-full md:w-auto">
              <a
                href="/api/catalog.pdf"
                download="Baglongfan-Reference-Catalog.pdf"
                onClick={() => {
                  trackMetaPixelEvent('ViewContent', { content_name: 'collection_pdf_catalog' });
                  GA_EVENTS.catalogDownloaded('collection_section');
                }}
                className="min-h-[42px] inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-semibold text-[#172027] bg-white border border-[#CFD4C9] hover:border-[#172027] rounded-[2px] transition-colors whitespace-nowrap"
              >
                <Download className="w-4 h-4 text-[#303C2B]" aria-hidden="true" />
                <span>{t.downloadCatalogBtn}</span>
              </a>
              <a
                href="/products"
                onClick={navClick('/products')}
                className="min-h-[42px] inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#172027] hover:text-[#303C2B] transition-colors whitespace-nowrap"
              >
                <span>
                  {t.ui.viewAllModels} ({products.length})
                </span>
                <ArrowRight className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 lg:gap-7">
            {visibleProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                t={t}
                onViewSpecs={(code) => onNavigate(`/products/${code}`)}
                onRequestQuote={(prod, col) => onOpenQuickQuote(prod, col)}
              />
            ))}
          </div>

          {/* Clean Catalog Pagination / Full Catalog Bar */}
          <div className="mt-7 sm:mt-8 pt-6 border-t border-[#DDE0D8] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-xs font-medium text-[#39423E] tabular-nums">
                {t.ui.showingStylesPrefix}{' '}
                <span className="font-mono font-semibold text-[#172027]">
                  {visibleProducts.length} / {products.length}
                </span>{' '}
                {t.ui.showingStylesSuffix}
              </p>
              <p className="text-xs text-[#6B746F] leading-relaxed">{t.collectionNotice}</p>
            </div>

            {hasMoreProducts && (
              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                {!showAllHomeProducts && (
                  <button
                    type="button"
                    onClick={() => setShowAllHomeProducts(true)}
                    className="min-h-[42px] inline-flex items-center justify-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-[#172027] bg-white border border-[#CFD4C9] hover:border-[#172027] rounded-[2px] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <span>
                      + {products.length - visibleProducts.length} {t.ui.showingStylesSuffix}
                    </span>
                  </button>
                )}
                <a
                  href="/products"
                  onClick={navClick('/products')}
                  className="min-h-[42px] inline-flex items-center justify-center gap-2 px-5 py-2 text-xs sm:text-sm font-semibold text-white bg-[#303C2B] hover:bg-[#232D20] rounded-[2px] transition-colors whitespace-nowrap"
                >
                  <span>{t.ui.viewAllModels}</span>
                  <ArrowRight className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
                </a>
              </div>
            )}
          </div>

          {/* Architectural Partner Statement Card */}
          <div className="mt-10 sm:mt-14 bg-white border border-[#E6E8E2] rounded-[2px] p-6 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="max-w-3xl">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#303C2B] mb-2">
                {t.partnerEyebrow}
              </p>
              <h3
                className="text-xl sm:text-[26px] font-bold text-[#172027] leading-snug"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Baglongfan — {t.partnerHeading}
              </h3>
              <p className="text-[13.5px] sm:text-sm text-[#58625D] mt-2.5 leading-relaxed">
                {t.partnerIntro}
              </p>
            </div>
            <div className="shrink-0">
              <a
                href="/why-us"
                onClick={navClick('/why-us')}
                className="w-full sm:w-auto min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-[#172027] bg-[#F9FAF8] hover:bg-[#F5F6F3] border border-[#CFD4C9] hover:border-[#172027] rounded-[2px] transition-colors whitespace-nowrap"
              >
                <span>{t.ui.aboutBrand}</span>
                <ArrowRight className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 4. FIVE-STEP SOURCING PROCESS — Connected Executive Timeline */}
      <section className="py-16 sm:py-20 lg:py-24 bg-white border-b border-[#E6E8E2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-3.5 mb-8 sm:mb-12">
            <div className="max-w-2xl">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5D6661] mb-2.5">
                {t.ui.processEyebrow}
              </p>
              <h2 className="text-[26px] sm:text-[36px] font-bold text-[#172027] leading-[1.18] tracking-[-0.015em]">
                {t.processHeading}
              </h2>
              <p className="text-[14px] sm:text-[15.5px] text-[#58625D] mt-2.5">
                {t.ui.processSubtext}
              </p>
            </div>
            <div className="flex items-center justify-between md:justify-end gap-4">
              <span className="sm:hidden text-[11px] font-mono text-[#727C77]">
                {t.ui.swipeSteps}
              </span>
              <a
                href="/process"
                onClick={navClick('/process')}
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#172027] hover:text-[#303C2B] transition-colors whitespace-nowrap"
              >
                <span>{t.ui.learnMoreProcess}</span>
                <ArrowRight className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="relative">
            {/* Subtle Desktop Timeline Connector */}
            <div
              aria-hidden="true"
              className="hidden lg:block absolute top-[40px] inset-x-10 h-px bg-[#DDE0D8]"
            />

            <div className="relative flex overflow-x-auto snap-x snap-mandatory no-scrollbar gap-3.5 -mx-4 px-4 pb-1 sm:mx-0 sm:px-0 sm:pb-0 sm:grid sm:grid-cols-2 lg:grid-cols-5 sm:gap-4">
              {t.processSteps.map((step, idx) => {
                const Icon = PROCESS_ICONS[idx % PROCESS_ICONS.length];
                return (
                  <div
                    key={step.num}
                    className="snap-start shrink-0 w-[76vw] max-w-[290px] sm:w-auto sm:max-w-none bg-[#F9FAF8] sm:bg-white border border-[#E6E8E2] hover:border-[#303C2B]/45 rounded-[2px] p-5 sm:p-6 flex flex-col transition-colors"
                  >
                    <div className="flex items-center justify-between mb-5 sm:mb-6">
                      <span className="relative z-10 w-8 h-8 rounded-full bg-[#303C2B] text-white text-xs font-mono font-semibold inline-flex items-center justify-center tabular-nums ring-4 ring-white">
                        {step.num}
                      </span>
                      <Icon className="w-5 h-5 text-[#4A534E] stroke-[1.5]" aria-hidden="true" />
                    </div>
                    <h3 className="text-[15px] font-bold text-[#172027] leading-snug mb-2">
                      {step.title}
                    </h3>
                    <p className="text-xs sm:text-[13px] text-[#58625D] leading-relaxed">
                      {step.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 5. CUSTOM BAG DEVELOPMENT SPLIT + 5 CAPABILITIES */}
      <section className="py-16 sm:py-20 lg:py-24 bg-[#F5F6F3] border-b border-[#E6E8E2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-8">
          <div className="border border-[#E6E8E2] rounded-[2px] bg-white overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
            {/* Editorial Atelier Photography */}
            <div className="lg:col-span-6 order-first lg:order-last h-[230px] sm:h-[340px] lg:h-auto lg:min-h-[400px] bg-[#ECEEE8]">
              {!atelierImageError ? (
                <img
                  src={EDITORIAL_PATTERN_ATELIER}
                  alt="Baglongfan technical pattern drafting, fabric swatches, and bag development studio"
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  onError={() => setAtelierImageError(true)}
                  className="w-full h-full object-cover object-center"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center p-8 text-center text-sm text-[#58625D]">
                  {t.capabilitiesHeading}
                </div>
              )}
            </div>

            <div className="lg:col-span-6 p-6 sm:p-10 lg:p-14 flex flex-col justify-center">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#303C2B] mb-2.5">
                {t.capabilitiesEyebrow}
              </p>
              <h2 className="text-2xl sm:text-3xl lg:text-[36px] font-bold text-[#172027] leading-[1.18] tracking-[-0.015em]">
                {t.ui.customDevHeading}
              </h2>
              <p className="text-[14px] sm:text-[15.5px] text-[#58625D] mt-3.5 leading-relaxed max-w-lg">
                {t.capabilitiesSubtext}
              </p>
              <div className="grid grid-cols-1 sm:flex sm:flex-wrap gap-2.5 sm:gap-3 mt-7 sm:mt-8">
                <a
                  href="/why-us"
                  onClick={navClick('/why-us')}
                  className="w-full sm:w-auto min-h-[46px] inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#303C2B] hover:bg-[#232D20] rounded-[2px] transition-colors whitespace-nowrap"
                >
                  <span>{t.ui.exploreCapabilities}</span>
                  <ArrowRight className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
                </a>
                <a
                  href={buildQuotePagePath('upload')}
                  onClick={navClick(buildQuotePagePath('upload'))}
                  className="w-full sm:w-auto min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-[#172027] bg-white border border-[#CFD4C9] hover:border-[#172027] rounded-[2px] transition-colors whitespace-nowrap"
                >
                  <Upload className="w-4 h-4 text-[#303C2B]" aria-hidden="true" />
                  <span>{t.briefUploadBtn}</span>
                </a>
              </div>
            </div>
          </div>

          {/* 5 Numbered Capabilities */}
          <div className="bg-white border border-[#E6E8E2] rounded-[2px] divide-y divide-[#E6E8E2] sm:bg-transparent sm:border-0 sm:divide-y-0 sm:grid sm:grid-cols-2 lg:grid-cols-5 sm:gap-4">
            {t.capabilities.map((cap, idx) => (
              <a
                key={cap.title}
                href="/why-us"
                onClick={navClick('/why-us')}
                className="group p-4 sm:p-5 sm:border sm:border-[#E6E8E2] sm:hover:border-[#303C2B] sm:bg-white sm:rounded-[2px] transition-colors flex flex-row sm:flex-col items-start gap-3.5 sm:gap-0"
              >
                <span className="font-mono text-xs sm:text-[11px] font-semibold text-[#303C2B] sm:mb-2.5 pt-0.5 sm:pt-0 shrink-0 tabular-nums">
                  0{idx + 1}.
                </span>
                <div className="min-w-0">
                  <strong className="block text-sm font-bold text-[#172027] group-hover:text-[#303C2B] transition-colors leading-snug">
                    {cap.title}
                  </strong>
                  <span className="block text-xs text-[#58625D] mt-1.5 leading-relaxed">
                    {cap.desc}
                  </span>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* 6. PLAN FOR YOUR DESTINATION */}
      <section className="py-16 sm:py-20 lg:py-24 bg-white border-b border-[#E6E8E2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-3.5 mb-8 sm:mb-11">
            <div className="max-w-2xl">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5D6661] mb-2.5">
                {t.ui.destEyebrow}
              </p>
              <h2 className="text-[26px] sm:text-[36px] font-bold text-[#172027] leading-[1.18] tracking-[-0.015em]">
                {t.ui.destHeading}
              </h2>
              <p className="text-[14px] sm:text-[15.5px] text-[#58625D] mt-2.5 leading-relaxed">
                {t.ui.destSubtext}
              </p>
            </div>
            <a
              href="/resources"
              onClick={navClick('/resources')}
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#172027] hover:text-[#303C2B] transition-colors whitespace-nowrap"
            >
              <span>{t.ui.destLink}</span>
              <ArrowRight className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
            </a>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5">
            {destinationMarkets.map((market) => (
              <a
                key={market.id}
                href={buildQuotePagePath('custom', undefined, undefined, market.marketParam)}
                onClick={navClick(
                  buildQuotePagePath('custom', undefined, undefined, market.marketParam)
                )}
                className="group bg-white border border-[#E6E8E2] hover:border-[#303C2B] rounded-[2px] overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5"
              >
                <div className="aspect-[4/3] sm:aspect-[16/10] bg-[#ECEEE8] overflow-hidden">
                  <img
                    src={market.imageUrl}
                    alt={market.imageAlt}
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    className="w-full h-full object-cover object-center group-hover:scale-[1.03] transition-transform duration-500"
                  />
                </div>
                <div className="p-3.5 sm:p-5 flex items-start justify-between gap-2 sm:gap-3 flex-1">
                  <div className="min-w-0">
                    <h3
                      className="text-[14.5px] sm:text-[17px] font-bold text-[#172027] group-hover:text-[#303C2B] transition-colors leading-snug"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      {market.regionName}
                    </h3>
                    <p className="hidden sm:block font-mono text-[10.5px] text-[#303C2B] mt-1">
                      {market.shippingRoutes}
                    </p>
                    <p className="text-[11.5px] sm:text-xs text-[#58625D] mt-1.5 leading-relaxed line-clamp-2 sm:line-clamp-none">
                      {market.shortSubtitle}
                    </p>
                  </div>
                  <span className="hidden sm:inline-flex w-7 h-7 rounded-full border border-[#CFD4C9] group-hover:border-[#303C2B] group-hover:bg-[#303C2B] group-hover:text-white text-[#303C2B] items-center justify-center shrink-0 transition-colors mt-0.5">
                    <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" aria-hidden="true" />
                  </span>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* 7. INSIGHTS & SOURCING GUIDES */}
      <section className="py-16 sm:py-20 lg:py-24 bg-[#F5F6F3] border-b border-[#E6E8E2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-3.5 mb-8 sm:mb-11">
            <div className="max-w-2xl">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5D6661] mb-2.5">
                {t.ui.guidesEyebrow}
              </p>
              <h2 className="text-[26px] sm:text-[36px] font-bold text-[#172027] leading-[1.18] tracking-[-0.015em]">
                {t.ui.guidesHeading}
              </h2>
              <p className="text-[14px] sm:text-[15.5px] text-[#58625D] mt-2.5 leading-relaxed">
                {t.ui.guidesSubtext}
              </p>
            </div>
            <div className="flex items-center justify-between md:justify-end gap-4">
              <span className="md:hidden text-[11px] font-mono text-[#727C77]">
                {t.ui.swipeGuides}
              </span>
              <a
                href="/resources"
                onClick={navClick('/resources')}
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#172027] hover:text-[#303C2B] transition-colors whitespace-nowrap"
              >
                <span>{t.ui.viewAllArticles}</span>
                <ArrowRight className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="flex overflow-x-auto snap-x snap-mandatory no-scrollbar gap-4 -mx-4 px-4 pb-1 md:mx-0 md:px-0 md:pb-0 md:grid md:grid-cols-3 md:gap-6">
            {sourcingGuides.map((article) => (
              <a
                key={article.slug}
                href={`/resources/${article.slug}`}
                onClick={navClick(`/resources/${article.slug}`)}
                className="snap-start shrink-0 w-[82vw] max-w-[330px] md:w-auto md:max-w-none group bg-white border border-[#E6E8E2] hover:border-[#303C2B] rounded-[2px] overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5"
              >
                <div className="aspect-[16/10] bg-[#ECEEE8] overflow-hidden">
                  <img
                    src={article.imageUrl}
                    alt={article.imageAlt}
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    className="w-full h-full object-cover object-center group-hover:scale-[1.03] transition-transform duration-500"
                  />
                </div>
                <div className="p-5 sm:p-6 flex flex-col flex-1">
                  <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5D6661] mb-2.5">
                    <span className="text-[#303C2B]">{article.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{article.readTime}</span>
                  </div>
                  <h3
                    className="text-[16px] sm:text-[17.5px] font-bold text-[#172027] group-hover:text-[#303C2B] leading-snug mb-2.5 transition-colors"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    {article.title}
                  </h3>
                  <p className="text-xs sm:text-[13px] text-[#58625D] leading-relaxed flex-1">
                    {article.excerpt}
                  </p>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#172027] group-hover:text-[#303C2B] mt-5 pt-3.5 border-t border-[#E6E8E2] transition-colors">
                    <span>{t.ui.readArticle}</span>
                    <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" aria-hidden="true" />
                  </span>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* 8. SIDE-BY-SIDE: USEFUL BRIEF + FREQUENTLY ASKED QUESTIONS */}
      <section className="py-16 sm:py-20 lg:py-24 bg-white border-b border-[#E6E8E2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Card: Start with a Useful Brief */}
          <div className="lg:col-span-5 bg-[#F5F6F3] border border-[#E6E8E2] rounded-[2px] p-6 sm:p-10">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#303C2B] mb-2.5">
              {t.briefEyebrow}
            </p>
            <h2 className="text-2xl sm:text-[28px] font-bold text-[#172027] leading-[1.2]">
              {t.briefHeading}
            </h2>
            <p className="text-[13.5px] sm:text-sm text-[#58625D] mt-2.5 leading-relaxed">
              {t.briefSubtext}
            </p>

            <ul className="mt-6 space-y-4 border-t border-[#DDE0D8] pt-5">
              {t.briefQuestions.map((bq) => (
                <li key={bq.num} className="space-y-1">
                  <div className="flex items-baseline gap-2.5">
                    <span className="font-mono text-xs font-semibold text-[#303C2B] tabular-nums">
                      {bq.num}.
                    </span>
                    <h3 className="text-sm font-bold text-[#172027]">{bq.question}</h3>
                  </div>
                  <p className="text-xs text-[#58625D] leading-relaxed ps-7">{bq.helper}</p>
                </li>
              ))}
            </ul>

            <div className="grid grid-cols-1 sm:flex sm:flex-wrap gap-2.5 sm:gap-3 mt-7 sm:mt-8">
              <a
                href={buildQuotePagePath('custom')}
                onClick={navClick(buildQuotePagePath('custom'))}
                className="w-full sm:w-auto min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#303C2B] hover:bg-[#232D20] rounded-[2px] transition-colors whitespace-nowrap"
              >
                <span>{t.briefCustomBtn}</span>
                <ArrowRight className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
              </a>
              <a
                href={buildQuotePagePath('upload')}
                onClick={navClick(buildQuotePagePath('upload'))}
                className="w-full sm:w-auto min-h-[46px] inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold text-[#172027] bg-white border border-[#CFD4C9] hover:border-[#172027] rounded-[2px] transition-colors whitespace-nowrap"
              >
                <Upload className="w-4 h-4 text-[#303C2B]" aria-hidden="true" />
                <span>{t.briefUploadBtn}</span>
              </a>
            </div>
          </div>

          {/* Right Column: Frequently Asked Questions */}
          <div className="lg:col-span-7">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5D6661] mb-2">
              {t.ui.faqEyebrow}
            </p>
            <h2 className="text-2xl sm:text-[32px] font-bold text-[#172027] leading-[1.2] mb-6">
              {t.faqHeading}
            </h2>

            <div className="divide-y divide-[#DDE0D8] border-t border-b border-[#DDE0D8]">
              {t.faqs.map((item, idx) => {
                const isOpen = openFaqIdx === idx;
                return (
                  <div
                    key={item.q}
                    className={isOpen ? 'bg-[#F9FAF8]/70 px-3 sm:px-4 -mx-3 sm:-mx-4 transition-colors' : ''}
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                      className="w-full min-h-[54px] py-4 sm:py-5 flex items-center justify-between gap-4 text-start cursor-pointer group"
                    >
                      <span
                        className={`text-[14.5px] sm:text-[15.5px] font-semibold transition-colors ${
                          isOpen
                            ? 'text-[#303C2B]'
                            : 'text-[#172027] group-hover:text-[#303C2B]'
                        }`}
                      >
                        {item.q}
                      </span>
                      {isOpen ? (
                        <Minus className="w-4 h-4 text-[#303C2B] shrink-0" aria-hidden="true" />
                      ) : (
                        <Plus className="w-4 h-4 text-[#58625D] shrink-0" aria-hidden="true" />
                      )}
                    </button>
                    {isOpen && (
                      <div className="pb-4 sm:pb-5 pe-4 sm:pe-8 text-[13.5px] sm:text-sm text-[#4A534E] leading-relaxed">
                        {item.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="mt-6">
              <a
                href="/faq"
                onClick={navClick('/faq')}
                className="inline-flex items-center gap-1.5 py-1 text-sm font-semibold text-[#172027] hover:text-[#303C2B] transition-colors"
              >
                <span>{t.ui.viewAllFaqs}</span>
                <ArrowRight className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 9. FULL-BLEED TWILIGHT GLOBAL LOGISTICS CTA BANNER */}
      <section className="relative bg-[#131D26] text-white overflow-hidden">
        {!bannerImageError && (
          <img
            src={BANNER_PORT_LOGISTICS_IMAGE}
            alt="International container port and freight vessel at twilight for Baglongfan worldwide wholesale delivery"
            referrerPolicy="no-referrer"
            loading="lazy"
            onError={() => setBannerImageError(true)}
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
        )}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t sm:ltr:bg-gradient-to-r sm:rtl:bg-gradient-to-l from-[#0C161F]/95 via-[#0C161F]/80 to-[#0C161F]/45"
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
          <div className="max-w-2xl">
            <h2 className="text-[26px] sm:text-4xl font-bold text-white leading-[1.18] tracking-[0.005em]">
              {t.ui.ctaBannerHeading}
            </h2>
            <p className="text-[14px] sm:text-base text-neutral-200 mt-4 leading-relaxed">
              {t.ui.ctaBannerBody}
            </p>

            <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-5 sm:gap-x-7 sm:gap-y-4 mt-7 sm:mt-8">
              <a
                href={buildQuotePagePath('custom')}
                onClick={navClick(buildQuotePagePath('custom'))}
                className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-[#172027] bg-white hover:bg-[#F5F6F3] rounded-[2px] transition-colors whitespace-nowrap"
              >
                <span>{t.headerRequestQuote}</span>
                <ArrowRight className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
              </a>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-[13px] font-medium text-neutral-200">
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-neutral-300" aria-hidden="true" />
                  <span>{t.ui.ctaTrust1}</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-neutral-300" aria-hidden="true" />
                  <span>{t.ui.ctaTrust2}</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-neutral-300" aria-hidden="true" />
                  <span>{t.ui.ctaTrust3}</span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
