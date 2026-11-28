/**
 * Client-side smooth image optimization helper.
 * Accepts PNG, JPEG, WEBP, AVIF, GIF, BMP, JFIF, HEIC/HEIF and converts/resizes
 * oversized camera images on canvas into crisp, web-ready WebP/JPEG files so uploads
 * stay fast, smooth, and well within Vercel serverless request size limits.
 */

export const ACCEPTED_PRODUCT_IMAGE_ATTR =
  'image/png,image/jpeg,image/webp,image/avif,image/gif,image/bmp,image/heic,image/heif,.png,.jpg,.jpeg,.jfif,.webp,.avif,.gif,.bmp,.heic,.heif';

export const ACCEPTED_QUOTE_FILE_ATTR =
  `${ACCEPTED_PRODUCT_IMAGE_ATTR},application/pdf,.pdf`;

const MAX_DIMENSION_PX = 1600;
const SKIP_OPTIMIZE_BYTES = 360 * 1024; // Keep small web images untouched

function loadImageElement(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Image decode failed'));
    };
    img.src = url;
  });
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  mimeType: string,
  quality: number
): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mimeType, quality);
  });
}

export async function prepareImageForUpload(file: File): Promise<File> {
  const lowerName = file.name.toLowerCase();
  const mime = (file.type || '').toLowerCase();

  // Never alter PDFs or animated GIFs
  if (mime === 'application/pdf' || lowerName.endsWith('.pdf')) return file;
  if (mime === 'image/gif' || lowerName.endsWith('.gif')) return file;

  // Reject SVG on the client early (server also blocks SVG)
  if (mime === 'image/svg+xml' || lowerName.endsWith('.svg')) {
    throw new Error('SVG files are not supported for security reasons. Please upload PNG, JPG, or WEBP.');
  }

  // Keep already-compact web-native images untouched for instant upload
  const isWebNative =
    mime === 'image/webp' ||
    mime === 'image/jpeg' ||
    mime === 'image/png' ||
    /\.(webp|jpe?g|png)$/.test(lowerName);

  if (isWebNative && file.size <= SKIP_OPTIMIZE_BYTES) {
    return file;
  }

  try {
    const img = await loadImageElement(file);
    const srcW = img.naturalWidth || img.width;
    const srcH = img.naturalHeight || img.height;
    if (!srcW || !srcH) return file;

    const scale = Math.min(1, MAX_DIMENSION_PX / Math.max(srcW, srcH));
    const targetW = Math.max(1, Math.round(srcW * scale));
    const targetH = Math.max(1, Math.round(srcH * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) return file;

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, targetW, targetH);

    // Prefer crisp WebP (supports transparency for PNGs too); fallback to JPEG if WebP unsupported
    let blob = await canvasToBlob(canvas, 'image/webp', 0.86);
    let targetExt = '.webp';
    let targetMime = 'image/webp';

    if (!blob || blob.type !== 'image/webp') {
      const keepPng = mime === 'image/png' || lowerName.endsWith('.png');
      targetMime = keepPng ? 'image/png' : 'image/jpeg';
      targetExt = keepPng ? '.png' : '.jpg';
      blob = await canvasToBlob(canvas, targetMime, 0.86);
    }

    if (!blob) return file;

    // If conversion didn't shrink an already web-native file and dimensions didn't shrink, keep original
    if (isWebNative && scale === 1 && blob.size >= file.size) {
      return file;
    }

    const baseName = file.name.replace(/\.[^.]+$/, '') || 'product-photo';
    return new File([blob], `${baseName}${targetExt}`, {
      type: targetMime,
      lastModified: Date.now(),
    });
  } catch {
    // Graceful fallback: send original file (server magic-byte validator handles all safe raster formats)
    return file;
  }
}
