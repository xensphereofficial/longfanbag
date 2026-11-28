import fs from 'fs';
import path from 'path';
import type { Response } from 'express';
import PDFDocument from 'pdfkit';
import { REFERENCE_PRODUCTS } from '../src/data/catalog.js';
import type { ReferenceProduct } from '../src/types/baglongfan.js';

function resolveLocalImagePath(imageUrl: string): string | null {
  if (!imageUrl) return null;
  if (imageUrl.startsWith('/src/assets/')) {
    const abs = path.resolve(process.cwd(), imageUrl.replace(/^\//, ''));
    return fs.existsSync(abs) ? abs : null;
  }
  if (imageUrl.startsWith('/api/media/')) {
    const filename = path.basename(imageUrl.slice('/api/media/'.length));
    const abs = path.resolve(process.cwd(), 'data', 'media', filename);
    return fs.existsSync(abs) ? abs : null;
  }
  return null;
}

export function streamReferenceCatalogPdf(
  res: Response,
  products: ReferenceProduct[] = REFERENCE_PRODUCTS
): void {
  const list = products.length > 0 ? products : REFERENCE_PRODUCTS;
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', 'attachment; filename="Baglongfan-Reference-Catalog.pdf"');

  const doc = new PDFDocument({ margin: 48, size: 'A4' });
  doc.pipe(res);

  // Header Banner
  doc.rect(0, 0, doc.page.width, 92).fill('#303C2B');
  doc
    .fillColor('#FFFFFF')
    .fontSize(22)
    .font('Helvetica-Bold')
    .text('BAGLONGFAN', 48, 26, { characterSpacing: 1.5 });
  doc
    .fontSize(10)
    .font('Helvetica')
    .fillColor('#DCE3D7')
    .text('Global B2B Bag Sourcing Partner from China · Reference Wholesale Catalog', 48, 56);

  doc
    .fillColor('#172027')
    .fontSize(10)
    .font('Helvetica')
    .text(
      'Reference styles are starting points for wholesale OEM & ODM quotation. Fabrics, dimensions, branding, and packaging can be customized per project.',
      48,
      110,
      { width: doc.page.width - 96 }
    );

  let y = 152;
  for (const product of list) {
    if (y > doc.page.height - 170) {
      doc.addPage();
      y = 48;
    }

    doc
      .roundedRect(48, y, doc.page.width - 96, 124, 3)
      .lineWidth(0.75)
      .strokeColor('#E3E6DF')
      .stroke();

    const imgPath = resolveLocalImagePath(product.imageUrl);
    if (imgPath) {
      try {
        doc.image(imgPath, 60, y + 12, { fit: [132, 100], align: 'center', valign: 'center' });
      } catch {
        // Ignore unsupported image formats in PDF
      }
    }

    const textX = 208;
    const textW = doc.page.width - textX - 60;

    doc
      .fillColor('#303C2B')
      .fontSize(9)
      .font('Helvetica-Bold')
      .text(`${product.modelCode}  ·  From $${product.startingPriceUsd.toFixed(2)} USD`, textX, y + 14, {
        width: textW,
      });

    doc
      .fillColor('#172027')
      .fontSize(13)
      .font('Helvetica-Bold')
      .text(product.defaultName, textX, y + 30, { width: textW });

    if (product.description) {
      doc
        .fillColor('#4A534E')
        .fontSize(9)
        .font('Helvetica')
        .text(product.description, textX, y + 50, { width: textW, height: 28, ellipsis: true });
    }

    doc
      .fillColor('#58625D')
      .fontSize(8.5)
      .font('Helvetica')
      .text(`Dimensions: ${product.dimensions}`, textX, y + 84, { width: textW });

    const colorNames = product.colors.map((c) => c.name).join(', ');
    doc
      .fillColor('#58625D')
      .fontSize(8.5)
      .text(`Reference Colours: ${colorNames}`, textX, y + 98, { width: textW });

    y += 138;
  }

  doc.end();
}
