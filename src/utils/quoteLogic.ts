import type { QuoteLineItem, QuoteStatus } from '../types/baglongfan.js';

export const VALID_QUOTE_STATUSES: QuoteStatus[] = [
  'New',
  'Quote Sent',
  'Confirmed',
  'In Production',
];

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function normalizeQuoteStatus(raw: string): QuoteStatus | null {
  const clean = raw.trim().toLowerCase();
  const match = VALID_QUOTE_STATUSES.find((s) => s.toLowerCase() === clean);
  return match ?? null;
}

export function isValidMetaPixelId(raw: string): boolean {
  return /^\d{8,20}$/.test(raw.trim());
}

export function generateReferenceCode(now: Date = new Date()): string {
  const yyyy = now.getUTCFullYear();
  const mm = String(now.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(now.getUTCDate()).padStart(2, '0');
  const rand = String(Math.floor(1000 + Math.random() * 9000));
  return `BLF-${yyyy}${mm}${dd}-${rand}`;
}

export function buildWhatsAppUrl(rawPhone: string, text: string): string {
  const digits = rawPhone.replace(/[^\d]/g, '');
  const encoded = encodeURIComponent(text);
  if (!digits) {
    return `https://wa.me/?text=${encoded}`;
  }
  return `https://wa.me/${digits}?text=${encoded}`;
}

export interface QuoteValidationInput {
  type: string;
  customerName: string;
  whatsapp: string;
  email: string;
  quantity: string;
  referenceModelCode?: string;
  selectedColor?: string;
  bagType?: string;
  modificationNotes?: string;
  attachmentCount?: number;
}

export function validateQuoteInput(input: QuoteValidationInput): {
  valid: boolean;
  errors: Record<string, string>;
} {
  const errors: Record<string, string> = {};

  if (!['reference', 'custom', 'upload'].includes(input.type)) {
    errors.type = 'Please select a valid quote request type.';
  }

  if (input.customerName.trim().length < 2) {
    errors.customerName = 'Please enter your full name.';
  }

  const waDigits = input.whatsapp.replace(/[^\d]/g, '');
  if (waDigits.length < 7 || waDigits.length > 18) {
    errors.whatsapp = 'Please enter a valid WhatsApp number with country code.';
  }

  if (!EMAIL_REGEX.test(input.email.trim())) {
    errors.email = 'Please enter a valid business email address.';
  }

  if (input.quantity.trim().length < 1) {
    errors.quantity = 'Please enter your estimated order quantity.';
  }

  if (input.type === 'reference') {
    if (!input.referenceModelCode?.trim()) {
      errors.referenceModelCode = 'Please choose a reference bag model.';
    }
    if (!input.selectedColor?.trim()) {
      errors.selectedColor = 'Please choose a preferred colour.';
    }
  } else if (input.type === 'custom') {
    if ((input.bagType || '').trim().length < 2) {
      errors.bagType = 'Please specify the type of custom bag you want to source.';
    }
  } else if (input.type === 'upload') {
    const hasFiles = (input.attachmentCount ?? 0) > 0;
    const hasNotes = (input.modificationNotes || '').trim().length >= 5;
    if (!hasFiles && !hasNotes) {
      errors.attachments = 'Upload at least one reference image/PDF or describe your style notes.';
    }
  }

  return { valid: Object.keys(errors).length === 0, errors };
}

export function validateContactInput(input: {
  name: string;
  email: string;
  whatsapp?: string;
  subject?: string;
  message: string;
}): { valid: boolean; errors: Record<string, string> } {
  const errors: Record<string, string> = {};
  if (input.name.trim().length < 2) {
    errors.name = 'Please enter your name.';
  }
  if (!EMAIL_REGEX.test(input.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }
  if (input.whatsapp && input.whatsapp.trim().length > 0) {
    const waDigits = input.whatsapp.replace(/[^\d]/g, '');
    if (waDigits.length < 7 || waDigits.length > 18) {
      errors.whatsapp = 'Please enter a valid WhatsApp number with country code.';
    }
  }
  if (
    input.subject !== undefined &&
    input.subject.trim().length > 0 &&
    input.subject.trim().length < 2
  ) {
    errors.subject = 'Please enter a valid subject.';
  }
  if (input.message.trim().length < 8) {
    errors.message = 'Please enter a message (at least 8 characters).';
  }
  return { valid: Object.keys(errors).length === 0, errors };
}

export function calculateQuoteTotals(rawItems: Array<Partial<QuoteLineItem>>): {
  validItems: QuoteLineItem[];
  lineTotals: number[];
  subtotalUsd: number;
} {
  let subtotalCents = 0;
  const validItems: QuoteLineItem[] = [];
  const lineTotals: number[] = [];

  for (const raw of rawItems) {
    const description = String(raw?.description || '').trim();
    const quantity = Number(raw?.quantity);
    const unitPriceUsd = Number(raw?.unitPriceUsd);
    const safeQty = Number.isFinite(quantity) && quantity > 0 ? Math.round(quantity) : 0;
    const safeUnit = Number.isFinite(unitPriceUsd) && unitPriceUsd >= 0 ? unitPriceUsd : 0;
    const unitCents = Math.round(safeUnit * 100);
    const totalCents = Math.round(safeQty * unitCents);
    const lineTotal = totalCents / 100;
    lineTotals.push(lineTotal);

    if (description.length > 0 && safeQty > 0 && safeUnit > 0) {
      subtotalCents += totalCents;
      validItems.push({
        description,
        quantity: safeQty,
        unitPriceUsd: unitCents / 100,
      });
    }
  }

  return { validItems, lineTotals, subtotalUsd: subtotalCents / 100 };
}

export function formatOwnerQuoteReplyForWhatsApp(input: {
  referenceCode: string;
  customerName: string;
  lineItems: QuoteLineItem[];
  moq?: string;
  sampleCost?: string;
  sampleLeadTime?: string;
  productionLeadTime?: string;
  shippingOptions?: string;
  message?: string;
}): string {
  const totals = calculateQuoteTotals(input.lineItems);
  const lines: string[] = [
    `Hello ${input.customerName},`,
    `Here is your Baglongfan wholesale quote for ${input.referenceCode}:`,
    '',
  ];

  input.lineItems.forEach((item, idx) => {
    if (!item.description.trim() && item.unitPriceUsd <= 0) return;
    const rowTotal = totals.lineTotals[idx] ?? 0;
    lines.push(
      `• ${item.description || 'Bag Item'} — ${item.quantity} pcs × $${item.unitPriceUsd.toFixed(
        2
      )} = $${rowTotal.toFixed(2)} USD`
    );
  });

  if (totals.subtotalUsd > 0) {
    lines.push(`Estimated Subtotal: $${totals.subtotalUsd.toFixed(2)} USD`);
  }
  if (input.moq?.trim()) lines.push(`MOQ: ${input.moq.trim()}`);
  if (input.sampleCost?.trim()) lines.push(`Sample Cost: ${input.sampleCost.trim()}`);
  if (input.sampleLeadTime?.trim()) lines.push(`Sample Lead Time: ${input.sampleLeadTime.trim()}`);
  if (input.productionLeadTime?.trim()) {
    lines.push(`Bulk Production: ${input.productionLeadTime.trim()}`);
  }
  if (input.shippingOptions?.trim()) lines.push(`Shipping: ${input.shippingOptions.trim()}`);
  if (input.message?.trim()) {
    lines.push('', input.message.trim());
  }

  lines.push('', 'Reply here on WhatsApp whenever you are ready to confirm sampling or production.');
  return lines.join('\n');
}
