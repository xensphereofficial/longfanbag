-- Baglongfan B2B Bag Sourcing Database Schema (Supabase / PostgreSQL)
-- Run this SQL in your Supabase SQL Editor to persist products, quotes, inquiries & settings in Supabase.

CREATE TABLE IF NOT EXISTS admin_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY,
  model_code TEXT NOT NULL UNIQUE,
  name_key TEXT NOT NULL DEFAULT '',
  default_name TEXT NOT NULL,
  dimensions TEXT NOT NULL DEFAULT '',
  starting_price_usd DOUBLE PRECISION NOT NULL DEFAULT 1.0,
  price_max_usd DOUBLE PRECISION,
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
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 100,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_products_active_sort ON products (is_active, sort_order, model_code);

CREATE TABLE IF NOT EXISTS quote_requests (
  id TEXT PRIMARY KEY,
  reference_code TEXT NOT NULL UNIQUE,
  type TEXT NOT NULL CHECK (type IN ('reference', 'custom', 'upload')),
  status TEXT NOT NULL DEFAULT 'New' CHECK (status IN ('New', 'Quote Sent', 'Confirmed', 'In Production')),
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
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_quote_requests_created ON quote_requests (created_at DESC);

CREATE TABLE IF NOT EXISTS quote_attachments (
  id TEXT PRIMARY KEY,
  quote_id TEXT NOT NULL REFERENCES quote_requests(id) ON DELETE CASCADE,
  original_name TEXT NOT NULL,
  stored_name TEXT NOT NULL UNIQUE,
  mime_type TEXT NOT NULL,
  size_bytes BIGINT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_quote_attachments_quote ON quote_attachments (quote_id);

CREATE TABLE IF NOT EXISTS quote_replies (
  id TEXT PRIMARY KEY,
  quote_id TEXT NOT NULL REFERENCES quote_requests(id) ON DELETE CASCADE,
  line_items_json TEXT NOT NULL DEFAULT '[]',
  subtotal_usd DOUBLE PRECISION NOT NULL DEFAULT 0,
  moq TEXT NOT NULL DEFAULT '',
  sample_cost TEXT NOT NULL DEFAULT '',
  sample_lead_time TEXT NOT NULL DEFAULT '',
  production_lead_time TEXT NOT NULL DEFAULT '',
  shipping_options TEXT NOT NULL DEFAULT '',
  message TEXT NOT NULL DEFAULT '',
  sent_via_email BOOLEAN NOT NULL DEFAULT FALSE,
  email_status TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_quote_replies_quote ON quote_replies (quote_id, created_at DESC);

CREATE TABLE IF NOT EXISTS contact_inquiries (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  whatsapp TEXT NOT NULL DEFAULT '',
  company TEXT NOT NULL DEFAULT '',
  subject TEXT NOT NULL DEFAULT '',
  message TEXT NOT NULL,
  language TEXT NOT NULL DEFAULT 'en',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_contact_inquiries_created ON contact_inquiries (created_at DESC);

CREATE TABLE IF NOT EXISTS email_logs (
  id TEXT PRIMARY KEY,
  recipient TEXT NOT NULL,
  subject TEXT NOT NULL,
  body_preview TEXT NOT NULL,
  delivery_mode TEXT NOT NULL,
  status TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_email_logs_created ON email_logs (created_at DESC);
