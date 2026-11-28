import type { LanguageCode, ReferenceProduct, SiteContactSettings } from '../types/baglongfan.js';

export const DEFAULT_WHATSAPP_FALLBACK = '+8619576715473';
export const ALL_LANGUAGE_CODES: LanguageCode[] = [
  'en',
  'zh',
  'hi',
  'ur',
  'fa',
  'ar',
  'es',
  'de',
  'fr',
  'id',
  'th',
  'ms',
  'ru',
];

export const DEFAULT_SITE_SETTINGS: SiteContactSettings = {
  companyName: 'Baglongfan',
  officeAddress: 'Shiling Leather City, Huadu District, Guangzhou, China',
  phone: '+86 195 7671 5473',
  email: 'xinyonghu202407@gmail.com',
  whatsappNumber: DEFAULT_WHATSAPP_FALLBACK,
  wechatId: '',
  businessHours: 'Mon – Sat · 09:00 – 18:30 (GMT+8)',
  whatsappGreeting: '',
  announcementBar: '',
  instagramUrl: '',
  linkedinUrl: '',
  facebookUrl: '',
  youtubeUrl: '',
  defaultLanguage: 'en',
  enabledLanguages: [...ALL_LANGUAGE_CODES],
};

export function resolveDisplayAddress(settings?: SiteContactSettings): string {
  return (settings?.officeAddress || '').trim() || DEFAULT_SITE_SETTINGS.officeAddress;
}

export function resolveDisplayPhone(settings?: SiteContactSettings): string {
  return (
    (settings?.phone || '').trim() ||
    (settings?.whatsappNumber || '').trim() ||
    DEFAULT_SITE_SETTINGS.phone
  );
}

export function resolveDisplayEmail(settings?: SiteContactSettings): string {
  return (settings?.email || '').trim() || DEFAULT_SITE_SETTINGS.email;
}

