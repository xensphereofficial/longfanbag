import path from 'path';
import crypto from 'crypto';
import express, { type Express, type NextFunction, type Request, type Response } from 'express';
import multer from 'multer';
import { SOURCING_GUIDES } from '../src/data/editorial.js';
import type {
  LanguageCode,
  ProductColorSwatch,
  QuoteLineItem,
  QuoteType,
} from '../src/types/baglongfan.js';
import { validateProductPayload } from '../src/utils/productLogic.js';
import {
  calculateQuoteTotals,
  formatOwnerQuoteReplyForWhatsApp,
  generateReferenceCode,
  normalizeQuoteStatus,
  validateContactInput,
  validateQuoteInput,
} from '../src/utils/quoteLogic.js';
import { sanitizeSiteSettings } from '../src/utils/siteSettings.js';
import {
  hashPassword,
  signAdminToken,
  verifyAdminToken,
  verifyEnvPasscode,
  verifyPasswordHash,
} from './auth.js';
import { DEFAULT_OWNER_EMAIL, dispatchEmailNotification, isSmtpConfigured } from './email.js';
import { streamReferenceCatalogPdf } from './pdfCatalog.js';
import { repo } from './repository.js';
import {
  applySecurityHeaders,
  createRateLimiter,
  detectSafeImageBuffer,
  detectSafePdfBuffer,
  detectSafeQuoteFileBuffer,
  getContentTypeForMediaExt,
} from './security.js';

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const ALLOWED_IMAGE_EXTS = new Set([
  '.jpg',
  '.jpeg',
  '.jfif',
  '.png',
  '.webp',
  '.gif',
  '.avif',
  '.bmp',
  '.heic',
  '.heif',
]);
const ALLOWED_IMAGE_MIMES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/pjpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif',
  'image/bmp',
  'image/x-ms-bmp',
  'image/heic',
  'image/heif',
  'application/octet-stream',
]);
const ALLOWED_QUOTE_EXTS = new Set([...ALLOWED_IMAGE_EXTS, '.pdf']);
const ALLOWED_QUOTE_MIMES = new Set([...ALLOWED_IMAGE_MIMES, 'application/pdf']);
const SAFE_STORED_NAME_REGEX = /^[a-zA-Z0-9._-]{4,140}$/;

const authRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 12,
  message: 'Too many sign-in attempts. Please wait 15 minutes and try again.',
});

const publicFormRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: 'Too many submissions in a short period. Please wait a few minutes and try again.',
});

const mediaUploadRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 80,
  message: 'Upload rate limit reached. Please wait a few minutes and try again.',
});

const quoteUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 12 * 1024 * 1024, files: 5 },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    const mime = (file.mimetype || '').toLowerCase();
    if (mime === 'image/svg+xml' || ext === '.svg') {
      cb(new Error('SVG files are blocked for security. Please upload PNG, JPG, WEBP, or PDF.'));
      return;
    }
    if (ALLOWED_QUOTE_EXTS.has(ext) || ALLOWED_QUOTE_MIMES.has(mime)) {
      cb(null, true);
    } else {
      cb(
        new Error(
          'Only JPG, PNG, WEBP, GIF, AVIF, BMP, HEIC, and PDF files (up to 12 MB each) are allowed.'
        )
      );
    }
  },
});

const productImageUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 12 * 1024 * 1024, files: 10 },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    const mime = (file.mimetype || '').toLowerCase();
    if (mime === 'image/svg+xml' || ext === '.svg') {
      cb(new Error('SVG files are blocked for security. Please upload PNG, JPG, or WEBP photos.'));
      return;
    }
    if (ALLOWED_IMAGE_EXTS.has(ext) || ALLOWED_IMAGE_MIMES.has(mime)) {
      cb(null, true);
    } else {
      cb(
        new Error(
          'Only PNG, JPG, JPEG, WEBP, GIF, AVIF, BMP, or HEIC product photos (up to 12 MB) are allowed.'
        )
      );
    }
  },
});

const catalogPdfUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 25 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    const mime = (file.mimetype || '').toLowerCase();
    if (ext === '.pdf' || mime === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF catalog files (.pdf, up to 25 MB) are allowed.'));
    }
  },
});

function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  return header.slice(7).trim();
}

function requireAdminAuth(req: Request, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  if (!verifyAdminToken(token)) {
    res.status(401).json({ error: 'Owner authentication required.' });
    return;
  }
  next();
}

const VALID_SERVER_LANGUAGES = new Set<LanguageCode>([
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
]);

function sanitizeLanguage(raw: unknown): LanguageCode {
  const val = String(raw || 'en').trim().toLowerCase() as LanguageCode;
  return VALID_SERVER_LANGUAGES.has(val) ? val : 'en';
}

