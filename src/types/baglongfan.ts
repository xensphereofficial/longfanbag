export type LanguageCode =
  | 'en'
  | 'zh'
  | 'hi'
  | 'ur'
  | 'fa'
  | 'ar'
  | 'es'
  | 'de'
  | 'fr'
  | 'id'
  | 'th'
  | 'ms'
  | 'ru';

export type QuoteType = 'reference' | 'custom' | 'upload';

export type QuoteStatus = 'New' | 'Quote Sent' | 'Confirmed' | 'In Production';

export type StockStatus = 'in_stock' | 'low_stock' | 'made_to_order' | 'out_of_stock';

export type ProductCategoryGroup = 'backpacks' | 'totes' | 'travel' | 'custom';

export type DisplayCurrency = 'USD' | 'CNY';

export interface ProductColorSwatch {
  id: string;
  name: string;
  hex: string;
  borderHex?: string;
  inStock?: boolean;
}

export interface ReferenceProduct {
  id: string;
  modelCode: string;
  nameKey: string;
  defaultName: string;
  dimensions: string;
  startingPriceUsd: number;
  priceMaxUsd?: number;
  imageUrl: string;
  galleryImages?: string[];
  colors: ProductColorSwatch[];
  categoryKey: string;
  categoryGroup?: ProductCategoryGroup;
  categoryLabel?: string;
  notesKey: string;
  description?: string;
  stockStatus?: StockStatus;
  stockQuantity?: number;
  typicalMaterials?: string;
  brandingMethods?: string;
  packagingOptions?: string;
  useCase?: string;
  moqNote?: string;
  sampleLeadTime?: string;
  productionLeadTime?: string;
  tradeTerms?: string;
  hsCode?: string;
  weightGrams?: number;
  isFeatured?: boolean;
  isActive?: boolean;
  sortOrder?: number;
  updatedAt?: string;
}

export interface QuoteAttachment {
  id: string;
  quoteId: string;
  originalName: string;
  storedName: string;
  mimeType: string;
  sizeBytes: number;
  createdAt: string;
}

export interface QuoteLineItem {
  description: string;
  quantity: number;
  unitPriceUsd: number;
}

export interface QuoteReplyRecord {
  id: string;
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
  createdAt: string;
}

export interface QuoteRequestRecord {
  id: string;
  referenceCode: string;
  type: QuoteType;
  status: QuoteStatus;
  language: LanguageCode;
  customerName: string;
  whatsapp: string;
  email: string;
  companyName?: string;
  // Flow C (Reference)
  referenceModelCode?: string;
  referenceModelName?: string;
  selectedColor?: string;
  // Flow A (Custom)
  bagType?: string;
  material?: string;
  sizeSpec?: string;
  colorsRequested?: string;
  logoBranding?: string;
  targetPrice?: string;
  destinationMarket?: string;
  // Shared / Flow B (Upload)
  quantity: string;
  modificationNotes?: string;
  message?: string;
  createdAt: string;
  updatedAt: string;
  attachments: QuoteAttachment[];
  replies: QuoteReplyRecord[];
}

export interface ContactInquiryRecord {
  id: string;
  name: string;
  email: string;
  whatsapp: string;
  company?: string;
  subject: string;
  message: string;
  language: LanguageCode;
  createdAt: string;
}

export interface EmailLogRecord {
  id: string;
  recipient: string;
  subject: string;
  bodyPreview: string;
  deliveryMode: 'smtp' | 'logged_only';
  status: string;
  createdAt: string;
}

export interface SiteContactSettings {
  companyName?: string;
  officeAddress: string;
  phone: string;
  email: string;
  whatsappNumber: string;
  wechatId?: string;
  businessHours: string;
  whatsappGreeting?: string;
  announcementBar?: string;
  instagramUrl?: string;
  linkedinUrl?: string;
  facebookUrl?: string;
  youtubeUrl?: string;
  defaultLanguage?: LanguageCode;
  enabledLanguages?: LanguageCode[];
  updatedAt?: string;
}
