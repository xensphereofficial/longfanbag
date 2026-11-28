import { X } from 'lucide-react';
import type { TranslationDict } from '../i18n/translations';
import type { LanguageCode, QuoteType, ReferenceProduct } from '../types/baglongfan';
import { QuoteRequestForm } from './QuoteRequestForm';

interface QuoteModalProps {
  isOpen: boolean;
  initialMode: QuoteType;
  initialProduct: ReferenceProduct | null;
  initialColor: string;
  products?: ReferenceProduct[];
  language: LanguageCode;
  t: TranslationDict;
  ownerWhatsApp: string;
  onClose: () => void;
}

export function QuoteModal({
  isOpen,
  initialMode,
  initialProduct,
  initialColor,
  products,
  language,
  t,
  ownerWhatsApp,
  onClose,
}: QuoteModalProps) {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="quote-modal-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#172027]/55 backdrop-blur-[2px] p-0 sm:p-4 overflow-y-auto"
    >
      <div className="relative w-full max-w-2xl bg-white rounded-t-2xl sm:rounded-[2px] border-t sm:border border-[#E6E8E2] shadow-2xl sm:my-auto max-h-[90dvh] sm:max-h-[92vh] flex flex-col overflow-hidden">
        {/* Mobile Sheet Drag Handle */}
        <div className="sm:hidden pt-2.5 pb-1 flex justify-center shrink-0" aria-hidden="true">
          <span className="w-10 h-1 rounded-full bg-[#D2D6CE]" />
        </div>

        <div className="px-5 sm:px-6 py-3.5 sm:py-5 border-b border-[#E6E8E2] flex items-start justify-between gap-4 shrink-0">
          <div>
            <h2 id="quote-modal-title" className="text-lg sm:text-xl font-bold text-[#172027]">
              {t.quoteModalTitle}
            </h2>
            <p className="text-xs sm:text-sm text-[#58625D] mt-0.5 sm:mt-1">{t.quoteModalSubtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeBtn}
            className="min-w-[44px] min-h-[44px] -me-2 -mt-1 inline-flex items-center justify-center text-[#58625D] hover:text-[#172027] hover:bg-[#F5F6F3] rounded-[2px] transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 sm:p-6 overflow-y-auto flex-1 pb-safe">
          <QuoteRequestForm
            initialMode={initialMode}
            initialProduct={initialProduct}
            initialColor={initialColor}
            products={products}
            language={language}
            t={t}
            ownerWhatsApp={ownerWhatsApp}
            onCancel={onClose}
          />
        </div>
      </div>
    </div>
  );
}
