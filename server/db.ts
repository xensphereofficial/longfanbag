import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { createRequire } from 'module';
import { pathToFileURL } from 'url';
import type Database from 'better-sqlite3';
import { REFERENCE_PRODUCTS } from '../src/data/catalog.js';
import type {
  ContactInquiryRecord,
  EmailLogRecord,
  LanguageCode,
  ProductColorSwatch,
  QuoteAttachment,
  QuoteLineItem,
  QuoteReplyRecord,
  QuoteRequestRecord,
  QuoteStatus,
  QuoteType,
  ReferenceProduct,
  SiteContactSettings,
} from '../src/types/baglongfan.js';
import { DEFAULT_SITE_SETTINGS } from '../src/utils/siteSettings.js';

const DATA_DIR =
  process.env.VERCEL === '1'
    ? path.join('/tmp', 'baglongfan-data')
    : path.resolve(process.cwd(), 'data');
const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');
const MEDIA_DIR = path.join(DATA_DIR, 'media');
const DB_PATH = path.join(DATA_DIR, 'baglongfan.db');

let dbInstance: Database.Database | null = null;

function ensureDirs(): void {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  fs.mkdirSync(MEDIA_DIR, { recursive: true });
}

function getSqliteConstructor(): typeof Database {
  const baseUrl =
    typeof import.meta !== 'undefined' && import.meta.url
      ? import.meta.url
      : typeof __filename !== 'undefined'
        ? pathToFileURL(__filename).href
        : pathToFileURL(path.resolve(process.cwd(), 'package.json')).href;
  const req = createRequire(baseUrl);
  return req('better-sqlite3') as typeof Database;
}

