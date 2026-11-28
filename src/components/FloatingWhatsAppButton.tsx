import { GA_EVENTS } from '../utils/googleAnalytics';
import { trackMetaPixelEvent } from '../utils/metaPixel';
import { buildWhatsAppUrl } from '../utils/quoteLogic';

export function WhatsAppOfficialIcon({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M16.002 2.667C8.64 2.667 2.667 8.64 2.667 16c0 2.348.613 4.642 1.778 6.662L2.667 29.333l6.842-1.745A13.28 13.28 0 0 0 16.002 29.333c7.36 0 13.331-5.973 13.331-13.333S23.362 2.667 16.002 2.667zm0 24.42c-2.093 0-4.142-.562-5.925-1.627l-.425-.252-4.06 1.036 1.084-3.956-.277-.442a11.028 11.028 0 0 1-1.69-5.846c0-6.113 4.974-11.087 11.093-11.087 2.961 0 5.744 1.154 7.837 3.249a11.015 11.015 0 0 1 3.251 7.838c0 6.114-4.976 11.087-11.088 11.087zm6.08-8.305c-.333-.167-1.972-.973-2.278-1.084-.305-.111-.528-.167-.75.167-.222.333-.861 1.084-1.055 1.306-.195.222-.389.25-.722.083-.333-.167-1.407-.519-2.68-1.654-.991-.884-1.66-1.976-1.855-2.309-.194-.333-.021-.513.146-.68.15-.149.333-.389.5-.583.167-.195.222-.334.333-.556.111-.222.056-.417-.028-.583-.083-.167-.75-1.806-1.028-2.473-.271-.65-.546-.562-.75-.572-.194-.01-.417-.012-.639-.012s-.583.083-.889.417c-.306.333-1.167 1.139-1.167 2.779s1.195 3.224 1.361 3.446c.167.222 2.35 3.588 5.694 5.032.796.344 1.417.549 1.901.703.799.254 1.526.218 2.101.132.641-.096 1.972-.806 2.25-1.584.278-.778.278-1.445.194-1.584-.083-.139-.305-.222-.638-.389z" />
    </svg>
  );
}

interface FloatingWhatsAppButtonProps {
  ownerWhatsApp: string;
  label?: string;
  ariaLabel?: string;
  defaultMessage?: string;
}

export function FloatingWhatsAppButton({
  ownerWhatsApp,
  label = 'WhatsApp',
  ariaLabel = 'Chat on WhatsApp',
  defaultMessage = 'Hello Longfan Bags, I would like to inquire about wholesale bag sourcing.',
}: FloatingWhatsAppButtonProps) {
  const href = buildWhatsAppUrl(ownerWhatsApp, defaultMessage);

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={ariaLabel}
      title={ariaLabel}
      onClick={() => {
        GA_EVENTS.whatsAppClicked('floating_button');
        trackMetaPixelEvent('Contact', { channel: 'whatsapp_floating_button' });
      }}
      className="fixed bottom-[82px] end-4 lg:bottom-6 lg:end-6 z-40 group inline-flex items-center gap-2.5 rounded-full bg-[#25D366] hover:bg-[#1EBE5D] active:scale-95 text-white p-3.5 lg:px-4 lg:py-3 shadow-[0_8px_24px_rgba(37,211,102,0.38)] hover:shadow-[0_12px_28px_rgba(37,211,102,0.48)] transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#25D366]"
    >
      <WhatsAppOfficialIcon className="w-7 h-7 lg:w-6 lg:h-6 shrink-0" />
      <span className="hidden lg:inline text-sm font-semibold tracking-[0.01em] pe-1">
        {label}
      </span>
    </a>
  );
}
