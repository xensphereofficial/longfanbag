import crypto from 'crypto';
import type {
  ContactInquiryRecord,
  EmailLogRecord,
  QuoteAttachment,
  QuoteRequestRecord,
  QuoteStatus,
  ReferenceProduct,
  SiteContactSettings,
} from '../src/types/baglongfan.js';

export interface CustomCatalogPdfMeta {
  storedName: string;
  originalName: string;
  sizeBytes: number;
  uploadedAt: string;
}
import {
  addQuoteReplyLocal,
  createContactInquiryLocal,
  createProductLocal,
  createQuoteLocal,
  deleteContactInquiryLocal,
  deleteProductLocal,
  deleteQuoteLocal,
  getAttachmentByStoredNameLocal,
  getQuoteByIdLocal,
  getSettingLocal,
  getSiteSettingsLocal,
  insertEmailLogLocal,
  listContactInquiriesLocal,
  listEmailLogsLocal,
  listProductsLocal,
  listQuotesLocal,
  readProductMediaLocal,
  readUploadedFileLocal,
  saveProductMediaLocal,
  saveSiteSettingsLocal,
  saveUploadedFileLocal,
  setProductPublishedLocal,
  setSettingLocal,
  updateProductLocal,
  updateQuoteStatusLocal,
  type CreateContactPayload,
  type CreateQuotePayload,
  type CreateQuoteReplyPayload,
  type ProductUpsertPayload,
} from './db.js';
import {
  addQuoteReplySupabase,
  createContactInquirySupabase,
  createProductSupabase,
  createQuoteSupabase,
  deleteContactInquirySupabase,
  deleteProductSupabase,
  deleteQuoteSupabase,
  downloadStorageObjectSupabase,
  getAttachmentByStoredNameSupabase,
  getQuoteByIdSupabase,
  getSettingSupabase,
  getSiteSettingsSupabase,
  insertEmailLogSupabase,
  isSupabaseConfigured,
  listContactInquiriesSupabase,
  listEmailLogsSupabase,
  listProductsSupabase,
  listQuotesSupabase,
  saveSiteSettingsSupabase,
  setProductPublishedSupabase,
  setSettingSupabase,
  updateProductSupabase,
  updateQuoteStatusSupabase,
  uploadStorageObjectSupabase,
} from './supabaseClient.js';

const SUPABASE_RETRY_COOLDOWN_MS = 15_000;
let supabaseRetryAfter = 0;

function isSupabaseAvailable(): boolean {
  return isSupabaseConfigured() && Date.now() >= supabaseRetryAfter;
}

function isSchemaOrConnectionError(err: unknown): boolean {
  const msg = (err instanceof Error ? err.message : String(err)).toLowerCase();
  return (
    msg.includes('could not find the table') ||
    msg.includes('schema cache') ||
    msg.includes('pgrst205') ||
    msg.includes('42p01') ||
    msg.includes('does not exist') ||
    msg.includes('fetch failed') ||
    msg.includes('econnrefused') ||
    msg.includes('enotfound') ||
    msg.includes('invalid api key') ||
    msg.includes('jwt')
  );
}

async function withFallback<T>(
  supabaseFn: () => Promise<T>,
  localFn: () => T | Promise<T>
): Promise<T> {
  if (!isSupabaseAvailable()) {
    return await localFn();
  }
  try {
    const result = await supabaseFn();
    supabaseRetryAfter = 0;
    return result;
  } catch (err) {
    if (isSchemaOrConnectionError(err)) {
      supabaseRetryAfter = Date.now() + SUPABASE_RETRY_COOLDOWN_MS;
      return await localFn();
    }
    throw err;
  }
}

const PRODUCT_GALLERIES_KEY = 'product_galleries_v1';
const CUSTOM_CATALOG_PDF_KEY = 'custom_catalog_pdf_v1';
const SAFE_CATALOG_FILENAME_REGEX = /^[a-zA-Z0-9._-]{4,140}\.pdf$/;

async function loadGalleryMap(): Promise<Record<string, string[]>> {
  try {
    const raw = await withFallback(
      () => getSettingSupabase(PRODUCT_GALLERIES_KEY),
      () => getSettingLocal(PRODUCT_GALLERIES_KEY)
    );
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const clean: Record<string, string[]> = {};
    for (const [key, val] of Object.entries(parsed as Record<string, unknown>)) {
      if (Array.isArray(val)) {
        clean[key] = val.map((item) => String(item || '').trim()).filter(Boolean);
      }
    }
    return clean;
  } catch {
    return {};
  }
}