export function getDb(): Database.Database {
  if (dbInstance) return dbInstance;
  ensureDirs();

  const BetterSqlite3 = getSqliteConstructor();
  const db = new BetterSqlite3(DB_PATH);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');

  db.exec(`
    CREATE TABLE IF NOT EXISTS admin_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      model_code TEXT NOT NULL UNIQUE,
      name_key TEXT NOT NULL DEFAULT '',
      default_name TEXT NOT NULL,
      dimensions TEXT NOT NULL DEFAULT '',
      starting_price_usd REAL NOT NULL DEFAULT 1.0,
      price_max_usd REAL,
      image_url TEXT NOT NULL DEFAULT '',
      colors_json TEXT NOT NULL DEFAULT '[]',
      category_key TEXT NOT NULL DEFAULT 'cat_custom',
      notes_key TEXT NOT NULL DEFAULT '',
      description TEXT NOT NULL DEFAULT '',
      typical_materials TEXT NOT NULL DEFAULT '',
      branding_methods TEXT NOT NULL DEFAULT '',
      packaging_options TEXT NOT NULL DEFAULT '',
      use_case TEXT NOT NULL DEFAULT '',
      moq_note TEXT NOT NULL DEFAULT '',
      is_active INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 100,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_products_active_sort
      ON products (is_active, sort_order, model_code);

    CREATE TABLE IF NOT EXISTS quote_requests (
      id TEXT PRIMARY KEY,
      reference_code TEXT NOT NULL UNIQUE,
      type TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'New',
      language TEXT NOT NULL DEFAULT 'en',
      customer_name TEXT NOT NULL,
      whatsapp TEXT NOT NULL,
      email TEXT NOT NULL,
      company_name TEXT NOT NULL DEFAULT '',
      reference_model_code TEXT NOT NULL DEFAULT '',
      reference_model_name TEXT NOT NULL DEFAULT '',
      selected_color TEXT NOT NULL DEFAULT '',
      bag_type TEXT NOT NULL DEFAULT '',
      material TEXT NOT NULL DEFAULT '',
      size_spec TEXT NOT NULL DEFAULT '',
      colors_requested TEXT NOT NULL DEFAULT '',
      logo_branding TEXT NOT NULL DEFAULT '',
      target_price TEXT NOT NULL DEFAULT '',
      destination_market TEXT NOT NULL DEFAULT '',
      quantity TEXT NOT NULL,
      modification_notes TEXT NOT NULL DEFAULT '',
      message TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_quote_requests_created
      ON quote_requests (created_at DESC);

    CREATE TABLE IF NOT EXISTS quote_attachments (
      id TEXT PRIMARY KEY,
      quote_id TEXT NOT NULL,
      original_name TEXT NOT NULL,
      stored_name TEXT NOT NULL UNIQUE,
      mime_type TEXT NOT NULL,
      size_bytes INTEGER NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (quote_id) REFERENCES quote_requests(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_quote_attachments_quote
      ON quote_attachments (quote_id);

    CREATE TABLE IF NOT EXISTS quote_replies (
      id TEXT PRIMARY KEY,
      quote_id TEXT NOT NULL,
      line_items_json TEXT NOT NULL,
      subtotal_usd REAL NOT NULL DEFAULT 0,
      moq TEXT NOT NULL DEFAULT '',
      sample_cost TEXT NOT NULL DEFAULT '',
      sample_lead_time TEXT NOT NULL DEFAULT '',
      production_lead_time TEXT NOT NULL DEFAULT '',
      shipping_options TEXT NOT NULL DEFAULT '',
      message TEXT NOT NULL DEFAULT '',
      sent_via_email INTEGER NOT NULL DEFAULT 0,
      email_status TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      FOREIGN KEY (quote_id) REFERENCES quote_requests(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_quote_replies_quote
      ON quote_replies (quote_id, created_at DESC);

    CREATE TABLE IF NOT EXISTS contact_inquiries (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      whatsapp TEXT NOT NULL DEFAULT '',
      company TEXT NOT NULL DEFAULT '',
      subject TEXT NOT NULL DEFAULT '',
      message TEXT NOT NULL,
      language TEXT NOT NULL DEFAULT 'en',
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_contact_inquiries_created
      ON contact_inquiries (created_at DESC);

    CREATE TABLE IF NOT EXISTS email_logs (
      id TEXT PRIMARY KEY,
      recipient TEXT NOT NULL,
      subject TEXT NOT NULL,
      body_preview TEXT NOT NULL,
      delivery_mode TEXT NOT NULL,
      status TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_email_logs_created
      ON email_logs (created_at DESC);
  `);

  // Seed initial 6 reference bag silhouettes once if products table is empty
  const countRow = db.prepare('SELECT COUNT(*) as total FROM products').get() as { total: number };
  if (countRow.total === 0) {
    const now = new Date().toISOString();
    const insert = db.prepare(`
      INSERT OR IGNORE INTO products (
        id, model_code, name_key, default_name, dimensions,
        starting_price_usd, price_max_usd, image_url, colors_json,
        category_key, notes_key, description, typical_materials,
        branding_methods, packaging_options, use_case, moq_note,
        is_active, sort_order, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const tx = db.transaction((items: ReferenceProduct[]) => {
      items.forEach((p, idx) => {
        insert.run(
          p.id,
          p.modelCode,
          p.nameKey,
          p.defaultName,
          p.dimensions,
          p.startingPriceUsd,
          p.priceMaxUsd ?? null,
          p.imageUrl,
          JSON.stringify(p.colors),
          p.categoryKey,
          p.notesKey,
          p.description || '',
          p.typicalMaterials || '',
          p.brandingMethods || '',
          p.packagingOptions || '',
          p.useCase || '',
          p.moqNote || '',
          p.isActive !== false ? 1 : 0,
          p.sortOrder ?? (idx + 1) * 10,
          now,
          now
        );
      });
    });
    tx(REFERENCE_PRODUCTS);
  }

  dbInstance = db;
  return db;
}

export interface ProductUpsertPayload {
  modelCode: string;
  defaultName: string;
  dimensions: string;
  startingPriceUsd: number;
  priceMaxUsd?: number | null;
  imageUrl: string;
  galleryImages?: string[];
  colors: ProductColorSwatch[];
  description: string;
  typicalMaterials: string;
  brandingMethods: string;
  packagingOptions: string;
  useCase: string;
  moqNote: string;
  isActive: boolean;
  sortOrder: number;
}

export interface CreateQuotePayload {
  referenceCode: string;
  type: QuoteType;
  language: LanguageCode;
  customerName: string;
  whatsapp: string;
  email: string;
  companyName?: string;
  referenceModelCode?: string;
  referenceModelName?: string;
  selectedColor?: string;
  bagType?: string;
  material?: string;
  sizeSpec?: string;
  colorsRequested?: string;
  logoBranding?: string;
  targetPrice?: string;
  destinationMarket?: string;
  quantity: string;
  modificationNotes?: string;
  message?: string;
  attachments: Array<{
    originalName: string;
    storedName: string;
    mimeType: string;
    sizeBytes: number;
  }>;
}

export interface CreateQuoteReplyPayload {
  quoteId: string;
  lineItems: QuoteLineItem[];
  subtotalUsd: number;
  moq: string;
  sampleCost: string;
  sampleLeadTime: string;
  productionLeadTime: string;
  shippingOptions: string;
  message: string;
  sentViaEmail: boolean;
  emailStatus: string;
}

export interface CreateContactPayload {
  name: string;
  email: string;
  whatsapp: string;
  company?: string;
  subject: string;
  message: string;
  language: LanguageCode;
}

function mapProductRow(row: Record<string, unknown>): ReferenceProduct {
  let colors: ProductColorSwatch[] = [];
  try {
    const parsed = JSON.parse(String(row.colors_json || '[]'));
    if (Array.isArray(parsed)) colors = parsed as ProductColorSwatch[];
  } catch {
    colors = [];
  }
  if (colors.length === 0) {
    colors = [{ id: 'black', name: 'Black', hex: '#1B1C1E' }];
  }

  const priceMax =
    row.price_max_usd !== null && row.price_max_usd !== undefined
      ? Number(row.price_max_usd)
      : undefined;

  return {
    id: String(row.id),
    modelCode: String(row.model_code),
    nameKey: String(row.name_key || ''),
    defaultName: String(row.default_name),
    dimensions: String(row.dimensions || ''),
    startingPriceUsd: Number(row.starting_price_usd ?? 0),
    priceMaxUsd: Number.isFinite(priceMax) ? priceMax : undefined,
    imageUrl: String(row.image_url || ''),
    colors,
    categoryKey: String(row.category_key || 'cat_custom'),
    notesKey: String(row.notes_key || ''),
    description: String(row.description || ''),
    typicalMaterials: String(row.typical_materials || ''),
    brandingMethods: String(row.branding_methods || ''),
    packagingOptions: String(row.packaging_options || ''),
    useCase: String(row.use_case || ''),
    moqNote: String(row.moq_note || ''),
    isActive: Boolean(row.is_active),
    sortOrder: Number(row.sort_order ?? 100),
    updatedAt: row.updated_at ? String(row.updated_at) : undefined,
  };
}

function mapAttachment(row: Record<string, unknown>): QuoteAttachment {
  return {
    id: String(row.id),
    quoteId: String(row.quote_id),
    originalName: String(row.original_name),
    storedName: String(row.stored_name),
    mimeType: String(row.mime_type),
    sizeBytes: Number(row.size_bytes ?? 0),
    createdAt: String(row.created_at),
  };
}

function mapReply(row: Record<string, unknown>): QuoteReplyRecord {
  let parsedItems: QuoteLineItem[] = [];
  try {
    const raw = JSON.parse(String(row.line_items_json || '[]'));
    if (Array.isArray(raw)) parsedItems = raw as QuoteLineItem[];
  } catch {
    parsedItems = [];
  }
  return {
    id: String(row.id),
    quoteId: String(row.quote_id),
    lineItems: parsedItems,
    subtotalUsd: Number(row.subtotal_usd ?? 0),
    moq: String(row.moq || ''),
    sampleCost: String(row.sample_cost || ''),
    sampleLeadTime: String(row.sample_lead_time || ''),
    productionLeadTime: String(row.production_lead_time || ''),
    shippingOptions: String(row.shipping_options || ''),
    message: String(row.message || ''),
    sentViaEmail: Boolean(row.sent_via_email),
    emailStatus: String(row.email_status || ''),
    createdAt: String(row.created_at),
  };
}

function hydrateQuoteRow(
  db: Database.Database,
  row: Record<string, unknown>
): QuoteRequestRecord {
  const quoteId = String(row.id);
  const attRows = db
    .prepare('SELECT * FROM quote_attachments WHERE quote_id = ? ORDER BY created_at ASC')
    .all(quoteId) as Record<string, unknown>[];
  const replyRows = db
    .prepare('SELECT * FROM quote_replies WHERE quote_id = ? ORDER BY created_at DESC')
    .all(quoteId) as Record<string, unknown>[];

  return {
    id: quoteId,
    referenceCode: String(row.reference_code),
    type: String(row.type) as QuoteType,
    status: String(row.status) as QuoteStatus,
    language: (String(row.language) || 'en') as LanguageCode,
    customerName: String(row.customer_name),
    whatsapp: String(row.whatsapp),
    email: String(row.email),
    companyName: String(row.company_name || '') || undefined,
    referenceModelCode: String(row.reference_model_code || '') || undefined,
    referenceModelName: String(row.reference_model_name || '') || undefined,
    selectedColor: String(row.selected_color || '') || undefined,
    bagType: String(row.bag_type || '') || undefined,
    material: String(row.material || '') || undefined,
    sizeSpec: String(row.size_spec || '') || undefined,
    colorsRequested: String(row.colors_requested || '') || undefined,
    logoBranding: String(row.logo_branding || '') || undefined,
    targetPrice: String(row.target_price || '') || undefined,
    destinationMarket: String(row.destination_market || '') || undefined,
    quantity: String(row.quantity),
    modificationNotes: String(row.modification_notes || '') || undefined,
    message: String(row.message || '') || undefined,
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
    attachments: attRows.map(mapAttachment),
    replies: replyRows.map(mapReply),
  };
}

// --- Products CRUD (Local SQLite) ---

export function listProductsLocal(includeDrafts = false): ReferenceProduct[] {
  const db = getDb();
  const rows = includeDrafts
    ? (db
        .prepare('SELECT * FROM products ORDER BY sort_order ASC, model_code ASC')
        .all() as Record<string, unknown>[])
    : (db
        .prepare('SELECT * FROM products WHERE is_active = 1 ORDER BY sort_order ASC, model_code ASC')
        .all() as Record<string, unknown>[]);
  return rows.map(mapProductRow);
}

export function getProductByIdLocal(id: string): ReferenceProduct | null {
  const db = getDb();
  const row = db.prepare('SELECT * FROM products WHERE id = ?').get(id) as
    | Record<string, unknown>
    | undefined;
  return row ? mapProductRow(row) : null;
}

export function createProductLocal(payload: ProductUpsertPayload): ReferenceProduct {
  const db = getDb();
  const id = `prod-${crypto.randomUUID().slice(0, 10)}`;
  const now = new Date().toISOString();

  db.prepare(`
    INSERT INTO products (
      id, model_code, name_key, default_name, dimensions,
      starting_price_usd, price_max_usd, image_url, colors_json,
      category_key, notes_key, description, typical_materials,
      branding_methods, packaging_options, use_case, moq_note,
      is_active, sort_order, created_at, updated_at
    ) VALUES (?, ?, '', ?, ?, ?, ?, ?, ?, 'cat_custom', '', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    payload.modelCode.toUpperCase(),
    payload.defaultName,
    payload.dimensions,
    payload.startingPriceUsd,
    payload.priceMaxUsd ?? null,
    payload.imageUrl,
    JSON.stringify(payload.colors),
    payload.description,
    payload.typicalMaterials,
    payload.brandingMethods,
    payload.packagingOptions,
    payload.useCase,
    payload.moqNote,
    payload.isActive ? 1 : 0,
    payload.sortOrder,
    now,
    now
  );

  const row = db.prepare('SELECT * FROM products WHERE id = ?').get(id) as Record<string, unknown>;
  return mapProductRow(row);
}

export function updateProductLocal(
  id: string,
  payload: ProductUpsertPayload
): ReferenceProduct | null {
  const db = getDb();
  const existing = db.prepare('SELECT id FROM products WHERE id = ?').get(id);
  if (!existing) return null;

  const now = new Date().toISOString();
  db.prepare(`
    UPDATE products
    SET model_code = ?, default_name = ?, dimensions = ?,
        starting_price_usd = ?, price_max_usd = ?, image_url = ?, colors_json = ?,
        description = ?, typical_materials = ?, branding_methods = ?,
        packaging_options = ?, use_case = ?, moq_note = ?,
        is_active = ?, sort_order = ?, updated_at = ?
    WHERE id = ?
  `).run(
    payload.modelCode.toUpperCase(),
    payload.defaultName,
    payload.dimensions,
    payload.startingPriceUsd,
    payload.priceMaxUsd ?? null,
    payload.imageUrl,
    JSON.stringify(payload.colors),
    payload.description,
    payload.typicalMaterials,
    payload.brandingMethods,
    payload.packagingOptions,
    payload.useCase,
    payload.moqNote,
    payload.isActive ? 1 : 0,
    payload.sortOrder,
    now,
    id
  );

  return getProductByIdLocal(id);
}

export function setProductPublishedLocal(id: string, isActive: boolean): ReferenceProduct | null {
  const db = getDb();
  const res = db
    .prepare('UPDATE products SET is_active = ?, updated_at = ? WHERE id = ?')
    .run(isActive ? 1 : 0, new Date().toISOString(), id);
  if (res.changes === 0) return null;
  return getProductByIdLocal(id);
}

export function deleteProductLocal(id: string): boolean {
  const db = getDb();
  const res = db.prepare('DELETE FROM products WHERE id = ?').run(id);
  return res.changes > 0;
}

// --- Settings, Quotes, Inquiries, Files ---

export function getSettingLocal(key: string): string | null {
  const db = getDb();
  const row = db.prepare('SELECT value FROM admin_settings WHERE key = ?').get(key) as
    | { value: string }
    | undefined;
  return row ? row.value : null;
}

export function setSettingLocal(key: string, value: string): void {
  const db = getDb();
  const now = new Date().toISOString();
  db.prepare(`
    INSERT INTO admin_settings (key, value, updated_at)
    VALUES (?, ?, ?)
    ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at
  `).run(key, value, now);
}

export function getSiteSettingsLocal(): SiteContactSettings {
  const raw = getSettingLocal('site_contact_settings');
  if (!raw) return { ...DEFAULT_SITE_SETTINGS };
  try {
    const parsed = JSON.parse(raw) as Partial<SiteContactSettings>;
    return { ...DEFAULT_SITE_SETTINGS, ...parsed };
  } catch {
    return { ...DEFAULT_SITE_SETTINGS };
  }
}

export function saveSiteSettingsLocal(settings: SiteContactSettings): SiteContactSettings {
  const updated: SiteContactSettings = {
    ...settings,
    updatedAt: new Date().toISOString(),
  };
  setSettingLocal('site_contact_settings', JSON.stringify(updated));
  return updated;
}

export function createQuoteLocal(payload: CreateQuotePayload): QuoteRequestRecord {
  const db = getDb();
  const id = `qt-${crypto.randomUUID().slice(0, 12)}`;
  const now = new Date().toISOString();

  const tx = db.transaction(() => {
    db.prepare(`
      INSERT INTO quote_requests (
        id, reference_code, type, status, language,
        customer_name, whatsapp, email, company_name,
        reference_model_code, reference_model_name, selected_color,
        bag_type, material, size_spec, colors_requested, logo_branding,
        target_price, destination_market, quantity, modification_notes, message,
        created_at, updated_at
      ) VALUES (?, ?, ?, 'New', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      payload.referenceCode,
      payload.type,
      payload.language,
      payload.customerName,
      payload.whatsapp,
      payload.email,
      payload.companyName || '',
      payload.referenceModelCode || '',
      payload.referenceModelName || '',
      payload.selectedColor || '',
      payload.bagType || '',
      payload.material || '',
      payload.sizeSpec || '',
      payload.colorsRequested || '',
      payload.logoBranding || '',
      payload.targetPrice || '',
      payload.destinationMarket || '',
      payload.quantity,
      payload.modificationNotes || '',
      payload.message || '',
      now,
      now
    );

    const insertAtt = db.prepare(`
      INSERT INTO quote_attachments (
        id, quote_id, original_name, stored_name, mime_type, size_bytes, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    for (const att of payload.attachments) {
      insertAtt.run(
        `att-${crypto.randomUUID().slice(0, 10)}`,
        id,
        att.originalName,
        att.storedName,
        att.mimeType,
        att.sizeBytes,
        now
      );
    }
  });

  tx();
  const row = db.prepare('SELECT * FROM quote_requests WHERE id = ?').get(id) as Record<
    string,
    unknown
  >;
  return hydrateQuoteRow(db, row);
}

export function listQuotesLocal(): QuoteRequestRecord[] {
  const db = getDb();
  const rows = db
    .prepare('SELECT * FROM quote_requests ORDER BY created_at DESC')
    .all() as Record<string, unknown>[];
  return rows.map((row) => hydrateQuoteRow(db, row));
}

export function getQuoteByIdLocal(id: string): QuoteRequestRecord | null {
  const db = getDb();
  const row = db.prepare('SELECT * FROM quote_requests WHERE id = ?').get(id) as
    | Record<string, unknown>
    | undefined;
  return row ? hydrateQuoteRow(db, row) : null;
}

export function updateQuoteStatusLocal(id: string, status: QuoteStatus): QuoteRequestRecord | null {
  const db = getDb();
  const now = new Date().toISOString();
  const res = db
    .prepare('UPDATE quote_requests SET status = ?, updated_at = ? WHERE id = ?')
    .run(status, now, id);
  if (res.changes === 0) return null;
  return getQuoteByIdLocal(id);
}

export function addQuoteReplyLocal(payload: CreateQuoteReplyPayload): QuoteRequestRecord | null {
  const db = getDb();
  const existing = db.prepare('SELECT id FROM quote_requests WHERE id = ?').get(payload.quoteId);
  if (!existing) return null;

  const replyId = `rep-${crypto.randomUUID().slice(0, 10)}`;
  const now = new Date().toISOString();

  const tx = db.transaction(() => {
    db.prepare(`
      INSERT INTO quote_replies (
        id, quote_id, line_items_json, subtotal_usd, moq,
        sample_cost, sample_lead_time, production_lead_time, shipping_options,
        message, sent_via_email, email_status, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      replyId,
      payload.quoteId,
      JSON.stringify(payload.lineItems),
      payload.subtotalUsd,
      payload.moq,
      payload.sampleCost,
      payload.sampleLeadTime,
      payload.productionLeadTime,
      payload.shippingOptions,
      payload.message,
      payload.sentViaEmail ? 1 : 0,
      payload.emailStatus,
      now
    );

    db.prepare("UPDATE quote_requests SET status = 'Quote Sent', updated_at = ? WHERE id = ?").run(
      now,
      payload.quoteId
    );
  });

  tx();
  return getQuoteByIdLocal(payload.quoteId);
}

export function deleteQuoteLocal(id: string): boolean {
  const db = getDb();
  const tx = db.transaction(() => {
    db.prepare('DELETE FROM quote_attachments WHERE quote_id = ?').run(id);
    db.prepare('DELETE FROM quote_replies WHERE quote_id = ?').run(id);
    return db.prepare('DELETE FROM quote_requests WHERE id = ?').run(id);
  });
  const res = tx();
  return res.changes > 0;
}

export function createContactInquiryLocal(payload: CreateContactPayload): ContactInquiryRecord {
  const db = getDb();
  const id = `inq-${crypto.randomUUID().slice(0, 12)}`;
  const now = new Date().toISOString();

  db.prepare(`
    INSERT INTO contact_inquiries (
      id, name, email, whatsapp, company, subject, message, language, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    payload.name,
    payload.email,
    payload.whatsapp,
    payload.company || '',
    payload.subject,
    payload.message,
    payload.language,
    now
  );

  return {
    id,
    name: payload.name,
    email: payload.email,
    whatsapp: payload.whatsapp,
    company: payload.company || undefined,
    subject: payload.subject,
    message: payload.message,
    language: payload.language,
    createdAt: now,
  };
}

export function listContactInquiriesLocal(): ContactInquiryRecord[] {
  const db = getDb();
  const rows = db
    .prepare('SELECT * FROM contact_inquiries ORDER BY created_at DESC')
    .all() as Record<string, unknown>[];
  return rows.map((r) => ({
    id: String(r.id),
    name: String(r.name),
    email: String(r.email),
    whatsapp: String(r.whatsapp || ''),
    company: String(r.company || '') || undefined,
    subject: String(r.subject || ''),
    message: String(r.message),
    language: (String(r.language) || 'en') as LanguageCode,
    createdAt: String(r.created_at),
  }));
}

export function deleteContactInquiryLocal(id: string): boolean {
  const db = getDb();
  const res = db.prepare('DELETE FROM contact_inquiries WHERE id = ?').run(id);
  return res.changes > 0;
}

export function insertEmailLogLocal(
  log: Omit<EmailLogRecord, 'id' | 'createdAt'>
): EmailLogRecord {
  const db = getDb();
  const id = `mail-${crypto.randomUUID().slice(0, 10)}`;
  const now = new Date().toISOString();

  db.prepare(`
    INSERT INTO email_logs (id, recipient, subject, body_preview, delivery_mode, status, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(id, log.recipient, log.subject, log.bodyPreview, log.deliveryMode, log.status, now);

  return { id, ...log, createdAt: now };
}

export function listEmailLogsLocal(limit = 50): EmailLogRecord[] {
  const db = getDb();
  const rows = db
    .prepare('SELECT * FROM email_logs ORDER BY created_at DESC LIMIT ?')
    .all(limit) as Record<string, unknown>[];
  return rows.map((r) => ({
    id: String(r.id),
    recipient: String(r.recipient),
    subject: String(r.subject),
    bodyPreview: String(r.body_preview),
    deliveryMode: String(r.delivery_mode) === 'smtp' ? 'smtp' : 'logged_only',
    status: String(r.status),
    createdAt: String(r.created_at),
  }));
}

export function getAttachmentByStoredNameLocal(storedName: string): QuoteAttachment | null {
  const db = getDb();
  const row = db
    .prepare('SELECT * FROM quote_attachments WHERE stored_name = ?')
    .get(storedName) as Record<string, unknown> | undefined;
  return row ? mapAttachment(row) : null;
}

function resolveSafeFile(baseDir: string, storedName: string): string | null {
  const baseName = path.basename(storedName);
  const fullPath = path.resolve(baseDir, baseName);
  const root = path.resolve(baseDir) + path.sep;
  if (!fullPath.startsWith(root)) return null;
  return fullPath;
}

export function saveUploadedFileLocal(storedName: string, buffer: Buffer): void {
  ensureDirs();
  const fullPath = resolveSafeFile(UPLOADS_DIR, storedName);
  if (!fullPath) throw new Error('Invalid upload filename');
  fs.writeFileSync(fullPath, buffer);
}

export function readUploadedFileLocal(storedName: string): Buffer | null {
  ensureDirs();
  const fullPath = resolveSafeFile(UPLOADS_DIR, storedName);
  if (!fullPath || !fs.existsSync(fullPath)) return null;
  return fs.readFileSync(fullPath);
}

export function saveProductMediaLocal(storedName: string, buffer: Buffer): void {
  ensureDirs();
  const fullPath = resolveSafeFile(MEDIA_DIR, storedName);
  if (!fullPath) throw new Error('Invalid media filename');
  fs.writeFileSync(fullPath, buffer);
}

export function readProductMediaLocal(storedName: string): Buffer | null {
  ensureDirs();
  const fullPath = resolveSafeFile(MEDIA_DIR, storedName);
  if (!fullPath || !fs.existsSync(fullPath)) return null;
  return fs.readFileSync(fullPath);
}
