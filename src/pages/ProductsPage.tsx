import { useMemo, useState } from 'react';
import { ArrowRight, Download, Search, Upload } from 'lucide-react';
import { PRODUCT_SPECS } from '../data/catalog';
import type { TranslationDict } from '../i18n/translations';
import type { ReferenceProduct } from '../types/baglongfan';
import { PageHeader } from '../components/PageHeader';
import { ProductCard } from '../components/ProductCard';
import { buildQuotePagePath } from '../utils/router';
import { GA_EVENTS } from '../utils/googleAnalytics';
import { trackMetaPixelEvent } from '../utils/metaPixel';
import {
  filterAndSortReferenceProducts,
  type CatalogSortOption,
} from '../utils/siteSettings';

interface ProductsPageProps {
  t: TranslationDict;
  products: ReferenceProduct[];
  onNavigate: (path: string) => void;
  onOpenQuickQuote: (product: ReferenceProduct, color: string) => void;
}

export function ProductsPage({ t, products, onNavigate, onOpenQuickQuote }: ProductsPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<CatalogSortOption>('default');

  const filteredProducts = useMemo(
    () =>
      filterAndSortReferenceProducts(products, {
        groupFilter: 'all',
        searchQuery,
        sortBy,
        getGroup: (code) => PRODUCT_SPECS[code]?.group ?? 'backpacks',
        getTranslatedName: (p) => t.products[p.id]?.name ?? p.defaultName,
      }),
    [products, searchQuery, sortBy, t.products]
  );

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: t.ui.navHome, href: '/' }, { label: t.navProducts }]}
        eyebrow={t.collectionEyebrow}
        title={t.collectionHeading}
        subtitle={t.collectionSubtext}
        onNavigate={onNavigate}
        action={
          <a
            href="/api/catalog.pdf"
            download="Baglongfan-Reference-Catalog.pdf"
            onClick={() => {
              trackMetaPixelEvent('ViewContent', { content_name: 'products_page_pdf' });
              GA_EVENTS.catalogDownloaded('products_page');
            }}
            className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#303C2B] hover:bg-[#232D20] rounded-[2px] transition-colors whitespace-nowrap"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>{t.downloadCatalogBtn}</span>
          </a>
        }
      />

      <section className="py-8 sm:py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Clean Search & Sort Toolbar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 pb-5 sm:pb-6 border-b border-[#E6E8E2] mb-5 sm:mb-6">
            <p className="text-xs sm:text-sm font-medium text-[#58625D]">
              {t.ui.showingStylesPrefix}{' '}
              <span className="font-mono font-semibold text-[#172027]">{filteredProducts.length}</span>{' '}
              {t.ui.showingStylesSuffix}
            </p>

            <div className="grid grid-cols-1 sm:flex sm:flex-row items-stretch sm:items-center gap-2.5">
              <div className="relative">
                <Search
                  className="w-4 h-4 text-[#727C77] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t.ui.searchPlaceholder}
                  aria-label={t.ui.searchPlaceholder}
                  className="w-full sm:w-64 min-h-[44px] sm:min-h-0 ps-9 pe-3 py-2 text-[16px] sm:text-sm bg-white border border-[#CFD4C9] focus:border-[#303C2B] rounded-[2px] text-[#172027]"
                />
              </div>

              <select
                aria-label={t.ui.sortFeatured}
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as CatalogSortOption)}
                className="min-h-[44px] sm:min-h-0 px-3 py-2 text-[16px] sm:text-sm bg-white border border-[#CFD4C9] focus:border-[#303C2B] rounded-[2px] text-[#172027]"
              >
                <option value="default">{t.ui.sortFeatured}</option>
                <option value="price_asc">{t.ui.sortPriceAsc}</option>
                <option value="price_desc">{t.ui.sortPriceDesc}</option>
              </select>
            </div>
          </div>

          <p className="text-xs text-[#58625D] mb-6 sm:mb-8 leading-relaxed">{t.collectionNotice}</p>

          {/* Uniform 3-column catalog grid */}
          {filteredProducts.length === 0 ? (
            <div className="py-14 px-4 text-center bg-[#F5F6F3] border border-[#E6E8E2] rounded-[2px] space-y-3">
              <p className="text-sm font-semibold text-[#172027]">
                {t.ui.noMatchesPrefix} “{searchQuery}”.
              </p>
              <p className="text-xs text-[#58625D]">
                {t.ui.noMatchesHint}
              </p>
              <div className="flex flex-col sm:flex-row justify-center gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                  }}
                  className="min-h-[44px] px-4 py-2 text-xs font-semibold text-[#172027] bg-white border border-[#CFD4C9] hover:border-[#172027] rounded-[2px] cursor-pointer"
                >
                  {t.ui.resetFilters}
                </button>
                <a
                  href={buildQuotePagePath('upload')}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(buildQuotePagePath('upload'));
                  }}
                  className="min-h-[44px] inline-flex items-center justify-center px-4 py-2 text-xs font-semibold text-white bg-[#303C2B] hover:bg-[#232D20] rounded-[2px]"
                >
                  {t.briefUploadBtn}
                </a>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 lg:gap-8">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  t={t}
                  onViewSpecs={(code) => onNavigate(`/products/${code}`)}
                  onRequestQuote={(prod, col) => onOpenQuickQuote(prod, col)}
                />
              ))}
            </div>
          )}

          {/* Custom / Upload Banner */}
          <div className="mt-12 sm:mt-16 bg-[#F5F6F3] border border-[#E6E8E2] rounded-[2px] p-6 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="max-w-2xl">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#303C2B] mb-2">
                {t.ui.customBannerEyebrow}
              </p>
              <h2 className="text-xl sm:text-2xl font-bold text-[#172027]">
                {t.ui.customBannerHeading}
              </h2>
              <p className="text-[13.5px] sm:text-sm text-[#58625D] mt-2 leading-relaxed">
                {t.ui.customBannerBody}
              </p>
            </div>
            <div className="grid grid-cols-1 sm:flex sm:flex-wrap gap-2.5 sm:gap-3 shrink-0">
              <a
                href={buildQuotePagePath('custom')}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(buildQuotePagePath('custom'));
                }}
                className="w-full sm:w-auto min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#303C2B] hover:bg-[#232D20] rounded-[2px] transition-colors whitespace-nowrap"
              >
                <span>{t.briefCustomBtn}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
              <a
                href={buildQuotePagePath('upload')}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(buildQuotePagePath('upload'));
                }}
                className="w-full sm:w-auto min-h-[46px] inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#172027] bg-white border border-[#CFD4C9] hover:border-[#172027] rounded-[2px] transition-colors whitespace-nowrap"
              >
                <Upload className="w-4 h-4 text-[#303C2B]" aria-hidden="true" />
                <span>{t.briefUploadBtn}</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
