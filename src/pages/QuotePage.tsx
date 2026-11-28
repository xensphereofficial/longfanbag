import { Download, MessageCircle } from 'lucide-react';
import { findProductByModelCode } from '../data/catalog';
import type { TranslationDict } from '../i18n/translations';
import type { LanguageCode, QuoteType, ReferenceProduct } from '../types/baglongfan';
import { PageHeader } from '../components/PageHeader';
import { QuoteRequestForm } from '../components/QuoteRequestForm';
import { GA_EVENTS } from '../utils/googleAnalytics';
import { trackMetaPixelEvent } from '../utils/metaPixel';
import { buildWhatsAppUrl } from '../utils/quoteLogic';

interface QuotePageProps {
  initialMode: QuoteType;
  initialModelCode?: string;
  initialColor?: string;
  initialMarket?: string;
  products: ReferenceProduct[];
  language: LanguageCode;
  t: TranslationDict;
  ownerWhatsApp: string;
  onNavigate: (path: string) => void;
}

export function QuotePage({
  initialMode,
  initialModelCode,
  initialColor,
  initialMarket,
  products,
  language,
  t,
  ownerWhatsApp,
  onNavigate,
}: QuotePageProps) {
  const initialProduct = initialModelCode
    ? findProductByModelCode(initialModelCode, products) ?? null
    : null;

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: t.ui.navHome, href: '/' }, { label: t.headerRequestQuote }]}
        eyebrow={t.ui.quoteEyebrow}
        title={t.quoteModalTitle}
        subtitle={t.quoteModalSubtitle}
        onNavigate={onNavigate}
        action={
          <a
            href="/products"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/products');
            }}
            className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-[#172027] bg-white border border-[#CFD4C9] hover:border-[#172027] rounded-[2px] transition-colors whitespace-nowrap"
          >
            <span>{t.ui.browseProducts}</span>
          </a>
        }
      />

      <section className="py-8 sm:py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* Left 7 Columns: Structured 3-Flow Quote Form */}
            <div className="lg:col-span-7 bg-white border border-[#E6E8E2] rounded-[2px] p-4 sm:p-8">
              <QuoteRequestForm
                initialMode={initialMode}
                initialProduct={initialProduct}
                initialColor={initialColor}
                initialDestinationMarket={initialMarket}
                products={products}
                language={language}
                t={t}
                ownerWhatsApp={ownerWhatsApp}
              />
            </div>

            {/* Right 5 Columns: Quotation Scope & Useful Brief Guide */}
            <aside className="lg:col-span-5 space-y-6">
              <div className="bg-[#F5F6F3] border border-[#E6E8E2] rounded-[2px] p-6 space-y-4">
                <h2 className="text-base font-bold text-[#172027]">
                  {t.ui.quoteIncludesHeading}
                </h2>
                <ul className="space-y-3 text-sm text-[#4A534E]">
                  {t.ui.quoteIncludesPoints.map((point, idx) => (
                    <li key={point} className="flex items-start gap-2.5">
                      <span className="font-mono text-xs text-[#303C2B] font-semibold mt-0.5">
                        0{idx + 1}.
                      </span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-white border border-[#E6E8E2] rounded-[2px] p-6 space-y-4">
                <h2 className="text-base font-bold text-[#172027]">{t.briefHeading}</h2>
                <dl className="space-y-3 text-xs sm:text-sm">
                  {t.briefQuestions.map((bq) => (
                    <div key={bq.num} className="pb-3 border-b border-[#E6E8E2] last:border-b-0 last:pb-0">
                      <dt className="font-semibold text-[#172027]">
                        <span className="font-mono text-xs text-[#303C2B] me-1.5">{bq.num}</span>
                        {bq.question}
                      </dt>
                      <dd className="text-[#58625D] mt-1 leading-relaxed">{bq.helper}</dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div className="bg-[#303C2B] text-white rounded-[2px] p-6 space-y-4">
                <h2 className="text-base font-bold text-white">{t.ui.directWhatsAppHeading}</h2>
                <p className="text-xs sm:text-sm text-[#E6EAE0] leading-relaxed">
                  {t.heroNoCartNote}
                </p>
                <div className="flex flex-wrap gap-2.5 pt-1">
                  <a
                    href={buildWhatsAppUrl(
                      ownerWhatsApp,
                      'Hello Baglongfan, I am preparing a wholesale bag quote brief and have a quick question.'
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => {
                      GA_EVENTS.whatsAppClicked('quote_sidebar');
                      trackMetaPixelEvent('Contact', { channel: 'whatsapp_quote_sidebar' });
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#172027] bg-white hover:bg-[#F5F6F3] rounded-[2px] transition-colors"
                  >
                    <MessageCircle className="w-3.5 h-3.5 text-[#303C2B]" aria-hidden="true" />
                    <span>{t.headerWhatsApp}</span>
                  </a>
                  <a
                    href="/api/catalog.pdf"
                    download="Baglongfan-Reference-Catalog.pdf"
                    onClick={() => {
                      GA_EVENTS.catalogDownloaded('quote_sidebar');
                      trackMetaPixelEvent('ViewContent', { content_name: 'quote_sidebar_pdf' });
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white border border-white/35 hover:border-white rounded-[2px] transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t.downloadCatalogBtn}</span>
                  </a>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