function parseProductBody(body: Record<string, unknown>) {
  const rawColors = Array.isArray(body.colors) ? body.colors : [];
  const colors: ProductColorSwatch[] = rawColors
    .map((c, idx) => {
      const obj = (c || {}) as Record<string, unknown>;
      const name = String(obj.name || '').trim();
      const hex = String(obj.hex || '').trim();
      const id =
        String(obj.id || '').trim() ||
        `${name.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'color'}-${idx + 1}`;
      const borderHex = String(obj.borderHex || '').trim() || undefined;
      return { id, name, hex, borderHex };
    })
    .filter((c) => c.name || c.hex);

  const rawMax = body.priceMaxUsd;
  const priceMaxUsd =
    rawMax !== undefined && rawMax !== null && String(rawMax).trim() !== ''
      ? Number(rawMax)
      : null;

  const rawGallery = Array.isArray(body.galleryImages)
    ? body.galleryImages.map((u) => String(u || '').trim()).filter(Boolean)
    : [];
  const explicitImageUrl = String(body.imageUrl || '').trim();
  const seenGallery = new Set<string>();
  const galleryImages: string[] = [];
  for (const url of [explicitImageUrl, ...rawGallery]) {
    if (!url || seenGallery.has(url)) continue;
    seenGallery.add(url);
    galleryImages.push(url);
  }
  const primaryImageUrl = explicitImageUrl || galleryImages[0] || '';

  return {
    modelCode: String(body.modelCode || '').trim().toUpperCase(),
    defaultName: String(body.defaultName || '').trim(),
    dimensions: String(body.dimensions || '').trim(),
    startingPriceUsd: Number(body.startingPriceUsd),
    priceMaxUsd,
    imageUrl: primaryImageUrl,
    galleryImages,
    colors,
    description: String(body.description || '').trim(),
    typicalMaterials: String(body.typicalMaterials || '').trim(),
    brandingMethods: String(body.brandingMethods || '').trim(),
    packagingOptions: String(body.packagingOptions || '').trim(),
    useCase: String(body.useCase || '').trim(),
    moqNote: String(body.moqNote || '').trim(),
    isActive: body.isActive !== undefined ? Boolean(body.isActive) : true,
    sortOrder:
      typeof body.sortOrder === 'number' && Number.isFinite(body.sortOrder)
        ? body.sortOrder
        : Number.isFinite(Number(body.sortOrder)) && String(body.sortOrder || '').trim() !== ''
          ? Number(body.sortOrder)
          : 100,
  };
}