export function toTelHref(phone: string): string {
  const cleaned = phone.replace(/[^\d+]/g, '');
  return cleaned ? `tel:${cleaned}` : '#';
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function isValidOptionalUrl(value: string): boolean {
  if (!value) return true;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function normalizeLanguageCode(raw: unknown): LanguageCode {
  const val = String(raw || 'en').trim().toLowerCase();
  if (ALL_LANGUAGE_CODES.includes(val as LanguageCode)) {
    return val as LanguageCode;
  }
  return 'en';
}

export function resolveEnabledLanguages(settings?: SiteContactSettings): LanguageCode[] {
  const raw = Array.isArray(settings?.enabledLanguages) ? settings.enabledLanguages : ALL_LANGUAGE_CODES;
  const filtered = raw.filter((c): c is LanguageCode => ALL_LANGUAGE_CODES.includes(c));
  const unique = Array.from(new Set(filtered));
  const def = normalizeLanguageCode(settings?.defaultLanguage);
  if (unique.length === 0) return [...ALL_LANGUAGE_CODES];
  if (!unique.includes(def)) {
    unique.unshift(def);
  }
  return unique;
}

export function resolveWhatsAppNumber(
  settings: SiteContactSettings,
  envFallback = ''
): string {
  const fromSettings = (settings.whatsappNumber || '').trim();
  if (fromSettings) return fromSettings;
  const fromEnv = envFallback.trim();
  if (fromEnv) return fromEnv;
  return DEFAULT_WHATSAPP_FALLBACK;
}

export function sanitizeSiteSettings(input: Partial<SiteContactSettings>): {
  valid: boolean;
  errors: Record<string, string>;
  settings: SiteContactSettings;
} {
  const errors: Record<string, string> = {};
  const companyName = String(input.companyName ?? '').trim().slice(0, 80) || 'Baglongfan';
  const officeAddress = String(input.officeAddress ?? '').trim().slice(0, 260);
  const phone = String(input.phone ?? '').trim().slice(0, 60);
  const email = String(input.email ?? '').trim().slice(0, 120);
  const whatsappNumber = String(input.whatsappNumber ?? '').trim().slice(0, 40);
  const wechatId = String(input.wechatId ?? '').trim().slice(0, 60);
  const businessHours =
    String(input.businessHours ?? '').trim().slice(0, 120) ||
    DEFAULT_SITE_SETTINGS.businessHours;
  const whatsappGreeting = String(input.whatsappGreeting ?? '').trim().slice(0, 240);
  const announcementBar = String(input.announcementBar ?? '').trim().slice(0, 180);
  const instagramUrl = String(input.instagramUrl ?? '').trim().slice(0, 220);
  const linkedinUrl = String(input.linkedinUrl ?? '').trim().slice(0, 220);
  const facebookUrl = String(input.facebookUrl ?? '').trim().slice(0, 220);
  const youtubeUrl = String(input.youtubeUrl ?? '').trim().slice(0, 220);

  const defaultLanguage = normalizeLanguageCode(input.defaultLanguage);
  const rawEnabled = Array.isArray(input.enabledLanguages)
    ? input.enabledLanguages.filter((c): c is LanguageCode =>
        ALL_LANGUAGE_CODES.includes(String(c).trim().toLowerCase() as LanguageCode)
      )
    : [...ALL_LANGUAGE_CODES];
  const enabledLanguages = Array.from(new Set([defaultLanguage, ...rawEnabled]));

  if (email && !EMAIL_REGEX.test(email)) {
    errors.email = 'Please enter a valid business email address or leave blank.';
  }

  if (whatsappNumber) {
    const digits = whatsappNumber.replace(/[^\d]/g, '');
    if (digits.length < 7 || digits.length > 18) {
      errors.whatsappNumber = 'WhatsApp number should contain 7–18 digits (with country code).';
    }
  }

  if (!isValidOptionalUrl(instagramUrl)) {
    errors.instagramUrl = 'Enter a valid https:// URL or leave blank.';
  }
  if (!isValidOptionalUrl(linkedinUrl)) {
    errors.linkedinUrl = 'Enter a valid https:// URL or leave blank.';
  }
  if (!isValidOptionalUrl(facebookUrl)) {
    errors.facebookUrl = 'Enter a valid https:// URL or leave blank.';
  }
  if (!isValidOptionalUrl(youtubeUrl)) {
    errors.youtubeUrl = 'Enter a valid https:// URL or leave blank.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    settings: {
      companyName,
      officeAddress,
      phone,
      email,
      whatsappNumber,
      wechatId,
      businessHours,
      whatsappGreeting,
      announcementBar,
      instagramUrl,
      linkedinUrl,
      facebookUrl,
      youtubeUrl,
      defaultLanguage,
      enabledLanguages,
      updatedAt: new Date().toISOString(),
    },
  };
}

export type CatalogSortOption = 'default' | 'price_asc' | 'price_desc';

export function filterAndSortReferenceProducts(
  products: ReferenceProduct[],
  options: {
    groupFilter?: 'all' | 'backpacks' | 'totes';
    searchQuery?: string;
    sortBy?: CatalogSortOption;
    getGroup?: (modelCode: string) => 'backpacks' | 'totes';
    getTranslatedName?: (product: ReferenceProduct) => string;
  }
): ReferenceProduct[] {
  const groupFilter = options.groupFilter ?? 'all';
  const query = (options.searchQuery || '').trim().toLowerCase();
  const sortBy = options.sortBy ?? 'default';

  const filtered = products.filter((p) => {
    if (groupFilter !== 'all' && options.getGroup) {
      if (options.getGroup(p.modelCode) !== groupFilter) return false;
    }
    if (!query) return true;
    const displayName = (options.getTranslatedName?.(p) ?? p.defaultName).toLowerCase();
    return (
      p.modelCode.toLowerCase().includes(query) ||
      displayName.includes(query) ||
      p.defaultName.toLowerCase().includes(query) ||
      (p.description || '').toLowerCase().includes(query) ||
      p.colors.some((c) => c.name.toLowerCase().includes(query))
    );
  });

  if (sortBy === 'price_asc') {
    return [...filtered].sort((a, b) => a.startingPriceUsd - b.startingPriceUsd);
  }
  if (sortBy === 'price_desc') {
    return [...filtered].sort((a, b) => b.startingPriceUsd - a.startingPriceUsd);
  }
  return filtered;
}
