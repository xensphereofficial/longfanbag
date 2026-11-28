import { FileText, Home, Mail, ShoppingBag } from 'lucide-react';
import type { TranslationDict } from '../i18n/translations';
import { buildQuotePagePath, type AppRoute } from '../utils/router';

interface MobileBottomNavProps {
  t: TranslationDict;
  currentRoute: AppRoute;
  onNavigate: (path: string) => void;
}

export function MobileBottomNav({ t, currentRoute, onNavigate }: MobileBottomNavProps) {
  const navClick = (path: string) => (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    onNavigate(path);
  };

  const isHome = currentRoute.page === 'home';
  const isProducts = currentRoute.page === 'products' || currentRoute.page === 'product-detail';
  const isQuote = currentRoute.page === 'quote';
  const isContact = currentRoute.page === 'contact';

  return (
    <nav
      aria-label="Mobile quick actions"
      className="lg:hidden fixed bottom-0 inset-x-0 z-50 bg-white/98 backdrop-blur-md border-t border-[#DDE0D8] shadow-[0_-4px_16px_rgba(23,32,39,0.06)] px-2 pb-safe"
    >
      <div className="grid grid-cols-4 gap-1 max-w-md mx-auto">
        <a
          href="/"
          onClick={navClick('/')}
          aria-current={isHome ? 'page' : undefined}
          className={`relative flex flex-col items-center justify-center py-2 text-[11px] transition-colors ${
            isHome ? 'text-[#303C2B] font-bold' : 'text-[#58625D] font-medium'
          }`}
        >
          {isHome && (
            <span
              aria-hidden="true"
              className="absolute top-0 inset-x-3 h-[2.5px] bg-[#303C2B] rounded-b-full"
            />
          )}
          <span
            className={`w-9 h-7 rounded-[4px] inline-flex items-center justify-center mb-0.5 transition-colors ${
              isHome ? 'bg-[#303C2B] text-white' : 'bg-transparent text-[#58625D]'
            }`}
          >
            <Home className="w-[18px] h-[18px]" aria-hidden="true" />
          </span>
          <span>{t.ui.navHome}</span>
        </a>

        <a
          href="/products"
          onClick={navClick('/products')}
          aria-current={isProducts ? 'page' : undefined}
          className={`relative flex flex-col items-center justify-center py-2 text-[11px] transition-colors ${
            isProducts ? 'text-[#303C2B] font-bold' : 'text-[#58625D] font-medium'
          }`}
        >
          {isProducts && (
            <span
              aria-hidden="true"
              className="absolute top-0 inset-x-3 h-[2.5px] bg-[#303C2B] rounded-b-full"
            />
          )}
          <span
            className={`w-9 h-7 rounded-[4px] inline-flex items-center justify-center mb-0.5 transition-colors ${
              isProducts ? 'bg-[#303C2B] text-white' : 'bg-transparent text-[#58625D]'
            }`}
          >
            <ShoppingBag className="w-[18px] h-[18px]" aria-hidden="true" />
          </span>
          <span>{t.navProducts}</span>
        </a>

        <a
          href={buildQuotePagePath('custom')}
          onClick={navClick(buildQuotePagePath('custom'))}
          aria-current={isQuote ? 'page' : undefined}
          className={`relative flex flex-col items-center justify-center py-2 text-[11px] transition-colors ${
            isQuote ? 'text-[#303C2B] font-bold' : 'text-[#58625D] font-medium'
          }`}
        >
          {isQuote && (
            <span
              aria-hidden="true"
              className="absolute top-0 inset-x-3 h-[2.5px] bg-[#303C2B] rounded-b-full"
            />
          )}
          <span
            className={`w-9 h-7 rounded-[4px] inline-flex items-center justify-center mb-0.5 transition-colors ${
              isQuote ? 'bg-[#303C2B] text-white' : 'bg-transparent text-[#58625D]'
            }`}
          >
            <FileText className="w-[18px] h-[18px]" aria-hidden="true" />
          </span>
          <span>{t.ui.mobileGetQuote}</span>
        </a>

        <a
          href="/contact"
          onClick={navClick('/contact')}
          aria-current={isContact ? 'page' : undefined}
          className={`relative flex flex-col items-center justify-center py-2 text-[11px] transition-colors ${
            isContact ? 'text-[#303C2B] font-bold' : 'text-[#58625D] font-medium'
          }`}
        >
          {isContact && (
            <span
              aria-hidden="true"
              className="absolute top-0 inset-x-3 h-[2.5px] bg-[#303C2B] rounded-b-full"
            />
          )}
          <span
            className={`w-9 h-7 rounded-[4px] inline-flex items-center justify-center mb-0.5 transition-colors ${
              isContact ? 'bg-[#303C2B] text-white' : 'bg-transparent text-[#58625D]'
            }`}
          >
            <Mail className="w-[18px] h-[18px]" aria-hidden="true" />
          </span>
          <span>{t.navContact}</span>
        </a>
      </div>
    </nav>
  );
}
