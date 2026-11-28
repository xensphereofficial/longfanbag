import { useState } from 'react';
import { ArrowRight, MessageCircle, Minus, Plus } from 'lucide-react';
import type { TranslationDict } from '../i18n/translations';
import { PageHeader } from '../components/PageHeader';
import { GA_EVENTS } from '../utils/googleAnalytics';
import { trackMetaPixelEvent } from '../utils/metaPixel';
import { buildQuotePagePath } from '../utils/router';
import { buildWhatsAppUrl } from '../utils/quoteLogic';

interface FaqPageProps {
  t: TranslationDict;
  ownerWhatsApp: string;
  onNavigate: (path: string) => void;
}

export function FaqPage({ t, ownerWhatsApp, onNavigate }: FaqPageProps) {
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  const allFaqs = [...t.faqs, ...t.ui.extraFaqs];

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: t.ui.navHome, href: '/' }, { label: t.navFaq }]}
        eyebrow={t.ui.faqEyebrow}
        title={t.faqHeading}
        subtitle={t.ui.faqPageSubtext}
        onNavigate={onNavigate}
      />

      <section className="py-12 sm:py-16 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="divide-y divide-[#DDE0D8] border-t border-b border-[#DDE0D8]">
            {allFaqs.map((item, idx) => {
              const isOpen = openIdx === idx;
              return (
                <div key={item.q}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIdx(isOpen ? null : idx)}
                    className="w-full min-h-[56px] py-5 flex items-center justify-between gap-4 text-start cursor-pointer group"
                  >
                    <span className="text-base font-semibold text-[#172027] group-hover:text-[#303C2B] transition-colors">
                      {item.q}
                    </span>
                    {isOpen ? (
                      <Minus className="w-4 h-4 text-[#303C2B] shrink-0" />
                    ) : (
                      <Plus className="w-4 h-4 text-[#58625D] shrink-0" />
                    )}
                  </button>
                  {isOpen && (
                    <div className="pb-5 pe-8 text-sm text-[#58625D] leading-relaxed">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="bg-[#F5F6F3] border border-[#E6E8E2] rounded-[2px] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div>
              <h2 className="text-lg font-bold text-[#172027]">{t.ui.faqBottomHeading}</h2>
              <p className="text-sm text-[#58625D] mt-1">
                {t.ui.faqBottomSubtext}
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <a
                href={buildWhatsAppUrl(
                  ownerWhatsApp,
                  'Hello Baglongfan, I have a question about wholesale bag sourcing.'
                )}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  GA_EVENTS.whatsAppClicked('faq_page');
                  trackMetaPixelEvent('Contact', { channel: 'whatsapp_faq_page' });
                }}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#172027] bg-white border border-[#CFD4C9] hover:border-[#172027] rounded-[2px]"
              >
                <MessageCircle className="w-4 h-4 text-[#303C2B]" />
                <span>{t.headerWhatsApp}</span>
              </a>
              <a
                href={buildQuotePagePath('custom')}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(buildQuotePagePath('custom'));
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#303C2B] hover:bg-[#232D20] rounded-[2px]"
              >
                <span>{t.headerRequestQuote}</span>
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