async function saveGalleryMap(map: Record<string, string[]>): Promise<void> {
  const serialized = JSON.stringify(map);
  await withFallback(
    () => setSettingSupabase(PRODUCT_GALLERIES_KEY, serialized),
    () => setSettingLocal(PRODUCT_GALLERIES_KEY, serialized)
  );
}

function attachGallery(
  product: ReferenceProduct,
  map: Record<string, string[]>
): ReferenceProduct {
  const stored = map[product.id] || [];
  const seen = new Set<string>();
  const combined: string[] = [];
  const push = (u?: string) => {
    const trimmed = (u || '').trim();
    if (!trimmed || seen.has(trimmed)) return;
    seen.add(trimmed);
    combined.push(trimmed);
  };
  push(product.imageUrl);
  for (const url of stored) push(url);
  return {
    ...product,
    galleryImages: combined,
  };
}

export const repo = {
  getStorageMode(): 'supabase' | 'sqlite' {
    return isSupabaseAvailable() ? 'supabase' : 'sqlite';
  },

  // --- Products ---
  async listProducts(includeDrafts = false): Promise<ReferenceProduct[]> {
    const [products, galleryMap] = await Promise.all([
      withFallback(
        () => listProductsSupabase(includeDrafts),
        () => listProductsLocal(includeDrafts)
      ),
      loadGalleryMap(),
    ]);
    return products.map((p) => attachGallery(p, galleryMap));
  },

  async createProduct(payload: ProductUpsertPayload): Promise<ReferenceProduct> {
    const created = await withFallback(
      () => createProductSupabase(payload),
      () => createProductLocal(payload)
    );
    const galleryMap = await loadGalleryMap();
    const gallery = Array.isArray(payload.galleryImages)
      ? payload.galleryImages.map((u) => u.trim()).filter(Boolean)
      : created.imageUrl
      ? [created.imageUrl]
      : [];
    if (gallery.length > 0) {
      galleryMap[created.id] = gallery;
      await saveGalleryMap(galleryMap);
    }
    return attachGallery(created, galleryMap);
  },

  async updateProduct(id: string, payload: ProductUpsertPayload): Promise<ReferenceProduct | null> {
    const updated = await withFallback(
      () => updateProductSupabase(id, payload),
      () => updateProductLocal(id, payload)
    );
    if (!updated) return null;
    const galleryMap = await loadGalleryMap();
    if (Array.isArray(payload.galleryImages)) {
      const cleaned = payload.galleryImages.map((u) => u.trim()).filter(Boolean);
      if (cleaned.length > 0) {
        galleryMap[id] = cleaned;
      } else {
        delete galleryMap[id];
      }
      await saveGalleryMap(galleryMap);
    }
    return attachGallery(updated, galleryMap);
  },

  async setProductPublished(id: string, isActive: boolean): Promise<ReferenceProduct | null> {
    const updated = await withFallback(
      () => setProductPublishedSupabase(id, isActive),
      () => setProductPublishedLocal(id, isActive)
    );
    if (!updated) return null;
    const galleryMap = await loadGalleryMap();
    return attachGallery(updated, galleryMap);
  },

  async deleteProduct(id: string): Promise<boolean> {
    const deleted = await withFallback(
      () => deleteProductSupabase(id),
      () => deleteProductLocal(id)
    );
    if (deleted) {
      try {
        const galleryMap = await loadGalleryMap();
        if (id in galleryMap) {
          delete galleryMap[id];
          await saveGalleryMap(galleryMap);
        }
      } catch {
        // Non-fatal cleanup
      }
    }
    return deleted;
  },

  async storeProductMedia(
    storedName: string,
    buffer: Buffer,
    contentType: string
  ): Promise<string> {
    let uploadedToSupabase = false;
    if (isSupabaseAvailable()) {
      try {
        await uploadStorageObjectSupabase(`media/${storedName}`, buffer, contentType);
        uploadedToSupabase = true;
      } catch {
        // Fall through to local disk cache
      }
    }
    try {
      saveProductMediaLocal(storedName, buffer);
    } catch (localErr) {
      if (!uploadedToSupabase) {
        throw localErr;
      }
    }
    return `/api/media/${encodeURIComponent(storedName)}`;
  },

  async readProductMedia(storedName: string): Promise<Buffer | null> {
    try {
      const localBuf = readProductMediaLocal(storedName);
      if (localBuf) return localBuf;
    } catch {
      // Ignore local read failures on serverless environments
    }
    if (isSupabaseAvailable()) {
      try {
        return await downloadStorageObjectSupabase(`media/${storedName}`);
      } catch {
        return null;
      }
    }
    return null;
  },

  // --- Custom Wholesale PDF Catalog ---
  async getCustomCatalogPdfMeta(): Promise<CustomCatalogPdfMeta | null> {
    try {
      const raw = await withFallback(
        () => getSettingSupabase(CUSTOM_CATALOG_PDF_KEY),
        () => getSettingLocal(CUSTOM_CATALOG_PDF_KEY)
      );
      if (!raw || !raw.trim()) return null;
      const parsed = JSON.parse(raw) as Partial<CustomCatalogPdfMeta>;
      if (
        !parsed ||
        typeof parsed.storedName !== 'string' ||
        !SAFE_CATALOG_FILENAME_REGEX.test(parsed.storedName)
      ) {
        return null;
      }
      return {
        storedName: parsed.storedName,
        originalName: String(parsed.originalName || 'Baglongfan-Catalog.pdf').slice(0, 140),
        sizeBytes: Number(parsed.sizeBytes) || 0,
        uploadedAt: String(parsed.uploadedAt || new Date().toISOString()),
      };
    } catch {
      return null;
    }
  },

  async saveCustomCatalogPdf(
    originalName: string,
    buffer: Buffer
  ): Promise<CustomCatalogPdfMeta> {
    const storedName = `catalog-${Date.now()}-${crypto.randomBytes(6).toString('hex')}.pdf`;
    let uploadedToSupabase = false;
    if (isSupabaseAvailable()) {
      try {
        await uploadStorageObjectSupabase(`catalog/${storedName}`, buffer, 'application/pdf');
        uploadedToSupabase = true;
      } catch {
        // Fall through to local disk cache
      }
    }
    try {
      saveProductMediaLocal(storedName, buffer);
    } catch (localErr) {
      if (!uploadedToSupabase) {
        throw localErr;
      }
    }

    const meta: CustomCatalogPdfMeta = {
      storedName,
      originalName: originalName.slice(0, 140),
      sizeBytes: buffer.length,
      uploadedAt: new Date().toISOString(),
    };
    const serialized = JSON.stringify(meta);
    await withFallback(
      () => setSettingSupabase(CUSTOM_CATALOG_PDF_KEY, serialized),
      () => setSettingLocal(CUSTOM_CATALOG_PDF_KEY, serialized)
    );
    return meta;
  },

  async readCustomCatalogPdf(): Promise<{ meta: CustomCatalogPdfMeta; buffer: Buffer } | null> {
    const meta = await this.getCustomCatalogPdfMeta();
    if (!meta || !SAFE_CATALOG_FILENAME_REGEX.test(meta.storedName)) return null;

    try {
      const localBuf = readProductMediaLocal(meta.storedName);
      if (localBuf) return { meta, buffer: localBuf };
    } catch {
      // Ignore local disk read failure on serverless
    }

    if (isSupabaseAvailable()) {
      try {
        const remoteBuf = await downloadStorageObjectSupabase(`catalog/${meta.storedName}`);
        if (remoteBuf) return { meta, buffer: remoteBuf };
      } catch {
        return null;
      }
    }
    return null;
  },

  async clearCustomCatalogPdf(): Promise<void> {
    await withFallback(
      () => setSettingSupabase(CUSTOM_CATALOG_PDF_KEY, ''),
      () => setSettingLocal(CUSTOM_CATALOG_PDF_KEY, '')
    );
  },

  // --- Settings ---
  async getSetting(key: string): Promise<string | null> {
    return withFallback(
      () => getSettingSupabase(key),
      () => getSettingLocal(key)
    );
  },

  async setSetting(key: string, value: string): Promise<void> {
    return withFallback(
      () => setSettingSupabase(key, value),
      () => setSettingLocal(key, value)
    );
  },

  async getSiteSettings(): Promise<SiteContactSettings> {
    return withFallback(
      () => getSiteSettingsSupabase(),
      () => getSiteSettingsLocal()
    );
  },

  async saveSiteSettings(settings: SiteContactSettings): Promise<SiteContactSettings> {
    return withFallback(
      () => saveSiteSettingsSupabase(settings),
      () => saveSiteSettingsLocal(settings)
    );
  },

  // --- Quotes ---
  async createQuote(payload: CreateQuotePayload): Promise<QuoteRequestRecord> {
    return withFallback(
      () => createQuoteSupabase(payload),
      () => createQuoteLocal(payload)
    );
  },

  async listQuotes(): Promise<QuoteRequestRecord[]> {
    return withFallback(
      () => listQuotesSupabase(),
      () => listQuotesLocal()
    );
  },

  async getQuoteById(id: string): Promise<QuoteRequestRecord | null> {
    return withFallback(
      () => getQuoteByIdSupabase(id),
      () => getQuoteByIdLocal(id)
    );
  },

  async updateQuoteStatus(id: string, status: QuoteStatus): Promise<QuoteRequestRecord | null> {
    return withFallback(
      () => updateQuoteStatusSupabase(id, status),
      () => updateQuoteStatusLocal(id, status)
    );
  },

  async addQuoteReply(payload: CreateQuoteReplyPayload): Promise<QuoteRequestRecord | null> {
    return withFallback(
      () => addQuoteReplySupabase(payload),
      () => addQuoteReplyLocal(payload)
    );
  },

  async deleteQuote(id: string): Promise<boolean> {
    return withFallback(
      () => deleteQuoteSupabase(id),
      () => deleteQuoteLocal(id)
    );
  },

  // --- Contact Inquiries & Email Logs ---
  async createContactInquiry(payload: CreateContactPayload): Promise<ContactInquiryRecord> {
    return withFallback(
      () => createContactInquirySupabase(payload),
      () => createContactInquiryLocal(payload)
    );
  },

  async listContactInquiries(): Promise<ContactInquiryRecord[]> {
    return withFallback(
      () => listContactInquiriesSupabase(),
      () => listContactInquiriesLocal()
    );
  },

  async deleteContactInquiry(id: string): Promise<boolean> {
    return withFallback(
      () => deleteContactInquirySupabase(id),
      () => deleteContactInquiryLocal(id)
    );
  },

  async insertEmailLog(log: Omit<EmailLogRecord, 'id' | 'createdAt'>): Promise<EmailLogRecord> {
    return withFallback(
      () => insertEmailLogSupabase(log),
      () => insertEmailLogLocal(log)
    );
  },

  async listEmailLogs(limit = 50): Promise<EmailLogRecord[]> {
    return withFallback(
      () => listEmailLogsSupabase(limit),
      () => listEmailLogsLocal(limit)
    );
  },

  // --- Quote Attachments ---
  async getAttachmentByStoredName(storedName: string): Promise<QuoteAttachment | null> {
    return withFallback(
      () => getAttachmentByStoredNameSupabase(storedName),
      () => getAttachmentByStoredNameLocal(storedName)
    );
  },

  async storeAttachmentBuffer(
    storedName: string,
    buffer: Buffer,
    contentType: string
  ): Promise<void> {
    let uploadedToSupabase = false;
    if (isSupabaseAvailable()) {
      try {
        await uploadStorageObjectSupabase(storedName, buffer, contentType);
        uploadedToSupabase = true;
      } catch {
        // Fall through to local disk
      }
    }
    try {
      saveUploadedFileLocal(storedName, buffer);
    } catch (localErr) {
      if (!uploadedToSupabase) {
        throw localErr;
      }
    }
  },

  async readAttachmentBuffer(storedName: string): Promise<Buffer | null> {
    try {
      const localBuf = readUploadedFileLocal(storedName);
      if (localBuf) return localBuf;
    } catch {
      // Ignore local read failure on serverless
    }
    if (isSupabaseAvailable()) {
      try {
        return await downloadStorageObjectSupabase(storedName);
      } catch {
        return null;
      }
    }
    return null;
  },
};
