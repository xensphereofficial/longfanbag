import type {
  DisplayCurrency,
  ProductCategoryGroup,
  ProductColorSwatch,
  StockStatus,
} from '../types/baglongfan.js';

export const DEFAULT_CNY_EXCHANGE_RATE = 7.25;

export const VALID_STOCK_STATUSES: StockStatus[] = [
  'in_stock',
  'low_stock',
  'made_to_order',
  'out_of_stock',
];

export const VALID_CATEGORY_GROUPS: ProductCategoryGroup[] = [
  'backpacks',
  'totes',
  'travel',
  'custom',
];

export function normalizeStockStatus(input: string | undefined | null): StockStatus {
  const val = String(input || '').trim().toLowerCase();
  if (val === 'in_stock' || val === 'instock' || val === 'in stock') return 'in_stock';
  if (val === 'low_stock' || val === 'lowstock' || val === 'low stock') return 'low_stock';
  if (val === 'out_of_stock' || val === 'outofstock' || val === 'out of stock') {
    return 'out_of_stock';
  }
  return 'made_to_order';
}

export function normalizeCategoryGroup(input: string | undefined | null): ProductCategoryGroup {
  const val = String(input || '').trim().toLowerCase();
  if (val === 'totes' || val === 'travel' || val === 'custom') return val;
  return 'backpacks';
}

export function getStockStatusDisplay(status: StockStatus): {
  label: string;
  shortLabel: string;
  textClass: string;
} {
  switch (status) {
    case 'in_stock':
      return {
        label: 'In Stock (Sample & Fast Dispatch)',
        shortLabel: 'In Stock',
        textClass: 'text-emerald-700',
      };
    case 'low_stock':
      return {
        label: 'Low Stock (Confirm Availability)',
        shortLabel: 'Low Stock',
        textClass: 'text-amber-700',
      };
    case 'out_of_stock':
      return {
        label: 'Out of Stock (Custom Re-order Only)',
        shortLabel: 'Out of Stock',
        textClass: 'text-red-700',
      };
    case 'made_to_order':
    default:
      return {
        label: 'Made to Order (OEM / ODM)',
        shortLabel: 'Made to Order',
        textClass: 'text-neutral-700',
      };
  }
}

export function formatWholesalePriceRange(
  minUsd: number,
  maxUsd: number | undefined | null,
  currency: DisplayCurrency = 'USD',
  cnyRate: number = DEFAULT_CNY_EXCHANGE_RATE
): string {
  const safeMin = Number.isFinite(minUsd) && minUsd >= 0 ? minUsd : 0;
  const hasRange =
    typeof maxUsd === 'number' && Number.isFinite(maxUsd) && maxUsd > safeMin + 0.001;

  if (currency === 'CNY') {
    const minCny = safeMin * cnyRate;
    if (hasRange) {
      const maxCny = (maxUsd as number) * cnyRate;
      return `¥${minCny.toFixed(2)} – ¥${maxCny.toFixed(2)}`;
    }
    return `¥${minCny.toFixed(2)}`;
  }

  if (hasRange) {
    return `$${safeMin.toFixed(2)} – $${(maxUsd as number).toFixed(2)}`;
  }
  return `$${safeMin.toFixed(2)}`;
}

export function countColorAvailability(colors: ProductColorSwatch[]): {
  total: number;
  inStock: number;
  outOfStock: number;
} {
  const total = colors.length;
  const inStock = colors.filter((c) => c.inStock !== false).length;
  return { total, inStock, outOfStock: total - inStock };
}

export function isSafeImageUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/src/assets/') || trimmed.startsWith('/api/media/')) {
    return !trimmed.includes('..');
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function getProductGallery(product: {
  imageUrl?: string;
  galleryImages?: string[];
}): string[] {
  const seen = new Set<string>();
  const ordered: string[] = [];
  const pushUrl = (raw?: string) => {
    const clean = (raw || '').trim();
    if (!clean || seen.has(clean)) return;
    seen.add(clean);
    ordered.push(clean);
  };
  pushUrl(product.imageUrl);
  if (Array.isArray(product.galleryImages)) {
    for (const url of product.galleryImages) {
      pushUrl(url);
    }
  }
  return ordered;
}

export interface ProductInputValidation {
  valid: boolean;
  errors: Record<string, string>;
}

export function validateProductPayload(input: {
  modelCode?: string;
  defaultName?: string;
  dimensions?: string;
  startingPriceUsd?: number;
  priceMaxUsd?: number | null;
  imageUrl?: string;
  galleryImages?: string[];
  colors?: ProductColorSwatch[];
}): ProductInputValidation {
  const errors: Record<string, string> = {};

  const code = (input.modelCode || '').trim();
  if (!code || code.length > 32 || !/^[A-Za-z0-9_-]+$/.test(code)) {
    errors.modelCode = 'Model code must be 1–32 letters, numbers, hyphens, or underscores (e.g. BLF-07).';
  }

  const name = (input.defaultName || '').trim();
  if (name.length < 2 || name.length > 140) {
    errors.defaultName = 'Product title must be between 2 and 140 characters.';
  }

  const dims = (input.dimensions || '').trim();
  if (dims.length < 2 || dims.length > 100) {
    errors.dimensions = 'Dimensions are required (e.g. 44 × 30 × 15 cm).';
  }

  const minPrice = Number(input.startingPriceUsd);
  if (!Number.isFinite(minPrice) || minPrice <= 0 || minPrice > 10000) {
    errors.startingPriceUsd = 'Starting wholesale price must be a positive number.';
  }

  if (input.priceMaxUsd !== undefined && input.priceMaxUsd !== null && String(input.priceMaxUsd) !== '') {
    const maxPrice = Number(input.priceMaxUsd);
    if (!Number.isFinite(maxPrice) || maxPrice < minPrice || maxPrice > 20000) {
      errors.priceMaxUsd = 'Maximum price must be greater than or equal to starting price.';
    }
  }

  if (input.imageUrl && !isSafeImageUrl(input.imageUrl)) {
    errors.imageUrl = 'Image URL must be an uploaded asset path or a valid https:// URL.';
  }

  if (Array.isArray(input.galleryImages)) {
    if (input.galleryImages.length > 12) {
      errors.imageUrl = 'A maximum of 12 photos can be saved per product.';
    } else if (input.galleryImages.some((url) => url.trim() && !isSafeImageUrl(url))) {
      errors.imageUrl = 'All gallery image URLs must be uploaded assets or valid https:// URLs.';
    }
  }

  if (!Array.isArray(input.colors) || input.colors.length === 0) {
    errors.colors = 'Add at least one colour swatch.';
  } else {
    const invalidColor = input.colors.some(
      (c) => !c.name?.trim() || !/^#[0-9A-Fa-f]{3,8}$/.test((c.hex || '').trim())
    );
    if (invalidColor) {
      errors.colors = 'Every colour swatch needs a name and valid hex colour (e.g. #1B1C1E).';
    }
  }

  return { valid: Object.keys(errors).length === 0, errors };
}
