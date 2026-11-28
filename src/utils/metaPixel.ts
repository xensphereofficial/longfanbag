import { isValidMetaPixelId } from './quoteLogic';

interface FbqFunction {
  (...args: unknown[]): void;
  callMethod?: (...args: unknown[]) => void;
  queue?: unknown[][];
  loaded?: boolean;
  version?: string;
  push?: (...args: unknown[]) => void;
}

declare global {
  interface Window {
    fbq?: FbqFunction;
    _fbq?: FbqFunction;
  }
}

let initializedPixelId: string | null = null;

export function initMetaPixel(rawPixelId?: string): boolean {
  if (typeof window === 'undefined') return false;
  const pixelId = (rawPixelId ?? import.meta.env.VITE_META_PIXEL_ID ?? '').trim();
  if (!isValidMetaPixelId(pixelId)) {
    return false;
  }
  if (initializedPixelId === pixelId) {
    return true;
  }

  if (!window.fbq) {
    const fbqFn: FbqFunction = (...args: unknown[]) => {
      if (fbqFn.callMethod) {
        fbqFn.callMethod(...args);
      } else {
        fbqFn.queue?.push(args);
      }
    };
    fbqFn.push = (...args: unknown[]) => fbqFn(...args);
    fbqFn.loaded = true;
    fbqFn.version = '2.0';
    fbqFn.queue = [];
    window.fbq = fbqFn;
    if (!window._fbq) {
      window._fbq = fbqFn;
    }

    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://connect.facebook.net/en_US/fbevents.js';
    const firstScript = document.getElementsByTagName('script')[0];
    if (firstScript?.parentNode) {
      firstScript.parentNode.insertBefore(script, firstScript);
    } else {
      document.head.appendChild(script);
    }
  }

  window.fbq('init', pixelId);
  window.fbq('track', 'PageView');
  initializedPixelId = pixelId;
  return true;
}

export function trackMetaPixelEvent(
  eventName: 'PageView' | 'ViewContent' | 'Lead' | 'Contact' | 'CustomizeProduct',
  params?: Record<string, string | number>
): void {
  if (typeof window === 'undefined' || !window.fbq) return;
  try {
    if (params) {
      window.fbq('track', eventName, params);
    } else {
      window.fbq('track', eventName);
    }
  } catch {
    // Ignore ad-blocker or sandbox script restrictions
  }
}
