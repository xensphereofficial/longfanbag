import { ArrowRight, Download, Globe, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { SUPPORTED_LANGUAGES, type TranslationDict } from '../i18n/translations';
import type { LanguageCode, ReferenceProduct, SiteContactSettings } from '../types/baglongfan';
import { GA_EVENTS } from '../utils/googleAnalytics';
import { trackMetaPixelEvent } from '../utils/metaPixel';
import { buildWhatsAppUrl } from '../utils/quoteLogic';
import { buildQuotePagePath } from '../utils/router';
import {
  resolveDisplayAddress,
  resolveDisplayEmail,
  resolveDisplayPhone,
  toTelHref,
} from '../utils/siteSettings';

interface FooterProps {
  t: TranslationDict;
  products: ReferenceProduct[];
  language: LanguageCode;
  enabledLanguages?: LanguageCode[];
  onLanguageChange: (lang: LanguageCode) => void;
  onNavigate: (path: string) => void;
  ownerWhatsApp: string;
  siteSettings: SiteContactSettings;
}

export function Footer({
  t,
  products,
  language,
  enabledLanguages,
  onLanguageChange,
  onNavigate,
  ownerWhatsApp,
  siteSettings,
}: FooterProps) {
  const linkClick = (path: string) => (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    onNavigate(path);
  };

  const availableLanguages =
    enabledLanguages && enabledLanguages.length > 0
      ? SUPPORTED_LANGUAGES.filter((l) => enabledLanguages.includes(l.code))
      : SUPPORTED_LANGUAGES;

  const socialLinks = [
    { label: 'Instagram', url: siteSettings.instagramUrl },
    { label: 'LinkedIn', url: siteSettings.linkedinUrl },
    { label: 'Facebook', url: siteSettings.facebookUrl },
    { label: 'YouTube', url: siteSettings.youtubeUrl },
  ].filter((item) => item.url && item.url.trim().length > 0);

  return (
    <footer className="bg-white text-[#4A534E] border-t border-[#E6E8E2]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 sm:pt-16 pb-24 lg:pb-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-x-10 gap-y-9 sm:gap-y-12 pb-10 sm:pb-14 border-b border-[#E6E8E2]">
          {/* Column 1: Brand Positioning */}
          <div className="lg:col-span-4 space-y-3.5">
            <a
              href="/"
              onClick={linkClick('/')}
              aria-label="Longfan Bags — Home"
              className="inline-block"
            >
              <img
                src="/assets/aistudio/image_ad8345d7.png"
                alt="Longfan Bags"
                className="h-20 sm:h-24 w-auto object-contain mix-blend-multiply"
              />
            </a>
            <p className="text-sm text-[#58625D] leading-relaxed max-w-sm">
              {t.footerTagline}
            </p>
            <p className="text-xs text-[#727C77] leading-relaxed max-w-sm">
              {t.heroNoCartNote}
            </p>
          </div>

          {/* Columns 2 & 3 grouped in a tidy 2-col row on mobile so footer doesn't become overly tall */}
          <div className="grid grid-cols-2 gap-6 md:contents">
            {/* Column 2: Quick Links */}
            <div className="lg:col-span-2 space-y-3">
              <h2
                className="text-sm font-bold text-[#172027]"
                style={{ fontFamily: 'var(--font-sans)' }}
              >
                {t.ui.quickLinks}
              </h2>
              <ul className="space-y-2 text-[13px] sm:text-sm">
                <li>
                  <a href="/" onClick={linkClick('/')} className="hover:text-[#172027] transition-colors">
                    {t.ui.navHome}
                  </a>
                </li>
                <li>
                  <a href="/products" onClick={linkClick('/products')} className="hover:text-[#172027] transition-colors">
                    {t.navProducts}
                  </a>
                </li>
                <li>
                  <a href="/why-us" onClick={linkClick('/why-us')} className="hover:text-[#172027] transition-colors">
                    {t.navWhyUs}
                  </a>
                </li>
                <li>
                  <a href="/process" onClick={linkClick('/process')} className="hover:text-[#172027] transition-colors">
                    {t.navProcess}
                  </a>
                </li>
                <li>
                  <a href="/resources" onClick={linkClick('/resources')} className="hover:text-[#172027] transition-colors">
                    {t.ui.navResources}
                  </a>
                </li>
                <li>
                  <a href="/faq" onClick={linkClick('/faq')} className="hover:text-[#172027] transition-colors">
                    {t.navFaq}
                  </a>
                </li>
                <li>
                  <a href="/contact" onClick={linkClick('/contact')} className="hover:text-[#172027] transition-colors">
                    {t.navContact}
                  </a>
                </li>
              </ul>
            </div>

            {/* Column 3: Reference Models */}
            <div className="lg:col-span-3 space-y-3">
              <h2
                className="text-sm font-bold text-[#172027]"
                style={{ fontFamily: 'var(--font-sans)' }}
              >
                {t.collectionHeading}
              </h2>
              <ul className="space-y-2 text-[13px] sm:text-sm">
                {products.slice(0, 6).map((item) => (
                  <li key={item.modelCode}>
                    <a
                      href={`/products/${item.modelCode}`}
                      onClick={linkClick(`/products/${item.modelCode}`)}
                      className="hover:text-[#172027] transition-colors"
                    >
                      {t.products[item.id]?.name ?? item.defaultName}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Column 4: Contact Placeholders & Sourcing Desk */}
          <div className="lg:col-span-3 space-y-3.5">
            <h2
              className="text-sm font-bold text-[#172027]"
              style={{ fontFamily: 'var(--font-sans)' }}
            >
              {t.contactDirectTitle}
            </h2>
            <dl className="space-y-2.5 text-xs text-[#58625D]">
              <div className="flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 text-[#303C2B] mt-0.5 shrink-0" aria-hidden="true" />
                <dd>{resolveDisplayAddress(siteSettings)}</dd>
              </div>
              <div className="flex items-start gap-2">
                <Phone className="w-3.5 h-3.5 text-[#303C2B] mt-0.5 shrink-0" aria-hidden="true" />
                <dd>
                  <a
                    href={toTelHref(resolveDisplayPhone(siteSettings))}
                    className="hover:text-[#172027] transition-colors"
                  >
                    {resolveDisplayPhone(siteSettings)}
                  </a>
                </dd>
              </div>
              <div className="flex items-start gap-2">
                <Mail className="w-3.5 h-3.5 text-[#303C2B] mt-0.5 shrink-0" aria-hidden="true" />
                <dd>
                  <a
                    href={`mailto:${resolveDisplayEmail(siteSettings)}`}
                    className="hover:text-[#172027] transition-colors"
                  >
                    {resolveDisplayEmail(siteSettings)}
                  </a>
                </dd>
              </div>
              {siteSettings.wechatId && (
                <div className="flex items-start gap-2">
                  <MessageCircle className="w-3.5 h-3.5 text-[#303C2B] mt-0.5 shrink-0" aria-hidden="true" />
                  <dd>
                    {t.ui.wechatLabel}: {siteSettings.wechatId}
                  </dd>
                </div>
              )}
            </dl>
            {socialLinks.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 pt-1">
                {socialLinks.map((social) => (
                  <a
                    key={social.label}
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-2 py-1 text-[11px] font-medium text-[#303C2B] bg-[#F5F6F3] border border-[#E6E8E2] hover:border-[#303C2B] rounded-[2px] transition-colors"
                  >
                    {social.label}
                  </a>
                ))}
              </div>
            )}
            <div className="pt-2 space-y-2">
              <a
                href={buildWhatsAppUrl(
                  ownerWhatsApp,
                  siteSettings.whatsappGreeting ||
                    'Hello Baglongfan, I would like to discuss a B2B bag sourcing inquiry.'
                )}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  GA_EVENTS.whatsAppClicked('footer');
                  trackMetaPixelEvent('Contact', { channel: 'whatsapp_footer' });
                }}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#303C2B] hover:text-[#172027] transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.headerWhatsApp}</span>
                <ArrowRight className="w-3 h-3" aria-hidden="true" />
              </a>
              <div className="flex flex-col gap-1.5 pt-1">
                <a
                  href={buildQuotePagePath('custom')}
                  onClick={linkClick(buildQuotePagePath('custom'))}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#172027] hover:text-[#303C2B] transition-colors"
                >
                  <span>{t.headerRequestQuote}</span>
                  <ArrowRight className="w-3 h-3" aria-hidden="true" />
                </a>
                <a
                  href="/api/catalog.pdf"
                  download="Baglongfan-Reference-Catalog.pdf"
                  onClick={() => {
                    GA_EVENTS.catalogDownloaded('footer');
                    trackMetaPixelEvent('ViewContent', { content_name: 'footer_pdf_catalog' });
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#58625D] hover:text-[#172027] transition-colors"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t.downloadCatalogBtn}</span>
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Legal & Multi-Language Switcher */}
        <div className="pt-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#727C77]">
            <p>
              © {new Date().getFullYear()} {t.footerCopyright}
            </p>
          </div>

          {availableLanguages.length > 1 && (
            <div className="flex flex-wrap items-center gap-1.5" aria-label="Footer language switcher">
              <Globe className="w-3.5 h-3.5 text-[#727C77] me-0.5" aria-hidden="true" />
              {availableLanguages.map((lang) => (
                <button
                  key={lang.code}
                  type="button"
                  title={lang.country ? `${lang.label} (${lang.country})` : lang.label}
                  onClick={() => onLanguageChange(lang.code)}
                  className={`min-h-[34px] px-2.5 py-1 text-xs rounded-[2px] transition-colors cursor-pointer ${
                    language === lang.code
                      ? 'font-semibold text-[#172027] bg-[#F5F6F3] border border-[#DDE0D8]'
                      : 'text-[#58625D] hover:text-[#172027]'
                  }`}
                >
                  {lang.shortLabel}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </footer>
  );
}
