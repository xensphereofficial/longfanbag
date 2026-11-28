import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  MessageCircle,
  ShoppingBag,
} from 'lucide-react';
import {
  findProductByModelCode,
  PRODUCT_SPECS,
  REFERENCE_PRODUCTS,
} from '../data/catalog';
import type { TranslationDict } from '../i18n/translations';
import type { ReferenceProduct } from '../types/baglongfan';
import { PageHeader } from '../components/PageHeader';
import { ProductCard } from '../components/ProductCard';
import { NotFoundPage } from './NotFoundPage';
import { GA_EVENTS } from '../utils/googleAnalytics';
import { trackMetaPixelEvent } from '../utils/metaPixel';
import { getProductGallery } from '../utils/productLogic';
import { buildWhatsAppUrl } from '../utils/quoteLogic';
import { buildQuotePagePath } from '../utils/router';

interface ProductDetailPageProps {
  modelCode: string;
  products: ReferenceProduct[];
  t: TranslationDict;
  ownerWhatsApp: string;
  onNavigate: (path: string) => void;
  onOpenQuickQuote: (product: ReferenceProduct, color: string) => void;
}

export function ProductDetailPage({
  modelCode,
  products,
  t,
  ownerWhatsApp,
  onNavigate,
  onOpenQuickQuote,
}: ProductDetailPageProps) {
  const catalogList = products.length > 0 ? products : REFERENCE_PRODUCTS;
  const matchedProduct = findProductByModelCode(modelCode, catalogList);
  const product = matchedProduct ?? catalogList[0];
  const gallery = getProductGallery(product);
  const [selectedColor, setSelectedColor] = useState(product.colors[0]?.name ?? 'Black');
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const [photoError, setPhotoError] = useState(false);

  useEffect(() => {
    setSelectedColor(product.colors[0]?.name ?? 'Black');
    setActivePhotoIndex(0);
    setPhotoError(false);
    if (matchedProduct) {
      GA_EVENTS.productViewed(
        matchedProduct.modelCode,
        t.products[matchedProduct.id]?.name ?? matchedProduct.defaultName
      );
      trackMetaPixelEvent('ViewContent', { content_name: matchedProduct.modelCode });
    }
  }, [product.modelCode, Boolean(matchedProduct)]);

  if (!matchedProduct) {
    return <NotFoundPage t={t} ownerWhatsApp={ownerWhatsApp} onNavigate={onNavigate} />;
  }

  const activePhotoUrl = gallery[activePhotoIndex] ?? product.imageUrl;

  useEffect(() => {
    setPhotoError(false);
  }, [activePhotoUrl]);

  const translatedProduct = t.products[product.id];
  const displayName = translatedProduct?.name ?? product.defaultName;
  const displayCategory =
    translatedProduct?.category ?? product.categoryLabel ?? t.ui.referenceStyleFallback;
  const displayNote = translatedProduct?.note ?? product.description ?? '';
  const fallbackSpecs = PRODUCT_SPECS[product.modelCode];
  const typicalMaterials = product.typicalMaterials || fallbackSpecs?.typicalMaterials || '';
  const brandingMethods = product.brandingMethods || fallbackSpecs?.brandingMethods || '';
  const packagingOptions = product.packagingOptions || fallbackSpecs?.packagingOptions || '';
  const useCase = product.useCase || fallbackSpecs?.useCase || '';
  const moqNote = product.moqNote || t.ui.defaultMoqNote;

  const peerProducts = catalogList.filter((p) => p.modelCode !== product.modelCode).slice(0, 3);
  const quotePath = buildQuotePagePath('reference', product.modelCode, selectedColor);

  return (
    <>
      <PageHeader
        breadcrumbs={[
          { label: t.ui.navHome, href: '/' },
          { label: t.navProducts, href: '/products' },
          { label: `${product.modelCode} — ${displayName}` },
        ]}
        eyebrow={`${product.modelCode} · ${displayCategory.toUpperCase()}`}
        title={displayName}
        subtitle={displayNote}
        onNavigate={onNavigate}
        action={
          <a
            href="/products"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/products');
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold text-[#172027] bg-white border border-[#CFD4C9] hover:border-[#172027] rounded-[2px] transition-colors whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
            <span>{t.ui.allReferenceStyles}</span>
          </a>
        }
      />

      {/* PURE PRODUCT SHOWCASE & SPECIFICATION SHEET — Separate from Quote Form */}
      <section className="py-10 sm:py-16 bg-white border-b border-[#E6E8E2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* Left Column: Studio Product Photo & Multi-Angle Gallery */}
            <div className="lg:col-span-6 space-y-4">
              <div className="relative aspect-[4/3] w-full rounded-[2px] overflow-hidden bg-[#F5F6F3] border border-[#E6E8E2]">
                {!photoError ? (
                  <img
                    src={activePhotoUrl}
                    alt={`${displayName} (${product.modelCode}) photo ${activePhotoIndex + 1}`}
                    referrerPolicy="no-referrer"
                    onError={() => setPhotoError(true)}
                    className="w-full h-full object-cover object-center transition-opacity duration-200"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-[#58625D] p-8 text-center">
                    <ShoppingBag className="w-10 h-10 text-[#8C958E]" aria-hidden="true" />
                    <span className="text-xs font-mono">{product.modelCode}</span>
                    <span className="text-sm font-medium text-[#172027]">{displayName}</span>
                  </div>
                )}

                {gallery.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setActivePhotoIndex((prev) => (prev - 1 + gallery.length) % gallery.length)
                      }
                      aria-label="Previous product photo"
                      className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 hover:bg-white border border-[#CFD4C9] text-[#172027] flex items-center justify-center shadow-sm transition-colors cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setActivePhotoIndex((prev) => (prev + 1) % gallery.length)}
                      aria-label="Next product photo"
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 hover:bg-white border border-[#CFD4C9] text-[#172027] flex items-center justify-center shadow-sm transition-colors cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                    <span className="absolute bottom-3 end-3 px-2.5 py-1 text-[11px] font-mono font-semibold bg-[#172027]/75 text-white rounded-[2px]">
                      {activePhotoIndex + 1} / {gallery.length}
                    </span>
                  </>
                )}
              </div>

              {gallery.length > 1 && (
                <div className="grid grid-cols-4 sm:grid-cols-5 gap-2.5">
                  {gallery.map((photoUrl, idx) => {
                    const isActive = idx === activePhotoIndex;
                    return (
                      <button
                        key={`${photoUrl}-${idx}`}
                        type="button"
                        onClick={() => setActivePhotoIndex(idx)}
                        aria-label={`View photo ${idx + 1} of ${displayName}`}
                        aria-current={isActive ? 'true' : undefined}
                        className={`aspect-[4/3] rounded-[2px] overflow-hidden bg-[#F5F6F3] border transition-all cursor-pointer ${
                          isActive
                            ? 'border-[#303C2B] ring-2 ring-[#303C2B]/40'
                            : 'border-[#E6E8E2] opacity-80 hover:opacity-100 hover:border-[#303C2B]/50'
                        }`}
                      >
                        <img
                          src={photoUrl}
                          alt={`${displayName} thumbnail ${idx + 1}`}
                          referrerPolicy="no-referrer"
                          loading="lazy"
                          className="w-full h-full object-cover object-center"
                        />
                      </button>
                    );
                  })}
                </div>
              )}

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-[#F5F6F3] border border-[#E6E8E2] rounded-[2px] text-xs text-[#58625D]">
                <span>{t.collectionNotice}</span>
                <a
                  href="/api/catalog.pdf"
                  download="Baglongfan-Reference-Catalog.pdf"
                  onClick={() => {
                    GA_EVENTS.catalogDownloaded(`product_${product.modelCode}`);
                    trackMetaPixelEvent('ViewContent', { content_name: `${product.modelCode}_pdf` });
                  }}
                  className="inline-flex items-center gap-1.5 font-semibold text-[#303C2B] hover:underline whitespace-nowrap shrink-0"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t.ui.pdfCatalogShort}</span>
                </a>
              </div>
            </div>

            {/* Right Column: Pricing, Colour Swatches, Spec Sheet & Link to Separate Quote Page */}
            <div className="lg:col-span-6 space-y-6">
              {/* Price & Colour Selection Card */}
              <div className="bg-[#F9FAF8] border border-[#E6E8E2] rounded-[2px] p-5 sm:p-6 space-y-5">
                <div className="flex flex-wrap items-baseline justify-between gap-3 pb-4 border-b border-[#E6E8E2]">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5D6661]">
                      {t.ui.indicativeWholesalePrice}
                    </p>
                    <p className="text-2xl sm:text-3xl font-bold text-[#303C2B] font-mono tabular-nums mt-1">
                      <span className="text-sm font-sans font-normal text-[#58625D]">
                        {t.startingFrom}{' '}
                      </span>
                      ${product.startingPriceUsd.toFixed(2)}{' '}
                      <span className="text-sm font-sans font-medium text-[#58625D]">USD</span>
                    </p>
                  </div>
                  <span className="font-mono text-xs font-semibold px-2.5 py-1 bg-white border border-[#E6E8E2] text-[#172027] rounded-[2px]">
                    {product.modelCode}
                  </span>
                </div>

                {/* Interactive Colour Swatches */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#172027]">{t.coloursLabel}</span>
                    <span className="font-medium text-[#303C2B]">
                      {t.colors[selectedColor] ?? selectedColor}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Select colour">
                    {product.colors.map((swatch) => {
                      const isSelected = swatch.name === selectedColor;
                      const swatchLabel = t.colors[swatch.name] ?? swatch.name;
                      return (
                        <button
                          key={swatch.id}
                          type="button"
                          role="radio"
                          aria-checked={isSelected}
                          onClick={() => setSelectedColor(swatch.name)}
                          className={`inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-[2px] border transition-colors cursor-pointer ${
                            isSelected
                              ? 'border-[#303C2B] bg-[#303C2B] text-white'
                              : 'border-[#CFD4C9] bg-white text-[#172027] hover:border-[#303C2B]'
                          }`}
                        >
                          <span
                            className="w-3.5 h-3.5 rounded-full shrink-0"
                            style={{
                              backgroundColor: swatch.hex,
                              border: swatch.borderHex
                                ? `1px solid ${swatch.borderHex}`
                                : '1px solid rgba(255,255,255,0.28)',
                            }}
                          />
                          <span>{swatchLabel}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Primary CTAs — Navigate to Dedicated /quote Page */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <a
                    href={quotePath}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(quotePath);
                    }}
                    className="min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#303C2B] hover:bg-[#232D20] rounded-[2px] transition-colors whitespace-nowrap"
                  >
                    <span>{t.getQuoteForStyle}</span>
                    <ArrowRight className="w-4 h-4 shrink-0 rtl:rotate-180" aria-hidden="true" />
                  </a>

                  <a
                    href={buildWhatsAppUrl(
                      ownerWhatsApp,
                      `Hello Baglongfan, I would like a wholesale quote for ${product.modelCode} (${displayName}) in ${selectedColor}.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => {
                      GA_EVENTS.whatsAppClicked(`product_${product.modelCode}`);
                      trackMetaPixelEvent('Contact', { channel: `whatsapp_${product.modelCode}` });
                    }}
                    className="min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-[#172027] bg-white border border-[#CFD4C9] hover:border-[#172027] rounded-[2px] transition-colors whitespace-nowrap"
                  >
                    <MessageCircle className="w-4 h-4 text-[#303C2B] shrink-0" aria-hidden="true" />
                    <span>{t.ui.askOnWhatsApp}</span>
                  </a>
                </div>

                <ul className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-[#58625D] pt-1">
                  <li className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#303C2B]" aria-hidden="true" />
                    <span>{t.ui.customLogoFabricOption}</span>
                  </li>
                  <li className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#303C2B]" aria-hidden="true" />
                    <span>{t.ui.sampleAvailableOption}</span>
                  </li>
                </ul>
              </div>

              {/* Technical Specification Sheet */}
              <div className="border border-[#E6E8E2] rounded-[2px] overflow-hidden">
                <div className="px-5 py-3.5 bg-[#F5F6F3] border-b border-[#E6E8E2] flex items-center justify-between">
                  <h2
                    className="text-sm font-bold text-[#172027]"
                    style={{ fontFamily: 'var(--font-sans)' }}
                  >
                    {t.ui.specSheetTitle}
                  </h2>
                  <span className="font-mono text-xs text-[#58625D]">{product.modelCode}</span>
                </div>
                <dl className="divide-y divide-[#E6E8E2] text-sm">
                  <div className="px-5 py-3.5 grid grid-cols-12 gap-4">
                    <dt className="col-span-5 text-[#6B746F]">{t.dimensionsLabel}</dt>
                    <dd className="col-span-7 font-mono text-[#172027] tabular-nums">
                      {product.dimensions}
                    </dd>
                  </div>
                  <div className="px-5 py-3.5 grid grid-cols-12 gap-4">
                    <dt className="col-span-5 text-[#6B746F]">{t.ui.refColoursLabel}</dt>
                    <dd className="col-span-7 text-[#172027]">
                      {product.colors.map((c) => t.colors[c.name] ?? c.name).join(', ')}
                    </dd>
                  </div>
                  {typicalMaterials && (
                    <div className="px-5 py-3.5 grid grid-cols-12 gap-4">
                      <dt className="col-span-5 text-[#6B746F]">{t.ui.configurableFabricsLabel}</dt>
                      <dd className="col-span-7 text-[#172027]">{typicalMaterials}</dd>
                    </div>
                  )}
                  {brandingMethods && (
                    <div className="px-5 py-3.5 grid grid-cols-12 gap-4">
                      <dt className="col-span-5 text-[#6B746F]">{t.ui.logoBrandingLabel}</dt>
                      <dd className="col-span-7 text-[#172027]">{brandingMethods}</dd>
                    </div>
                  )}
                  {packagingOptions && (
                    <div className="px-5 py-3.5 grid grid-cols-12 gap-4">
                      <dt className="col-span-5 text-[#6B746F]">{t.ui.exportPackagingLabel}</dt>
                      <dd className="col-span-7 text-[#172027]">{packagingOptions}</dd>
                    </div>
                  )}
                  {useCase && (
                    <div className="px-5 py-3.5 grid grid-cols-12 gap-4">
                      <dt className="col-span-5 text-[#6B746F]">{t.ui.typicalMarketUseLabel}</dt>
                      <dd className="col-span-7 text-[#172027]">{useCase}</dd>
                    </div>
                  )}
                  <div className="px-5 py-3.5 grid grid-cols-12 gap-4">
                    <dt className="col-span-5 text-[#6B746F]">{t.ui.moqLeadTimeLabel}</dt>
                    <dd className="col-span-7 text-[#4A534E]">{moqNote}</dd>
                  </div>
                </dl>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Related Reference Silhouettes */}
      <section className="py-16 bg-[#F5F6F3]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold text-[#172027] mb-8">{t.ui.otherReferenceSilhouettes}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {peerProducts.map((peer) => (
              <ProductCard
                key={peer.id}
                product={peer}
                t={t}
                onViewSpecs={(code) => onNavigate(`/products/${code}`)}
                onRequestQuote={(prod, col) => onOpenQuickQuote(prod, col)}
              />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
