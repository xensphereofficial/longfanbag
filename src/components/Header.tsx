import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, ChevronDown, Globe, Mail, Menu, Phone, X } from 'lucide-react';
import { SUPPORTED_LANGUAGES, type TranslationDict } from '../i18n/translations';
import type { LanguageCode, SiteContactSettings } from '../types/baglongfan';
import { buildQuotePagePath, type AppRoute } from '../utils/router';
import { GA_EVENTS } from '../utils/googleAnalytics';
import { trackMetaPixelEvent } from '../utils/metaPixel';
import { buildWhatsAppUrl } from '../utils/quoteLogic';
import { resolveDisplayEmail, resolveDisplayPhone, toTelHref } from '../utils/siteSettings';
import { WhatsAppOfficialIcon } from './FloatingWhatsAppButton';

interface HeaderProps {
  t: TranslationDict;
  language: LanguageCode;
  enabledLanguages?: LanguageCode[];
  currentRoute: AppRoute;
  onLanguageChange: (lang: LanguageCode) => void;
  onNavigate: (path: string) => void;
  ownerWhatsApp: string;
  siteSettings: SiteContactSettings;
}

export function Header({
  t,
  language,
  enabledLanguages,
  currentRoute,
  onLanguageChange,
  onNavigate,
  ownerWhatsApp,
  siteSettings,
}: HeaderProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState<'desktop' | 'mobile' | null>(null);
  const desktopLangRef = useRef<HTMLDivElement | null>(null);
  const mobileLangRef = useRef<HTMLDivElement | null>(null);

  const navLinks: Array<{ label: string; path: string; active: boolean }> = [
    {
      label: t.navProducts,
      path: '/products',
      active: currentRoute.page === 'products' || currentRoute.page === 'product-detail',
    },
    { label: t.navWhyUs, path: '/why-us', active: currentRoute.page === 'why-us' },
    { label: t.navProcess, path: '/process', active: currentRoute.page === 'process' },
    {
      label: t.ui.navResources,
      path: '/resources',
      active: currentRoute.page === 'resources' || currentRoute.page === 'resource-detail',
    },
    { label: t.navFaq, path: '/faq', active: currentRoute.page === 'faq' },
    { label: t.navContact, path: '/contact', active: currentRoute.page === 'contact' },
  ];

  // Close language dropdown on outside click or Escape key
  useEffect(() => {
    if (!langMenuOpen) return;
    const handlePointerDown = (e: MouseEvent) => {
      const target = e.target as Node;
      const inDesktop = desktopLangRef.current?.contains(target);
      const inMobile = mobileLangRef.current?.contains(target);
      if (!inDesktop && !inMobile) {
        setLangMenuOpen(null);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLangMenuOpen(null);
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [langMenuOpen]);

  // Lock body scroll & support Escape key when mobile side drawer is open
  useEffect(() => {
    if (!drawerOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [drawerOpen]);

  const handleLinkClick = (path: string) => (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    setDrawerOpen(false);
    setLangMenuOpen(null);
    onNavigate(path);
  };

  const handleSelectLanguage = (code: LanguageCode) => {
    onLanguageChange(code);
    setLangMenuOpen(null);
  };

  const availableLanguages =
    enabledLanguages && enabledLanguages.length > 0
      ? SUPPORTED_LANGUAGES.filter((l) => enabledLanguages.includes(l.code))
      : SUPPORTED_LANGUAGES;
  const currentLang =
    availableLanguages.find((l) => l.code === language) ??
    SUPPORTED_LANGUAGES.find((l) => l.code === language) ??
    SUPPORTED_LANGUAGES[0];

  const whatsAppHref = buildWhatsAppUrl(
    ownerWhatsApp,
    siteSettings.whatsappGreeting ||
      'Hello Longfan Bags, I would like to inquire about wholesale bag sourcing.'
  );

  const renderLanguageMenu = () => (
    <div
      role="listbox"
      aria-label="Choose website language"
      className="absolute end-0 mt-2 w-60 max-h-[70vh] overflow-y-auto bg-white border border-[#DDE0D8] rounded-[4px] shadow-[0_12px_32px_rgba(23,32,39,0.14)] py-1.5 z-50"
    >
      {availableLanguages.map((lang) => {
        const isSelected = language === lang.code;
        return (
          <button
            key={lang.code}
            type="button"
            role="option"
            aria-selected={isSelected}
            onClick={() => handleSelectLanguage(lang.code)}
            className={`w-full text-start px-3.5 py-2 text-xs flex items-center justify-between gap-2 transition-colors cursor-pointer ${
              isSelected
                ? 'bg-[#F5F6F3] font-semibold text-[#303C2B]'
                : 'text-[#39423E] hover:bg-[#F9FAF8]'
            }`}
          >
            <span className="flex items-center gap-2 min-w-0">
              <span className="font-mono text-[10px] text-[#727C77] w-6 shrink-0">
                {lang.shortLabel}
              </span>
              <span className="truncate">{lang.label}</span>
            </span>
            <span className="flex items-center gap-1.5 shrink-0">
              {lang.country && (
                <span className="text-[10px] font-normal text-[#7B847F]">{lang.country}</span>
              )}
              {isSelected && (
                <Check className="w-3.5 h-3.5 text-[#303C2B] shrink-0" aria-hidden="true" />
              )}
            </span>
          </button>
        );
      })}
    </div>
  );

  return (
    <>
      <div className="sticky top-0 z-40 bg-white">
        {/* Desktop Top Utility Strip */}
        <div className="hidden lg:block bg-[#F5F6F3] border-b border-[#E6E8E2]">
          <div className="max-w-7xl mx-auto px-6 lg:px-8 h-9 flex items-center justify-between text-[11px] text-[#58625D]">
            <p className="font-medium tracking-[0.06em] uppercase">
              {siteSettings.announcementBar || t.ui.topBarTagline}
            </p>
            <div className="flex items-center gap-5">
              <a
                href={`mailto:${resolveDisplayEmail(siteSettings)}`}
                className="inline-flex items-center gap-1.5 hover:text-[#172027] transition-colors"
              >
                <Mail className="w-3.5 h-3.5 text-[#303C2B]" aria-hidden="true" />
                <span>{resolveDisplayEmail(siteSettings)}</span>
              </a>
              <a
                href={toTelHref(resolveDisplayPhone(siteSettings))}
                className="inline-flex items-center gap-1.5 hover:text-[#172027] transition-colors"
              >
                <Phone className="w-3.5 h-3.5 text-[#303C2B]" aria-hidden="true" />
                <span>{resolveDisplayPhone(siteSettings)}</span>
              </a>
            </div>
          </div>
        </div>

        {/* Main Sticky Header Bar */}
        <header className="border-b border-[#E6E8E2] bg-white/95 backdrop-blur-sm">
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[68px] sm:h-[72px] flex items-center justify-between gap-4">
            {/* Left Group: Mobile Drawer Button (Left) + Brand Logo (Centered on Mobile & Tablet) */}
            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                aria-label="Open navigation drawer"
                aria-expanded={drawerOpen}
                aria-controls="mobile-side-drawer"
                onClick={() => {
                  setLangMenuOpen(null);
                  setDrawerOpen(true);
                }}
                className="lg:hidden min-w-[40px] min-h-[40px] inline-flex items-center justify-center text-[#172027] border border-[#CFD4C9] rounded-[2px] bg-white cursor-pointer"
              >
                <Menu className="w-5 h-5" aria-hidden="true" />
              </button>

              <a
                href="/"
                onClick={handleLinkClick('/')}
                aria-label="Longfan Bags — Home"
                className="inline-flex items-center justify-center shrink-0 focus:outline-none max-lg:absolute max-lg:left-1/2 max-lg:-translate-x-1/2"
              >
                <img
                  src="/assets/aistudio/image_ad8345d7.png"
                  alt="Longfan Bags"
                  className="h-12 sm:h-14 w-auto max-w-[148px] sm:max-w-none object-contain mix-blend-multiply"
                />
              </a>
            </div>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center gap-7" aria-label="Primary navigation">
              {navLinks.map((link) => (
                <a
                  key={link.path}
                  href={link.path}
                  onClick={handleLinkClick(link.path)}
                  aria-current={link.active ? 'page' : undefined}
                  className={`text-sm font-medium transition-colors py-1 border-b-2 ${
                    link.active
                      ? 'text-[#172027] border-[#303C2B]'
                      : 'text-[#4A534E] border-transparent hover:text-[#172027]'
                  }`}
                >
                  {link.label}
                </a>
              ))}
            </nav>

            {/* Desktop Actions */}
            <div className="hidden lg:flex items-center gap-2.5 shrink-0">
              {/* Desktop Language Dropdown */}
              {availableLanguages.length > 1 && (
                <div className="relative" ref={desktopLangRef}>
                  <button
                    type="button"
                    aria-label="Select language"
                    aria-haspopup="listbox"
                    aria-expanded={langMenuOpen === 'desktop'}
                    onClick={() => setLangMenuOpen((v) => (v === 'desktop' ? null : 'desktop'))}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#172027] border border-[#CFD4C9] hover:border-[#172027] rounded-[2px] cursor-pointer transition-colors"
                  >
                    <Globe className="w-3.5 h-3.5 text-[#303C2B]" aria-hidden="true" />
                    <span>{currentLang.label}</span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 text-[#58625D] transition-transform ${
                        langMenuOpen === 'desktop' ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {langMenuOpen === 'desktop' && renderLanguageMenu()}
                </div>
              )}

              <a
                href={whatsAppHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  GA_EVENTS.whatsAppClicked('header_desktop');
                  trackMetaPixelEvent('Contact', { channel: 'whatsapp_header_desktop' });
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#172027] border border-[#CFD4C9] hover:border-[#25D366] rounded-[2px] transition-colors whitespace-nowrap"
              >
                <WhatsAppOfficialIcon className="w-4 h-4 text-[#25D366]" />
                <span>{t.headerWhatsApp}</span>
              </a>

              <a
                href={buildQuotePagePath('custom')}
                onClick={handleLinkClick(buildQuotePagePath('custom'))}
                aria-current={currentRoute.page === 'quote' ? 'page' : undefined}
                className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white rounded-[2px] transition-colors whitespace-nowrap ${
                  currentRoute.page === 'quote'
                    ? 'bg-[#1F291B] ring-2 ring-offset-2 ring-[#303C2B]'
                    : 'bg-[#303C2B] hover:bg-[#232D20]'
                }`}
              >
                <span>{t.headerRequestQuote}</span>
                <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" aria-hidden="true" />
              </a>
            </div>

            {/* Mobile Right Control: Top Language Dropdown */}
            {availableLanguages.length > 1 && (
              <div className="flex lg:hidden items-center gap-2">
                <div className="relative" ref={mobileLangRef}>
                  <button
                    type="button"
                    aria-label="Select language"
                    aria-haspopup="listbox"
                    aria-expanded={langMenuOpen === 'mobile'}
                    onClick={() => setLangMenuOpen((v) => (v === 'mobile' ? null : 'mobile'))}
                    className="min-h-[40px] px-2.5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#172027] border border-[#CFD4C9] rounded-[2px] bg-white cursor-pointer"
                  >
                    <Globe className="w-3.5 h-3.5 text-[#303C2B]" aria-hidden="true" />
                    <span>{currentLang.shortLabel}</span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 text-[#58625D] transition-transform ${
                        langMenuOpen === 'mobile' ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {langMenuOpen === 'mobile' && renderLanguageMenu()}
                </div>
              </div>
            )}
          </div>
        </header>
      </div>

      {/* Mobile LEFT Side Slide-Over Drawer (Opens from Left Edge, sits above MobileBottomNav) */}
      {drawerOpen && (
        <div
          id="mobile-side-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Site navigation"
          className="lg:hidden fixed inset-0 z-[60] flex justify-start"
        >
          {/* Dimmed Backdrop */}
          <div
            aria-hidden="true"
            onClick={() => setDrawerOpen(false)}
            className="fixed inset-0 bg-[#172027]/45 backdrop-blur-[2px] transition-opacity"
          />

          {/* Slide-Over Left Panel */}
          <div className="relative z-10 w-[82vw] max-w-[320px] h-full bg-white shadow-2xl border-e border-[#E6E8E2] flex flex-col">
            {/* Drawer Header */}
            <div className="px-5 h-[68px] border-b border-[#E6E8E2] flex items-center justify-between shrink-0">
              <a
                href="/"
                onClick={handleLinkClick('/')}
                aria-label="Longfan Bags — Home"
                className="inline-flex items-center"
              >
                <img
                  src="/assets/aistudio/image_ad8345d7.png"
                  alt="Longfan Bags"
                  className="h-11 w-auto object-contain mix-blend-multiply"
                />
              </a>
              <button
                type="button"
                aria-label="Close navigation drawer"
                onClick={() => setDrawerOpen(false)}
                className="w-10 h-10 inline-flex items-center justify-center text-[#172027] border border-[#CFD4C9] rounded-[2px] cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            {/* Drawer Links */}
            <nav
              className="flex-1 overflow-y-auto px-4 py-4 space-y-1"
              aria-label="Mobile drawer navigation"
            >
              <a
                href="/"
                onClick={handleLinkClick('/')}
                aria-current={currentRoute.page === 'home' ? 'page' : undefined}
                className={`flex items-center justify-between px-3.5 py-3 text-sm font-semibold rounded-[2px] transition-colors ${
                  currentRoute.page === 'home'
                    ? 'bg-[#F5F6F3] text-[#303C2B] border-s-2 border-[#303C2B]'
                    : 'text-[#172027] hover:bg-[#F9FAF8]'
                }`}
              >
                <span>{t.ui.navHome}</span>
                <ArrowRight className="w-4 h-4 text-[#8C958E] rtl:rotate-180" aria-hidden="true" />
              </a>

              {navLinks.map((link) => (
                <a
                  key={link.path}
                  href={link.path}
                  onClick={handleLinkClick(link.path)}
                  aria-current={link.active ? 'page' : undefined}
                  className={`flex items-center justify-between px-3.5 py-3 text-sm font-semibold rounded-[2px] transition-colors ${
                    link.active
                      ? 'bg-[#F5F6F3] text-[#303C2B] border-s-2 border-[#303C2B]'
                      : 'text-[#172027] hover:bg-[#F9FAF8]'
                  }`}
                >
                  <span>{link.label}</span>
                  <ArrowRight className="w-4 h-4 text-[#8C958E] rtl:rotate-180" aria-hidden="true" />
                </a>
              ))}
            </nav>

            {/* Drawer Footer CTAs */}
            <div className="p-4 border-t border-[#E6E8E2] bg-[#F9FAF8] space-y-2.5 shrink-0">
              <a
                href={buildQuotePagePath('custom')}
                onClick={handleLinkClick(buildQuotePagePath('custom'))}
                className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#303C2B] hover:bg-[#232D20] rounded-[2px] transition-colors"
              >
                <span>{t.headerRequestQuote}</span>
                <ArrowRight className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
              </a>

              <a
                href={whatsAppHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  GA_EVENTS.whatsAppClicked('header_mobile_drawer');
                  trackMetaPixelEvent('Contact', { channel: 'whatsapp_header_mobile' });
                }}
                className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#25D366] hover:bg-[#1EBE5D] rounded-[2px] transition-colors"
              >
                <WhatsAppOfficialIcon className="w-5 h-5" />
                <span>{t.ui.chatOnWhatsApp}</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
