import crypto from 'crypto';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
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
import { REFERENCE_PRODUCTS } from '../src/data/catalog.js';
import { DEFAULT_SITE_SETTINGS } from '../src/utils/siteSettings.js';
import type {
  CreateContactPayload,
  CreateQuotePayload,
  CreateQuoteReplyPayload,
  ProductUpsertPayload,
} from './db.js';

let cachedClient: SupabaseClient | null = null;
let supabaseProductsSeedChecked = false;

function resolveSupabaseUrl(): string {
  const raw = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').trim();
  if (!raw) return '';
  const withProtocol = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
  return withProtocol.replace(/\/rest\/v1\/?$/i, '').replace(/\/+$/, '');
}

function resolveSupabaseSecretKey(): string {
  return (
    process.env.SUPABASE_SECRET_KEY ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    ''
  ).trim();
}

export function getSupabaseBucketName(): string {
  return (process.env.SUPABASE_STORAGE_BUCKET || 'baglongfan-uploads').trim();
}

export function isSupabaseConfigured(): boolean {
  return Boolean(resolveSupabaseUrl() && resolveSupabaseSecretKey());
}

export function getSupabaseAdmin(): SupabaseClient | null {
  if (!isSupabaseConfigured()) return null;
  if (cachedClient) return cachedClient;

  cachedClient = createClient(resolveSupabaseUrl(), resolveSupabaseSecretKey(), {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
  return cachedClient;
}

function mapProduct(row: Record<string, unknown>): ReferenceProduct {
  let colors: ProductColorSwatch[] = [];
  if (Array.isArray(row.colors_json)) {
    colors = row.colors_json as ProductColorSwatch[];
  } else if (typeof row.colors_json === 'string') {
    try {
      const parsed = JSON.parse(row.colors_json);
      if (Array.isArray(parsed)) colors = parsed as ProductColorSwatch[];
    } catch {
      colors = [];
    }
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
  if (Array.isArray(row.line_items_json)) {
    parsedItems = row.line_items_json as QuoteLineItem[];
  } else if (typeof row.line_items_json === 'string') {
    try {
      const parsed = JSON.parse(row.line_items_json);
      if (Array.isArray(parsed)) parsedItems = parsed as QuoteLineItem[];
    } catch {
      parsedItems = [];
    }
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

function mapQuote(
  row: Record<string, unknown>,
  attachments: QuoteAttachment[],
  replies: QuoteReplyRecord[]
): QuoteRequestRecord {
  return {
    id: String(row.id),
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
    attachments,
    replies,
  };
}

// --- Products CRUD (Supabase) ---

async function ensureProductsSeededSupabase(client: SupabaseClient): Promise<void> {
  if (supabaseProductsSeedChecked) return;

  const { count, error: countError } = await client
    .from('products')
    .select('id', { count: 'exact', head: true });

  if (countError) throw new Error(countError.message);

  if ((count ?? 0) > 0) {
    supabaseProductsSeedChecked = true;
    return;
  }

  const seededFlag = await getSettingSupabase('products_seeded_v1');
  if (seededFlag === '1') {
    supabaseProductsSeedChecked = true;
    return;
  }

  const now = new Date().toISOString();
  const seedRows = REFERENCE_PRODUCTS.map((p, idx) => ({
    id: p.id,
    model_code: p.modelCode,
    name_key: p.nameKey,
    default_name: p.defaultName,
    dimensions: p.dimensions,
    starting_price_usd: p.startingPriceUsd,
    price_max_usd: p.priceMaxUsd ?? null,
    image_url: p.imageUrl,
    colors_json: JSON.stringify(p.colors),
    category_key: p.categoryKey,
    notes_key: p.notesKey,
    description: p.description || '',
    typical_materials: p.typicalMaterials || '',
    branding_methods: p.brandingMethods || '',
    packaging_options: p.packagingOptions || '',
    use_case: p.useCase || '',
    moq_note: p.moqNote || '',
    is_active: p.isActive !== false,
    sort_order: p.sortOrder ?? (idx + 1) * 10,
    created_at: now,
    updated_at: now,
  }));

  const { error: seedError } = await client
    .from('products')
    .upsert(seedRows, { onConflict: 'id' });

  if (seedError) throw new Error(seedError.message);

  await setSettingSupabase('products_seeded_v1', '1');
  supabaseProductsSeedChecked = true;
}

export async function listProductsSupabase(includeDrafts = false): Promise<ReferenceProduct[]> {
  const client = getSupabaseAdmin();
  if (!client) throw new Error('Supabase is not configured');

  await ensureProductsSeededSupabase(client);

  let query = client
    .from('products')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('model_code', { ascending: true });

  if (!includeDrafts) {
    query = query.eq('is_active', true);
  }

  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return ((data || []) as Record<string, unknown>[]).map(mapProduct);
}

export async function createProductSupabase(
  payload: ProductUpsertPayload
): Promise<ReferenceProduct> {
  const client = getSupabaseAdmin();
  if (!client) throw new Error('Supabase is not configured');

  const id = `prod-${crypto.randomUUID().slice(0, 10)}`;
  const now = new Date().toISOString();

  const { data, error } = await client
    .from('products')
    .insert({
      id,
      model_code: payload.modelCode.toUpperCase(),
      name_key: '',
      default_name: payload.defaultName,
      dimensions: payload.dimensions,
      starting_price_usd: payload.startingPriceUsd,
      price_max_usd: payload.priceMaxUsd ?? null,
      image_url: payload.imageUrl,
      colors_json: JSON.stringify(payload.colors),
      category_key: 'cat_custom',
      notes_key: '',
      description: payload.description,
      typical_materials: payload.typicalMaterials,
      branding_methods: payload.brandingMethods,
      packaging_options: payload.packagingOptions,
      use_case: payload.useCase,
      moq_note: payload.moqNote,
      is_active: payload.isActive,
      sort_order: payload.sortOrder,
      created_at: now,
      updated_at: now,
    })
    .select('*')
    .single();

  if (error) throw new Error(error.message);
  return mapProduct(data as Record<string, unknown>);
}

export async function updateProductSupabase(
  id: string,
  payload: ProductUpsertPayload
): Promise<ReferenceProduct | null> {
  const client = getSupabaseAdmin();
  if (!client) throw new Error('Supabase is not configured');

  const { data, error } = await client
    .from('products')
    .update({
      model_code: payload.modelCode.toUpperCase(),
      default_name: payload.defaultName,
      dimensions: payload.dimensions,
      starting_price_usd: payload.startingPriceUsd,
      price_max_usd: payload.priceMaxUsd ?? null,
      image_url: payload.imageUrl,
      colors_json: JSON.stringify(payload.colors),
      description: payload.description,
      typical_materials: payload.typicalMaterials,
      branding_methods: payload.brandingMethods,
      packaging_options: payload.packagingOptions,
      use_case: payload.useCase,
      moq_note: payload.moqNote,
      is_active: payload.isActive,
      sort_order: payload.sortOrder,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)
    .select('*')
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data ? mapProduct(data as Record<string, unknown>) : null;
}

export async function setProductPublishedSupabase(
  id: string,
  isActive: boolean
): Promise<ReferenceProduct | null> {
  const client = getSupabaseAdmin();
  if (!client) throw new Error('Supabase is not configured');

  const { data, error } = await client
    .from('products')
    .update({ is_active: isActive, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select('*')
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data ? mapProduct(data as Record<string, unknown>) : null;
}

export async function deleteProductSupabase(id: string): Promise<boolean> {
  const client = getSupabaseAdmin();
  if (!client) throw new Error('Supabase is not configured');

  const { error } = await client.from('products').delete().eq('id', id);
  if (error) throw new Error(error.message);
  return true;
}

// --- Settings, Quotes, Inquiries, Files ---

export async function getSettingSupabase(key: string): Promise<string | null> {
  const client = getSupabaseAdmin();
  if (!client) throw new Error('Supabase is not configured');

  const { data, error } = await client
    .from('admin_settings')
    .select('value')
    .eq('key', key)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data ? String((data as { value: string }).value) : null;
}

export async function setSettingSupabase(key: string, value: string): Promise<void> {
  const client = getSupabaseAdmin();
  if (!client) throw new Error('Supabase is not configured');

  const { error } = await client.from('admin_settings').upsert(
    {
      key,
      value,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'key' }
  );

  if (error) throw new Error(error.message);
}

export async function getSiteSettingsSupabase(): Promise<SiteContactSettings> {
  const raw = await getSettingSupabase('site_contact_settings');
  if (!raw) return { ...DEFAULT_SITE_SETTINGS };
  try {
    const parsed = JSON.parse(raw) as Partial<SiteContactSettings>;
    return { ...DEFAULT_SITE_SETTINGS, ...parsed };
  } catch {
    return { ...DEFAULT_SITE_SETTINGS };
  }
}

export async function saveSiteSettingsSupabase(
  settings: SiteContactSettings
): Promise<SiteContactSettings> {
  const updated: SiteContactSettings = {
    ...settings,
    updatedAt: new Date().toISOString(),
  };
  await setSettingSupabase('site_contact_settings', JSON.stringify(updated));
  return updated;
}

export async function createQuoteSupabase(
  payload: CreateQuotePayload
): Promise<QuoteRequestRecord> {
  const client = getSupabaseAdmin();
  if (!client) throw new Error('Supabase is not configured');

  const id = `qt-${crypto.randomUUID().slice(0, 12)}`;
  const now = new Date().toISOString();

  const { data, error } = await client
    .from('quote_requests')
    .insert({
      id,
      reference_code: payload.referenceCode,
      type: payload.type,
      status: 'New',
      language: payload.language,
      customer_name: payload.customerName,
      whatsapp: payload.whatsapp,
      email: payload.email,
      company_name: payload.companyName || '',
      reference_model_code: payload.referenceModelCode || '',
      reference_model_name: payload.referenceModelName || '',
      selected_color: payload.selectedColor || '',
      bag_type: payload.bagType || '',
      material: payload.material || '',
      size_spec: payload.sizeSpec || '',
      colors_requested: payload.colorsRequested || '',
      logo_branding: payload.logoBranding || '',
      target_price: payload.targetPrice || '',
      destination_market: payload.destinationMarket || '',
      quantity: payload.quantity,
      modification_notes: payload.modificationNotes || '',
      message: payload.message || '',
      created_at: now,
      updated_at: now,
    })
    .select('*')
    .single();

  if (error) throw new Error(error.message);

  const savedAttachments: QuoteAttachment[] = [];
  if (payload.attachments.length > 0) {
    const rowsToInsert = payload.attachments.map((att) => ({
      id: `att-${crypto.randomUUID().slice(0, 10)}`,
      quote_id: id,
      original_name: att.originalName,
      stored_name: att.storedName,
      mime_type: att.mimeType,
      size_bytes: att.sizeBytes,
      created_at: now,
    }));
    const { data: attData, error: attErr } = await client
      .from('quote_attachments')
      .insert(rowsToInsert)
      .select('*');
    if (attErr) throw new Error(attErr.message);
    for (const r of (attData || []) as Record<string, unknown>[]) {
      savedAttachments.push(mapAttachment(r));
    }
  }

  return mapQuote(data as Record<string, unknown>, savedAttachments, []);
}

export async function listQuotesSupabase(): Promise<QuoteRequestRecord[]> {
  const client = getSupabaseAdmin();
  if (!client) throw new Error('Supabase is not configured');

  const [quotesRes, attRes, repliesRes] = await Promise.all([
    client.from('quote_requests').select('*').order('created_at', { ascending: false }),
    client.from('quote_attachments').select('*').order('created_at', { ascending: true }),
    client.from('quote_replies').select('*').order('created_at', { ascending: false }),
  ]);

  if (quotesRes.error) throw new Error(quotesRes.error.message);
  if (attRes.error) throw new Error(attRes.error.message);
  if (repliesRes.error) throw new Error(repliesRes.error.message);

  const attByQuote = new Map<string, QuoteAttachment[]>();
  for (const row of (attRes.data || []) as Record<string, unknown>[]) {
    const att = mapAttachment(row);
    const list = attByQuote.get(att.quoteId) || [];
    list.push(att);
    attByQuote.set(att.quoteId, list);
  }

  const repliesByQuote = new Map<string, QuoteReplyRecord[]>();
  for (const row of (repliesRes.data || []) as Record<string, unknown>[]) {
    const rep = mapReply(row);
    const list = repliesByQuote.get(rep.quoteId) || [];
    list.push(rep);
    repliesByQuote.set(rep.quoteId, list);
  }

  return ((quotesRes.data || []) as Record<string, unknown>[]).map((row) => {
    const id = String(row.id);
    return mapQuote(row, attByQuote.get(id) || [], repliesByQuote.get(id) || []);
  });
}

export async function getQuoteByIdSupabase(id: string): Promise<QuoteRequestRecord | null> {
  const client = getSupabaseAdmin();
  if (!client) throw new Error('Supabase is not configured');

  const { data, error } = await client
    .from('quote_requests')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error) throw new Error(error.message);
  if (!data) return null;

  const [attRes, repliesRes] = await Promise.all([
    client.from('quote_attachments').select('*').eq('quote_id', id).order('created_at', { ascending: true }),
    client.from('quote_replies').select('*').eq('quote_id', id).order('created_at', { ascending: false }),
  ]);

  return mapQuote(
    data as Record<string, unknown>,
    ((attRes.data || []) as Record<string, unknown>[]).map(mapAttachment),
    ((repliesRes.data || []) as Record<string, unknown>[]).map(mapReply)
  );
}

export async function updateQuoteStatusSupabase(
  id: string,
  status: QuoteStatus
): Promise<QuoteRequestRecord | null> {
  const client = getSupabaseAdmin();
  if (!client) throw new Error('Supabase is not configured');

  const { error } = await client
    .from('quote_requests')
    .update({ status, updated_at: new Date().toISOString() })
    .eq('id', id);

  if (error) throw new Error(error.message);
  return getQuoteByIdSupabase(id);
}

export async function addQuoteReplySupabase(
  payload: CreateQuoteReplyPayload
): Promise<QuoteRequestRecord | null> {
  const client = getSupabaseAdmin();
  if (!client) throw new Error('Supabase is not configured');

  const now = new Date().toISOString();
  const { error: repErr } = await client.from('quote_replies').insert({
    id: `rep-${crypto.randomUUID().slice(0, 10)}`,
    quote_id: payload.quoteId,
    line_items_json: JSON.stringify(payload.lineItems),
    subtotal_usd: payload.subtotalUsd,
    moq: payload.moq,
    sample_cost: payload.sampleCost,
    sample_lead_time: payload.sampleLeadTime,
    production_lead_time: payload.productionLeadTime,
    shipping_options: payload.shippingOptions,
    message: payload.message,
    sent_via_email: payload.sentViaEmail,
    email_status: payload.emailStatus,
    created_at: now,
  });

  if (repErr) throw new Error(repErr.message);

  const { error: upErr } = await client
    .from('quote_requests')
    .update({ status: 'Quote Sent', updated_at: now })
    .eq('id', payload.quoteId);

  if (upErr) throw new Error(upErr.message);
  return getQuoteByIdSupabase(payload.quoteId);
}

export async function deleteQuoteSupabase(id: string): Promise<boolean> {
  const client = getSupabaseAdmin();
  if (!client) throw new Error('Supabase is not configured');

  await client.from('quote_attachments').delete().eq('quote_id', id);
  await client.from('quote_replies').delete().eq('quote_id', id);
  const { error } = await client.from('quote_requests').delete().eq('id', id);
  if (error) throw new Error(error.message);
  return true;
}

export async function createContactInquirySupabase(
  payload: CreateContactPayload
): Promise<ContactInquiryRecord> {
  const client = getSupabaseAdmin();
  if (!client) throw new Error('Supabase is not configured');

  const id = `inq-${crypto.randomUUID().slice(0, 12)}`;
  const now = new Date().toISOString();

  const { error } = await client.from('contact_inquiries').insert({
    id,
    name: payload.name,
    email: payload.email,
    whatsapp: payload.whatsapp,
    company: payload.company || '',
    subject: payload.subject,
    message: payload.message,
    language: payload.language,
    created_at: now,
  });

  if (error) throw new Error(error.message);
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

export async function listContactInquiriesSupabase(): Promise<ContactInquiryRecord[]> {
  const client = getSupabaseAdmin();
  if (!client) throw new Error('Supabase is not configured');

  const { data, error } = await client
    .from('contact_inquiries')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message);
  return ((data || []) as Record<string, unknown>[]).map((r) => ({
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

export async function deleteContactInquirySupabase(id: string): Promise<boolean> {
  const client = getSupabaseAdmin();
  if (!client) throw new Error('Supabase is not configured');

  const { error } = await client.from('contact_inquiries').delete().eq('id', id);
  if (error) throw new Error(error.message);
  return true;
}

export async function insertEmailLogSupabase(
  log: Omit<EmailLogRecord, 'id' | 'createdAt'>
): Promise<EmailLogRecord> {
  const client = getSupabaseAdmin();
  if (!client) throw new Error('Supabase is not configured');

  const id = `mail-${crypto.randomUUID().slice(0, 10)}`;
  const now = new Date().toISOString();

  const { error } = await client.from('email_logs').insert({
    id,
    recipient: log.recipient,
    subject: log.subject,
    body_preview: log.bodyPreview,
    delivery_mode: log.deliveryMode,
    status: log.status,
    created_at: now,
  });

  if (error) throw new Error(error.message);
  return { id, ...log, createdAt: now };
}

export async function listEmailLogsSupabase(limit = 50): Promise<EmailLogRecord[]> {
  const client = getSupabaseAdmin();
  if (!client) throw new Error('Supabase is not configured');

  const { data, error } = await client
    .from('email_logs')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) throw new Error(error.message);
  return ((data || []) as Record<string, unknown>[]).map((r) => ({
    id: String(r.id),
    recipient: String(r.recipient),
    subject: String(r.subject),
    bodyPreview: String(r.body_preview),
    deliveryMode: String(r.delivery_mode) === 'smtp' ? 'smtp' : 'logged_only',
    status: String(r.status),
    createdAt: String(r.created_at),
  }));
}

export async function getAttachmentByStoredNameSupabase(
  storedName: string
): Promise<QuoteAttachment | null> {
  const client = getSupabaseAdmin();
  if (!client) throw new Error('Supabase is not configured');

  const { data, error } = await client
    .from('quote_attachments')
    .select('*')
    .eq('stored_name', storedName)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data ? mapAttachment(data as Record<string, unknown>) : null;
}

export async function uploadStorageObjectSupabase(
  storedName: string,
  buffer: Buffer,
  contentType: string
): Promise<void> {
  const client = getSupabaseAdmin();
  if (!client) throw new Error('Supabase is not configured');

  const bucket = getSupabaseBucketName();
  const { error } = await client.storage.from(bucket).upload(storedName, buffer, {
    contentType,
    upsert: true,
  });

  if (error) throw new Error(error.message);
}

export async function downloadStorageObjectSupabase(storedName: string): Promise<Buffer | null> {
  const client = getSupabaseAdmin();
  if (!client) return null;

  const bucket = getSupabaseBucketName();
  const { data, error } = await client.storage.from(bucket).download(storedName);
  if (error || !data) return null;
  const arr = await data.arrayBuffer();
  return Buffer.from(arr);
}
