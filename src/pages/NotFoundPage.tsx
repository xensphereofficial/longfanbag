import { ArrowRight, Home, MessageCircle, Search } from 'lucide-react';
import type { TranslationDict } from '../i18n/translations';
import { GA_EVENTS } from '../utils/googleAnalytics';
import { buildWhatsAppUrl } from '../utils/quoteLogic';
import { buildQuotePagePath } from '../utils/router';

interface NotFoundPageProps {
  t: TranslationDict;
  ownerWhatsApp: string;
  onNavigate: (path: string) => void;
}

export function NotFoundPage({ t, ownerWhatsApp, onNavigate }: NotFoundPageProps) {
  const navClick = (path: string) => (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    onNavigate(path);
  };

  const whatsAppHref = buildWhatsAppUrl(
    ownerWhatsApp,
    'Hello Baglongfan, I need help finding a wholesale bag style or sourcing info on your website.'
  );

  return (
    <section className="py-20 sm:py-28 lg:py-36 bg-white">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        {/* Large 404 Badge */}
        <div className="inline-flex items-center justify-center w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-[#F5F6F3] border border-[#E6E8E2] mb-8">
          <span className="text-[36px] sm:text-[42px] font-bold font-mono text-[#303C2B] tabular-nums">
            404
          </span>
        </div>

        <h1
          className="text-[28px] sm:text-[40px] font-bold text-[#172027] leading-[1.15] tracking-[-0.02em] mb-4"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          Page Not Found
        </h1>

        <p className="text-[15px] sm:text-base text-[#58625D] leading-relaxed max-w-lg mx-auto mb-10">
          The page you are looking for does not exist or has been moved.
          Explore our China wholesale bag catalog or request a custom OEM/ODM quote below.
        </p>

        {/* Primary Action Buttons */}
        <div className="grid grid-cols-1 sm:flex sm:flex-wrap sm:justify-center gap-3 sm:gap-4 mb-10">
          <a
            href="/"
            onClick={navClick('/')}
            className="min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#303C2B] hover:bg-[#232D20] rounded-[2px] transition-colors whitespace-nowrap"
          >
            <Home className="w-4 h-4" aria-hidden="true" />
            <span>{t.ui.navHome}</span>
          </a>

          <a
            href="/products"
            onClick={navClick('/products')}
            className="min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-[#172027] bg-white border border-[#CFD4C9] hover:border-[#172027] rounded-[2px] transition-colors whitespace-nowrap"
          >
            <Search className="w-4 h-4 text-[#303C2B]" aria-hidden="true" />
            <span>{t.navProducts}</span>
          </a>

          <a
            href={buildQuotePagePath('custom')}
            onClick={navClick(buildQuotePagePath('custom'))}
            className="min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-[#172027] bg-white border border-[#CFD4C9] hover:border-[#172027] rounded-[2px] transition-colors whitespace-nowrap"
          >
            <span>{t.headerRequestQuote}</span>
            <ArrowRight className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
          </a>
        </div>

        {/* Quick Links */}
        <div className="border-t border-[#E6E8E2] pt-8">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5D6661] mb-4">
            {t.ui.quickLinks}
          </p>
          <div className="flex flex-wrap justify-center gap-2.5">
            {[
              { label: t.navProducts, path: '/products' },
              { label: t.navWhyUs, path: '/why-us' },
              { label: t.navProcess, path: '/process' },
              { label: t.ui.navResources, path: '/resources' },
              { label: t.navFaq, path: '/faq' },
              { label: t.navContact, path: '/contact' },
            ].map((link) => (
              <a
                key={link.path}
                href={link.path}
                onClick={navClick(link.path)}
                className="px-3 py-1.5 text-xs font-medium text-[#39423E] bg-[#F5F6F3] border border-[#E6E8E2] hover:border-[#303C2B] hover:text-[#172027] rounded-[2px] transition-colors"
              >
                {link.label}
              </a>
            ))}
          </div>
        </div>

        {/* Direct WhatsApp Help */}
        {ownerWhatsApp && (
          <div className="mt-8 pt-6 border-t border-[#E6E8E2]">
            <a
              href={whatsAppHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => GA_EVENTS.whatsAppClicked('404_page')}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#25D366] hover:text-[#1EBE5D] transition-colors"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              <span>{t.ui.chatOnWhatsApp}</span>
            </a>
          </div>
        )}
      </div>
    </section>
  );
}