export function createApiApp(): Express {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.use(applySecurityHeaders);
  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true, limit: '2mb' }));

  // Serve curated studio images consistently in dev and production
  app.use(
    '/src/assets/images',
    express.static(path.resolve(process.cwd(), 'src/assets/images'), {
      maxAge: '7d',
    })
  );

  // Resolve canonical base URL for SEO endpoints (sitemap.xml & robots.txt)
  const resolvePublicBaseUrl = (req: Request): string => {
    const envUrl = (process.env.APP_URL || process.env.VITE_SITE_URL || '').trim();
    if (envUrl && envUrl !== 'MY_APP_URL') {
      const normalized = /^https?:\/\//i.test(envUrl) ? envUrl : `https://${envUrl}`;
      return normalized.replace(/\/+$/, '');
    }
    const host = req.get('host');
    if (host && !host.startsWith('localhost') && !host.startsWith('127.0.0.1')) {
      const proto = req.headers['x-forwarded-proto'] === 'http' ? 'http' : 'https';
      return `${proto}://${host}`;
    }
    return 'https://baglongfan.com';
  };

  // Dynamic robots.txt
  app.get('/robots.txt', (req, res) => {
    const baseUrl = resolvePublicBaseUrl(req);
    res.type('text/plain').send(
      [
        '# Baglongfan — Global B2B Wholesale Bag Sourcing Partner (Guangzhou, China)',
        `# ${baseUrl}`,
        '',
        'User-agent: *',
        'Allow: /',
        'Disallow: /admin',
        'Disallow: /admin/',
        'Disallow: /api/admin/',
        '',
        'Allow: /products',
        'Allow: /products/',
        'Allow: /why-us',
        'Allow: /process',
        'Allow: /resources',
        'Allow: /resources/',
        'Allow: /faq',
        'Allow: /contact',
        'Allow: /quote',
        'Allow: /src/assets/images/',
        'Allow: /assets/',
        '',
        `Sitemap: ${baseUrl}/sitemap.xml`,
        '',
      ].join('\n')
    );
  });

  // Dynamic sitemap.xml backed by live published products (Supabase or SQLite)
  const handleSitemap = async (req: Request, res: Response) => {
    try {
      const baseUrl = resolvePublicBaseUrl(req);
      const today = new Date().toISOString().slice(0, 10);
      const products = await repo.listProducts(false);

      const toAbs = (u: string): string => {
        if (!u) return '';
        if (/^https?:\/\//i.test(u)) return u;
        return `${baseUrl}${u.startsWith('/') ? u : `/${u}`}`;
      };

      const staticUrls: Array<{ loc: string; changefreq: string; priority: string; image?: { loc: string; title: string } }> = [
        {
          loc: `${baseUrl}/`,
          changefreq: 'weekly',
          priority: '1.0',
          image: {
            loc: `${baseUrl}/src/assets/images/hero_travertine_bags_panoramic_1795420958163.jpg`,
            title: 'Baglongfan Wholesale Bags from Guangzhou, China',
          },
        },
        { loc: `${baseUrl}/products`, changefreq: 'weekly', priority: '0.9' },
        { loc: `${baseUrl}/why-us`, changefreq: 'monthly', priority: '0.8' },
        { loc: `${baseUrl}/process`, changefreq: 'monthly', priority: '0.8' },
        { loc: `${baseUrl}/resources`, changefreq: 'weekly', priority: '0.8' },
        { loc: `${baseUrl}/faq`, changefreq: 'monthly', priority: '0.7' },
        { loc: `${baseUrl}/contact`, changefreq: 'monthly', priority: '0.8' },
        { loc: `${baseUrl}/quote?mode=custom`, changefreq: 'monthly', priority: '0.9' },
        { loc: `${baseUrl}/quote?mode=upload`, changefreq: 'monthly', priority: '0.7' },
      ];

      const guideUrls = SOURCING_GUIDES.map((g) => ({
        loc: `${baseUrl}/resources/${encodeURIComponent(g.slug)}`,
        changefreq: 'monthly',
        priority: '0.75',
        image: g.imageUrl ? { loc: toAbs(g.imageUrl), title: g.title } : undefined,
      }));

      const productUrls = products.map((p) => ({
        loc: `${baseUrl}/products/${encodeURIComponent(p.modelCode)}`,
        lastmod: (p.updatedAt || '').slice(0, 10) || today,
        changefreq: 'monthly',
        priority: '0.8',
        image: p.imageUrl
          ? { loc: toAbs(p.imageUrl), title: `${p.modelCode} ${p.defaultName} — Wholesale from China` }
          : undefined,
      }));

      const allEntries = [...staticUrls, ...guideUrls, ...productUrls];
      const urlNodes = allEntries
        .map((entry) => {
          const lastmod = 'lastmod' in entry && entry.lastmod ? entry.lastmod : today;
          const imgBlock = entry.image
            ? `\n    <image:image>\n      <image:loc>${escapeHtml(entry.image.loc)}</image:loc>\n      <image:title>${escapeHtml(entry.image.title)}</image:title>\n    </image:image>`
            : '';
          return `  <url>\n    <loc>${escapeHtml(entry.loc)}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>${entry.changefreq}</changefreq>\n    <priority>${entry.priority}</priority>${imgBlock}\n  </url>`;
        })
        .join('\n');

      const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"\n        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${urlNodes}\n</urlset>\n`;

      res.setHeader('Content-Type', 'application/xml; charset=utf-8');
      res.setHeader('Cache-Control', 'public, max-age=300');
      res.send(xml);
    } catch {
      res.status(500).type('text/plain').send('Failed to generate sitemap.');
    }
  };

  app.get('/sitemap.xml', handleSitemap);
  app.get('/api/sitemap.xml', handleSitemap);

  // Health diagnostics
  app.get('/api/health', async (_req, res) => {
    try {
      const [products, settings] = await Promise.all([
        repo.listProducts(false),
        repo.getSiteSettings(),
      ]);
      res.json({
        ok: true,
        storage: repo.getStorageMode(),
        publishedProducts: products.length,
        smtpConfigured: isSmtpConfigured(),
        hasOwnerContact: Boolean(settings.email || settings.whatsappNumber),
      });
    } catch (err) {
      res.status(500).json({
        ok: false,
        error: err instanceof Error ? err.message : 'Health check failed.',
      });
    }
  });

  // Public: live published products from database
  app.get('/api/products', async (_req, res) => {
    try {
      const products = await repo.listProducts(false);
      res.json({ products });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Failed to load products.',
      });
    }
  });

  // Public: serve uploaded product photos
  app.get('/api/media/:storedName', async (req, res) => {
    const storedName = String(req.params.storedName || '');
    if (!SAFE_STORED_NAME_REGEX.test(storedName) || storedName.includes('..')) {
      res.status(400).json({ error: 'Invalid media filename.' });
      return;
    }

    try {
      const buffer = await repo.readProductMedia(storedName);
      if (!buffer) {
        res.status(404).json({ error: 'Product image not found.' });
        return;
      }
      res.setHeader('Content-Type', getContentTypeForMediaExt(storedName));
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Content-Security-Policy', "default-src 'none'; sandbox");
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      res.send(buffer);
    } catch {
      res.status(500).json({ error: 'Unable to load product image.' });
    }
  });

  // Public: live business contact settings
  app.get('/api/site-settings', async (_req, res) => {
    try {
      const settings = await repo.getSiteSettings();
      res.json({ settings });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Failed to load site settings.',
      });
    }
  });

  // Public: serve uploaded custom PDF catalog if present, otherwise generate live PDF from published products
  app.get('/api/catalog.pdf', async (req, res) => {
    try {
      const customPdf = await repo.readCustomCatalogPdf();
      if (customPdf) {
        const safeDownloadName =
          customPdf.meta.originalName.replace(/[^\w.\-\s()]/g, '').trim() ||
          'Baglongfan-Catalog.pdf';
        const disposition = req.query.inline === '1' ? 'inline' : 'attachment';
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('X-Content-Type-Options', 'nosniff');
        res.setHeader('Content-Security-Policy', "default-src 'none'; sandbox");
        res.setHeader('Cache-Control', 'no-store');
        res.setHeader(
          'Content-Disposition',
          `${disposition}; filename="${safeDownloadName}"`
        );
        res.send(customPdf.buffer);
        return;
      }
      const products = await repo.listProducts(false);
      res.setHeader('Cache-Control', 'no-store');
      streamReferenceCatalogPdf(res, products);
    } catch {
      streamReferenceCatalogPdf(res);
    }
  });

  // Public: submit B2B quote request (Flows A, B, C) with optional file uploads
  app.post(
    '/api/quotes',
    publicFormRateLimiter,
    (req, res, next) => {
      quoteUpload.array('files', 5)(req, res, (err) => {
        if (err) {
          res.status(400).json({ error: err.message || 'File upload rejected.' });
          return;
        }
        next();
      });
    },
    async (req, res) => {
      const body = (req.body || {}) as Record<string, unknown>;
      const uploadedFiles = Array.isArray(req.files) ? (req.files as Express.Multer.File[]) : [];

      const type = String(body.type || '').trim();
      const customerName = String(body.customerName || '').trim();
      const whatsapp = String(body.whatsapp || '').trim();
      const email = String(body.email || '').trim();
      const companyName = String(body.companyName || '').trim();
      const quantity = String(body.quantity || '').trim();
      const referenceModelCode = String(body.referenceModelCode || '').trim();
      const referenceModelName = String(body.referenceModelName || '').trim();
      const selectedColor = String(body.selectedColor || '').trim();
      const bagType = String(body.bagType || '').trim();
      const material = String(body.material || '').trim();
      const sizeSpec = String(body.sizeSpec || '').trim();
      const colorsRequested = String(body.colorsRequested || '').trim();
      const logoBranding = String(body.logoBranding || '').trim();
      const targetPrice = String(body.targetPrice || '').trim();
      const destinationMarket = String(body.destinationMarket || '').trim();
      const modificationNotes = String(body.modificationNotes || '').trim();
      const message = String(body.message || '').trim();
      const language = sanitizeLanguage(body.language);

      const validation = validateQuoteInput({
        type,
        customerName,
        whatsapp,
        email,
        quantity,
        referenceModelCode,
        selectedColor,
        bagType,
        modificationNotes,
        attachmentCount: uploadedFiles.length,
      });

      if (!validation.valid) {
        res.status(400).json({
          error: 'Please check the highlighted quote request fields.',
          fieldErrors: validation.errors,
        });
        return;
      }

      try {
        const storedAttachments: Array<{
          originalName: string;
          storedName: string;
          mimeType: string;
          sizeBytes: number;
        }> = [];

        for (const file of uploadedFiles) {
          const verified = detectSafeQuoteFileBuffer(file.buffer);
          if (!verified) {
            res.status(400).json({
              error: `Unsupported or unsafe file "${path.basename(file.originalname || 'file')}". Please upload valid JPG, PNG, WEBP, GIF, AVIF, BMP, HEIC, or PDF files.`,
            });
            return;
          }
          const storedName = `qt-${Date.now()}-${crypto.randomBytes(6).toString('hex')}${verified.ext}`;
          await repo.storeAttachmentBuffer(storedName, file.buffer, verified.mimeType);
          storedAttachments.push({
            originalName: path.basename(file.originalname || storedName).slice(0, 180),
            storedName,
            mimeType: verified.mimeType,
            sizeBytes: file.size,
          });
        }

        const referenceCode = generateReferenceCode();
        const savedQuote = await repo.createQuote({
          referenceCode,
          type: type as QuoteType,
          language,
          customerName,
          whatsapp,
          email,
          companyName,
          referenceModelCode,
          referenceModelName,
          selectedColor,
          bagType,
          material,
          sizeSpec,
          colorsRequested,
          logoBranding,
          targetPrice,
          destinationMarket,
          quantity,
          modificationNotes,
          message,
          attachments: storedAttachments,
        });

        const settings = await repo.getSiteSettings();
        const ownerRecipient =
          settings.email.trim() || process.env.OWNER_EMAIL?.trim() || DEFAULT_OWNER_EMAIL;

        const lines = [
          `New B2B Wholesale Quote Request — Baglongfan`,
          `Reference: ${savedQuote.referenceCode}`,
          `Request Type: ${savedQuote.type}`,
          ``,
          `Buyer: ${savedQuote.customerName}${savedQuote.companyName ? ` (${savedQuote.companyName})` : ''}`,
          `WhatsApp: ${savedQuote.whatsapp}`,
          `Email: ${savedQuote.email}`,
          `Estimated Quantity: ${savedQuote.quantity}`,
        ];

        if (savedQuote.type === 'reference') {
          lines.push(
            `Reference Model: ${savedQuote.referenceModelCode} — ${savedQuote.referenceModelName}`,
            `Selected Colour: ${savedQuote.selectedColor}`
          );
        } else if (savedQuote.type === 'custom') {
          if (savedQuote.bagType) lines.push(`Bag Type: ${savedQuote.bagType}`);
          if (savedQuote.material) lines.push(`Material: ${savedQuote.material}`);
          if (savedQuote.sizeSpec) lines.push(`Size: ${savedQuote.sizeSpec}`);
          if (savedQuote.colorsRequested) lines.push(`Colours: ${savedQuote.colorsRequested}`);
          if (savedQuote.logoBranding) lines.push(`Logo / Branding: ${savedQuote.logoBranding}`);
          if (savedQuote.targetPrice) lines.push(`Target Price: ${savedQuote.targetPrice}`);
          if (savedQuote.destinationMarket) {
            lines.push(`Destination Market: ${savedQuote.destinationMarket}`);
          }
        }

        if (savedQuote.modificationNotes) {
          lines.push(``, `Modification / Style Notes:`, savedQuote.modificationNotes);
        }
        if (savedQuote.message) {
          lines.push(``, `Message:`, savedQuote.message);
        }
        if (storedAttachments.length > 0) {
          lines.push(
            ``,
            `Attachments (${storedAttachments.length}): ${storedAttachments
              .map((a) => a.originalName)
              .join(', ')}`
          );
        }

        const totalAttachmentBytes = uploadedFiles.reduce((sum, f) => sum + f.size, 0);
        const emailAttachments =
          totalAttachmentBytes <= 15 * 1024 * 1024
            ? uploadedFiles.map((f) => ({
                filename: path.basename(f.originalname || 'attachment').slice(0, 180),
                content: f.buffer,
                contentType: f.mimetype || 'application/octet-stream',
              }))
            : [];

        const htmlLines = lines
          .map((line) => (line ? `<p style="margin:4px 0;">${escapeHtml(line)}</p>` : '<br/>'))
          .join('');

        await dispatchEmailNotification({
          to: ownerRecipient,
          replyTo: savedQuote.email,
          subject: `[Baglongfan] New Quote Request ${savedQuote.referenceCode} — ${savedQuote.customerName}`,
          text: lines.join('\n'),
          html: `<div style="font-family:Arial,sans-serif;font-size:14px;color:#111;line-height:1.5;">${htmlLines}</div>`,
          attachments: emailAttachments,
        });

        res.status(201).json({
          referenceCode: savedQuote.referenceCode,
          quote: savedQuote,
        });
      } catch (err) {
        res.status(500).json({
          error: err instanceof Error ? err.message : 'Unable to submit quote request right now.',
        });
      }
    }
  );

  // Public: general contact inquiry
  app.post('/api/contact', publicFormRateLimiter, async (req, res) => {
    const body = (req.body || {}) as Record<string, unknown>;
    const name = String(body.name || '').trim();
    const email = String(body.email || '').trim();
    const whatsapp = String(body.whatsapp || '').trim();
    const company = String(body.company || '').trim();
    const subject = String(body.subject || '').trim() || 'Wholesale Sourcing Inquiry';
    const message = String(body.message || '').trim();
    const language = sanitizeLanguage(body.language);

    const validation = validateContactInput({ name, email, whatsapp, message });
    if (!validation.valid) {
      res.status(400).json({
        error: 'Please check the required contact fields.',
        fieldErrors: validation.errors,
      });
      return;
    }

    try {
      const inquiry = await repo.createContactInquiry({
        name,
        email,
        whatsapp,
        company,
        subject,
        message,
        language,
      });

      const settings = await repo.getSiteSettings();
      const ownerRecipient =
        settings.email.trim() || process.env.OWNER_EMAIL?.trim() || DEFAULT_OWNER_EMAIL;

      const contactLines = [
        `New Contact Inquiry — Baglongfan`,
        ``,
        `Name: ${name}${company ? ` (${company})` : ''}`,
        `Email: ${email}`,
        `WhatsApp: ${whatsapp || 'Not provided'}`,
        `Subject: ${subject}`,
        ``,
        `Message:`,
        message,
      ];

      const contactHtml = contactLines
        .map((line) => (line ? `<p style="margin:4px 0;">${escapeHtml(line)}</p>` : '<br/>'))
        .join('');

      await dispatchEmailNotification({
        to: ownerRecipient,
        replyTo: email,
        subject: `[Baglongfan] Contact Inquiry: ${subject} — ${name}`,
        text: contactLines.join('\n'),
        html: `<div style="font-family:Arial,sans-serif;font-size:14px;color:#111;line-height:1.5;">${contactHtml}</div>`,
      });

      res.status(201).json({ inquiry });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Could not save contact inquiry.',
      });
    }
  });

  // --- Owner Admin Auth ---

  app.get('/api/admin/auth-status', async (_req, res) => {
    try {
      const envPasscode = process.env.ADMIN_PASSCODE?.trim();
      const storedHash = await repo.getSetting('admin_password_hash');
      res.json({
        requiresSetup: !envPasscode && !storedHash,
        usingEnvPasscode: Boolean(envPasscode),
        storageMode: repo.getStorageMode(),
      });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Unable to check owner auth status.',
      });
    }
  });

  app.post('/api/admin/bootstrap', authRateLimiter, async (req, res) => {
    try {
      if (process.env.ADMIN_PASSCODE?.trim()) {
        res.status(409).json({
          error: 'Owner passcode is managed by server environment variables. Sign in directly.',
        });
        return;
      }

      const existing = await repo.getSetting('admin_password_hash');
      if (existing) {
        res.status(409).json({ error: 'Owner password is already configured. Please sign in.' });
        return;
      }

      const password = String((req.body as { password?: string }).password || '');
      if (password.trim().length < 8) {
        res.status(400).json({ error: 'Password must be at least 8 characters long.' });
        return;
      }

      await repo.setSetting('admin_password_hash', hashPassword(password));
      res.status(201).json({ token: signAdminToken() });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Unable to save owner password.',
      });
    }
  });

  app.post('/api/admin/login', authRateLimiter, async (req, res) => {
    try {
      const password = String((req.body as { password?: string }).password || '');
      if (!password) {
        res.status(400).json({ error: 'Enter your owner password.' });
        return;
      }

      const envPasscode = process.env.ADMIN_PASSCODE?.trim();
      if (envPasscode) {
        if (!verifyEnvPasscode(password, envPasscode)) {
          res.status(401).json({ error: 'Invalid owner password.' });
          return;
        }
        res.json({ token: signAdminToken() });
        return;
      }

      const storedHash = await repo.getSetting('admin_password_hash');
      if (!storedHash) {
        res.status(400).json({ error: 'Owner password has not been set yet.' });
        return;
      }

      if (!verifyPasswordHash(password, storedHash)) {
        res.status(401).json({ error: 'Invalid owner password.' });
        return;
      }

      res.json({ token: signAdminToken() });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Owner sign-in failed.',
      });
    }
  });

  // --- Protected Admin: Products Publishing & Media Upload ---

  app.get('/api/admin/products', requireAdminAuth, async (_req, res) => {
    try {
      const products = await repo.listProducts(true);
      res.json({ products, storageMode: repo.getStorageMode() });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Failed to load products.',
      });
    }
  });

  app.post(
    '/api/admin/products/upload-image',
    requireAdminAuth,
    mediaUploadRateLimiter,
    (req, res, next) => {
      productImageUpload.single('image')(req, res, (err) => {
        if (err) {
          res.status(400).json({ error: err.message || 'Product photo upload rejected.' });
          return;
        }
        next();
      });
    },
    async (req, res) => {
      const file = req.file;
      if (!file) {
        res.status(400).json({
          error: 'Please choose a valid PNG, JPG, JPEG, WEBP, GIF, AVIF, BMP, or HEIC product photo.',
        });
        return;
      }
      const verified = detectSafeImageBuffer(file.buffer);
      if (!verified) {
        res.status(400).json({
          error: 'Invalid or unsupported image format. Please upload PNG, JPG, JPEG, WEBP, GIF, AVIF, BMP, or HEIC.',
        });
        return;
      }
      try {
        const storedName = `prod-${Date.now()}-${crypto.randomBytes(6).toString('hex')}${verified.ext}`;
        const imageUrl = await repo.storeProductMedia(storedName, file.buffer, verified.mimeType);
        res.status(201).json({ imageUrl, storedName });
      } catch (err) {
        res.status(500).json({
          error: err instanceof Error ? err.message : 'Failed to save product photo.',
        });
      }
    }
  );

  app.post(
    '/api/admin/products/upload-images',
    requireAdminAuth,
    mediaUploadRateLimiter,
    (req, res, next) => {
      productImageUpload.array('images', 10)(req, res, (err) => {
        if (err) {
          res.status(400).json({ error: err.message || 'Product photos upload rejected.' });
          return;
        }
        next();
      });
    },
    async (req, res) => {
      const files = Array.isArray(req.files) ? (req.files as Express.Multer.File[]) : [];
      if (files.length === 0) {
        res.status(400).json({
          error: 'Please select at least one valid PNG, JPG, JPEG, WEBP, GIF, AVIF, BMP, or HEIC photo.',
        });
        return;
      }
      try {
        const imageUrls: string[] = [];
        for (const file of files) {
          const verified = detectSafeImageBuffer(file.buffer);
          if (!verified) {
            res.status(400).json({
              error: `Unsupported or invalid image file "${path.basename(file.originalname || 'photo')}".`,
            });
            return;
          }
          const storedName = `prod-${Date.now()}-${crypto.randomBytes(6).toString('hex')}${verified.ext}`;
          const imageUrl = await repo.storeProductMedia(storedName, file.buffer, verified.mimeType);
          imageUrls.push(imageUrl);
        }
        res.status(201).json({ imageUrls });
      } catch (err) {
        res.status(500).json({
          error: err instanceof Error ? err.message : 'Failed to save product photos.',
        });
      }
    }
  );

  // --- Protected Admin: Custom PDF Catalog Upload ---

  app.get('/api/admin/catalog-pdf', requireAdminAuth, async (_req, res) => {
    try {
      const catalog = await repo.getCustomCatalogPdfMeta();
      res.json({ catalog });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Failed to load PDF catalog status.',
      });
    }
  });

  app.post(
    '/api/admin/catalog-pdf',
    requireAdminAuth,
    mediaUploadRateLimiter,
    (req, res, next) => {
      catalogPdfUpload.single('file')(req, res, (err) => {
        if (err) {
          res.status(400).json({ error: err.message || 'PDF catalog upload rejected.' });
          return;
        }
        next();
      });
    },
    async (req, res) => {
      const file = req.file;
      if (!file || !file.buffer) {
        res.status(400).json({ error: 'Please select a PDF catalog file to upload.' });
        return;
      }

      const verified = detectSafePdfBuffer(file.buffer);
      if (!verified) {
        res.status(400).json({
          error: 'Invalid PDF file. Please upload a genuine .pdf document.',
        });
        return;
      }

      try {
        const cleanOriginalName =
          path
            .basename(file.originalname || 'Baglongfan-Catalog.pdf')
            .replace(/[\r\n"\\]/g, '')
            .trim()
            .slice(0, 140) || 'Baglongfan-Catalog.pdf';
        const catalog = await repo.saveCustomCatalogPdf(cleanOriginalName, file.buffer);
        res.status(201).json({ catalog });
      } catch (err) {
        res.status(500).json({
          error: err instanceof Error ? err.message : 'Failed to save PDF catalog.',
        });
      }
    }
  );

  app.delete('/api/admin/catalog-pdf', requireAdminAuth, async (_req, res) => {
    try {
      await repo.clearCustomCatalogPdf();
      res.json({ reverted: true });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Failed to remove custom PDF catalog.',
      });
    }
  });

  app.post('/api/admin/products', requireAdminAuth, async (req, res) => {
    const payload = parseProductBody((req.body || {}) as Record<string, unknown>);
    const validation = validateProductPayload(payload);
    if (!validation.valid) {
      res.status(400).json({
        error: 'Please check the highlighted product fields.',
        fieldErrors: validation.errors,
      });
      return;
    }

    try {
      const product = await repo.createProduct(payload);
      res.status(201).json({ product });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to create product.';
      const isUnique = msg.toLowerCase().includes('unique');
      res.status(isUnique ? 409 : 500).json({
        error: isUnique ? `Model code "${payload.modelCode}" already exists.` : msg,
      });
    }
  });

  app.put('/api/admin/products/:id', requireAdminAuth, async (req, res) => {
    const payload = parseProductBody((req.body || {}) as Record<string, unknown>);
    const validation = validateProductPayload(payload);
    if (!validation.valid) {
      res.status(400).json({
        error: 'Please check the highlighted product fields.',
        fieldErrors: validation.errors,
      });
      return;
    }

    try {
      const product = await repo.updateProduct(String(req.params.id), payload);
      if (!product) {
        res.status(404).json({ error: 'Product not found.' });
        return;
      }
      res.json({ product });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to update product.';
      const isUnique = msg.toLowerCase().includes('unique');
      res.status(isUnique ? 409 : 500).json({
        error: isUnique ? `Another product already uses model code "${payload.modelCode}".` : msg,
      });
    }
  });

  app.patch('/api/admin/products/:id/publish', requireAdminAuth, async (req, res) => {
    const isActive = Boolean((req.body as { isActive?: boolean }).isActive);
    try {
      const product = await repo.setProductPublished(String(req.params.id), isActive);
      if (!product) {
        res.status(404).json({ error: 'Product not found.' });
        return;
      }
      res.json({ product });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Failed to update publish status.',
      });
    }
  });

  app.delete('/api/admin/products/:id', requireAdminAuth, async (req, res) => {
    try {
      const deleted = await repo.deleteProduct(String(req.params.id));
      if (!deleted) {
        res.status(404).json({ error: 'Product not found.' });
        return;
      }
      res.json({ deleted: true });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Failed to delete product.',
      });
    }
  });

  // --- Protected Admin: Quote Requests ---

  app.get('/api/admin/quotes', requireAdminAuth, async (_req, res) => {
    try {
      const quotes = await repo.listQuotes();
      res.json({ quotes });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Failed to load quote requests.',
      });
    }
  });

  app.patch('/api/admin/quotes/:id/status', requireAdminAuth, async (req, res) => {
    const status = normalizeQuoteStatus(String((req.body as { status?: string }).status || ''));
    if (!status) {
      res.status(400).json({ error: 'Invalid quote status.' });
      return;
    }

    try {
      const updated = await repo.updateQuoteStatus(String(req.params.id), status);
      if (!updated) {
        res.status(404).json({ error: 'Quote request not found.' });
        return;
      }
      res.json({ quote: updated });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Failed to update quote status.',
      });
    }
  });

  app.post('/api/admin/quotes/:id/reply', requireAdminAuth, async (req, res) => {
    const quoteId = String(req.params.id);
    const body = (req.body || {}) as {
      lineItems?: QuoteLineItem[];
      moq?: string;
      sampleCost?: string;
      sampleLeadTime?: string;
      productionLeadTime?: string;
      shippingOptions?: string;
      message?: string;
    };

    try {
      const existing = await repo.getQuoteById(quoteId);
      if (!existing) {
        res.status(404).json({ error: 'Quote request not found.' });
        return;
      }

      const rawItems = Array.isArray(body.lineItems) ? body.lineItems : [];
      const totals = calculateQuoteTotals(rawItems);
      const moq = String(body.moq || '').trim();
      const sampleCost = String(body.sampleCost || '').trim();
      const sampleLeadTime = String(body.sampleLeadTime || '').trim();
      const productionLeadTime = String(body.productionLeadTime || '').trim();
      const shippingOptions = String(body.shippingOptions || '').trim();
      const message = String(body.message || '').trim();

      if (totals.validItems.length === 0 && !message) {
        res.status(400).json({
          error: 'Please enter at least one valid line item or a quotation message.',
        });
        return;
      }

      const emailText = formatOwnerQuoteReplyForWhatsApp({
        referenceCode: existing.referenceCode,
        customerName: existing.customerName,
        lineItems: totals.validItems,
        moq,
        sampleCost,
        sampleLeadTime,
        productionLeadTime,
        shippingOptions,
        message,
      });

      const emailResult = await dispatchEmailNotification({
        to: existing.email,
        subject: `Baglongfan Wholesale Quote — ${existing.referenceCode}`,
        text: emailText,
      });

      const updatedQuote = await repo.addQuoteReply({
        quoteId,
        lineItems: totals.validItems,
        subtotalUsd: totals.subtotalUsd,
        moq,
        sampleCost,
        sampleLeadTime,
        productionLeadTime,
        shippingOptions,
        message,
        sentViaEmail: emailResult.sent,
        emailStatus: emailResult.status,
      });

      res.status(201).json({
        quote: updatedQuote,
        emailStatus: emailResult.status,
      });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Failed to save quote reply.',
      });
    }
  });

  app.delete('/api/admin/quotes/:id', requireAdminAuth, async (req, res) => {
    try {
      const deleted = await repo.deleteQuote(String(req.params.id));
      if (!deleted) {
        res.status(404).json({ error: 'Quote request not found.' });
        return;
      }
      res.json({ deleted: true });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Failed to delete quote request.',
      });
    }
  });

  // --- Protected Admin: Contact Inquiries & Email Outbox ---

  app.get('/api/admin/inquiries', requireAdminAuth, async (_req, res) => {
    try {
      const [inquiries, emailLogs] = await Promise.all([
        repo.listContactInquiries(),
        repo.listEmailLogs(50),
      ]);
      res.json({ inquiries, emailLogs });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Failed to load inquiries.',
      });
    }
  });

  app.delete('/api/admin/inquiries/:id', requireAdminAuth, async (req, res) => {
    try {
      const deleted = await repo.deleteContactInquiry(String(req.params.id));
      if (!deleted) {
        res.status(404).json({ error: 'Contact message not found.' });
        return;
      }
      res.json({ deleted: true });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Failed to delete contact message.',
      });
    }
  });

  // --- Protected Admin: Quote Attachments ---

  app.get('/api/admin/files/:storedName', requireAdminAuth, async (req, res) => {
    const storedName = String(req.params.storedName || '');
    if (!SAFE_STORED_NAME_REGEX.test(storedName) || storedName.includes('..')) {
      res.status(400).json({ error: 'Invalid filename.' });
      return;
    }

    try {
      const [meta, buffer] = await Promise.all([
        repo.getAttachmentByStoredName(storedName),
        repo.readAttachmentBuffer(storedName),
      ]);
      if (!buffer) {
        res.status(404).json({ error: 'Attachment file not found.' });
        return;
      }

      const contentType = meta?.mimeType || 'application/octet-stream';
      const downloadName = meta?.originalName || storedName;

      res.setHeader('Content-Type', contentType);
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Content-Security-Policy', "default-src 'none'; sandbox");
      if (req.query.download === '1') {
        res.setHeader(
          'Content-Disposition',
          `attachment; filename="${downloadName.replace(/"/g, '')}"`
        );
      }
      res.send(buffer);
    } catch {
      res.status(500).json({ error: 'Unable to load attachment.' });
    }
  });

  // --- Protected Admin: Business Contact Settings ---

  app.put('/api/admin/site-settings', requireAdminAuth, async (req, res) => {
    const { settings, errors } = sanitizeSiteSettings(
      (req.body || {}) as Record<string, unknown>
    );
    if (Object.keys(errors).length > 0) {
      res.status(400).json({
        error: 'Please check the business contact fields.',
        fieldErrors: errors,
      });
      return;
    }

    try {
      const saved = await repo.saveSiteSettings(settings);
      res.json({ settings: saved });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Failed to save site settings.',
      });
    }
  });

  // --- Protected Admin: Change Owner Password ---

  app.put('/api/admin/password', requireAdminAuth, async (req, res) => {
    try {
      if (process.env.ADMIN_PASSCODE?.trim()) {
        res.status(409).json({
          error: 'Owner password is managed by server environment variables (ADMIN_PASSCODE).',
        });
        return;
      }

      const body = (req.body || {}) as { currentPassword?: string; newPassword?: string };
      const currentPassword = String(body.currentPassword || '');
      const newPassword = String(body.newPassword || '');

      if (newPassword.trim().length < 8) {
        res.status(400).json({ error: 'New password must be at least 8 characters long.' });
        return;
      }

      const storedHash = await repo.getSetting('admin_password_hash');
      if (storedHash && !verifyPasswordHash(currentPassword, storedHash)) {
        res.status(401).json({ error: 'Current password is incorrect.' });
        return;
      }

      await repo.setSetting('admin_password_hash', hashPassword(newPassword));
      res.json({ ok: true, updated: true });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Failed to update owner password.',
      });
    }
  });

  return app;
}
