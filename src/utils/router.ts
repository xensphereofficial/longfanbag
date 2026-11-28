import type { QuoteType } from '../types/baglongfan';

export type AdminSectionRoute =
  | 'dashboard'
  | 'products'
  | 'quotes'
  | 'inquiries'
  | 'settings'
  | 'outbox';

export type AppRoute =
  | { page: 'home' }
  | { page: 'products' }
  | { page: 'product-detail'; modelCode: string }
  | { page: 'why-us' }
  | { page: 'process' }
  | { page: 'resources' }
  | { page: 'resource-detail'; slug: string }
  | { page: 'faq' }
  | { page: 'contact' }
  | { page: 'quote'; mode: QuoteType; modelCode?: string; color?: string; market?: string }
  | { page: 'admin'; section: AdminSectionRoute }
  | { page: 'not-found' };

export function parseRoute(pathname: string, search = '', hash = ''): AppRoute {
  if (hash === '#admin') {
    return { page: 'admin', section: 'dashboard' };
  }

  const cleanPath = pathname.replace(/\/+$/, '') || '/';
  const params = new URLSearchParams(search);

  if (cleanPath === '/' || cleanPath === '/index.html') {
    return { page: 'home' };
  }
  if (cleanPath === '/products') {
    return { page: 'products' };
  }
  if (cleanPath.startsWith('/products/')) {
    const modelCode = decodeURIComponent(cleanPath.slice('/products/'.length));
    if (modelCode) {
      return { page: 'product-detail', modelCode };
    }
    return { page: 'products' };
  }
  if (cleanPath === '/why-us') {
    return { page: 'why-us' };
  }
  if (cleanPath === '/process') {
    return { page: 'process' };
  }
  if (cleanPath === '/resources') {
    return { page: 'resources' };
  }
  if (cleanPath.startsWith('/resources/')) {
    const slug = decodeURIComponent(cleanPath.slice('/resources/'.length));
    if (slug) {
      return { page: 'resource-detail', slug };
    }
    return { page: 'resources' };
  }
  if (cleanPath === '/faq') {
    return { page: 'faq' };
  }
  if (cleanPath === '/contact') {
    return { page: 'contact' };
  }
  if (cleanPath === '/quote') {
    const rawMode = params.get('mode');
    const mode: QuoteType =
      rawMode === 'reference' || rawMode === 'upload' || rawMode === 'custom'
        ? rawMode
        : 'custom';
    const modelCode = params.get('model') || undefined;
    const color = params.get('color') || undefined;
    const market = params.get('market') || undefined;
    return { page: 'quote', mode, modelCode, color, market };
  }
  if (cleanPath === '/admin' || cleanPath === '/admin/dashboard') {
    return { page: 'admin', section: 'dashboard' };
  }
  if (cleanPath === '/admin/products') {
    return { page: 'admin', section: 'products' };
  }
  if (cleanPath === '/admin/quotes') {
    return { page: 'admin', section: 'quotes' };
  }
  if (cleanPath === '/admin/inquiries') {
    return { page: 'admin', section: 'inquiries' };
  }
  if (cleanPath === '/admin/settings') {
    return { page: 'admin', section: 'settings' };
  }
  if (cleanPath === '/admin/outbox') {
    return { page: 'admin', section: 'outbox' };
  }

  return { page: 'not-found' };
}

export function buildQuotePagePath(
  mode: QuoteType = 'custom',
  modelCode?: string,
  color?: string,
  market?: string
): string {
  const params = new URLSearchParams();
  params.set('mode', mode);
  if (modelCode) params.set('model', modelCode);
  if (color) params.set('color', color);
  if (market) params.set('market', market);
  return `/quote?${params.toString()}`;
}
