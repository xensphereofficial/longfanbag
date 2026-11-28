import { useMemo, useRef, useState, type FormEvent } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Edit3,
  Eye,
  EyeOff,
  ImagePlus,
  Images,
  Loader2,
  Plus,
  Search,
  ShoppingBag,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import type { ProductColorSwatch, ReferenceProduct } from '../../types/baglongfan';
import { REFERENCE_PRODUCTS } from '../../data/catalog';
import {
  ACCEPTED_PRODUCT_IMAGE_ATTR,
  prepareImageForUpload,
} from '../../utils/imageUpload';
import {
  getProductGallery,
  isSafeImageUrl,
  validateProductPayload,
} from '../../utils/productLogic';
import { AdminCatalogPdfCard } from './AdminCatalogPdfCard';

interface AdminProductsPanelProps {
  token: string;
  products: ReferenceProduct[];
  storageMode: string;
  onProductsUpdated: (nextProducts: ReferenceProduct[]) => void;
  onNotifyStorefront: () => void;
}

const PRESET_SWATCHES: Array<{ name: string; hex: string; borderHex?: string }> = [
  { name: 'Black', hex: '#1B1C1E' },
  { name: 'Olive', hex: '#5A6646' },
  { name: 'Beige', hex: '#D8CDBF' },
  { name: 'Cream', hex: '#ECE6DA', borderHex: '#CBD5E1' },
  { name: 'White', hex: '#F7F7F5', borderHex: '#CBD5E1' },
  { name: 'Grey', hex: '#63686F' },
  { name: 'Dark Green', hex: '#1E3F31' },
  { name: 'Navy', hex: '#233247' },
  { name: 'Blue', hex: '#34638E' },
  { name: 'Orange', hex: '#D96B27' },
  { name: 'Red', hex: '#A62B2B' },
  { name: 'Lavender', hex: '#B4A7D6' },
];

const STUDIO_PHOTO_PRESETS = REFERENCE_PRODUCTS.map((p) => ({
  label: `${p.modelCode} ${p.defaultName}`,
  url: p.imageUrl,
}));

interface ProductFormState {
  modelCode: string;
  defaultName: string;
  dimensions: string;
  startingPriceUsd: string;
  imageUrl: string;
  galleryImages: string[];
  description: string;
  typicalMaterials: string;
  brandingMethods: string;
  packagingOptions: string;
  useCase: string;
  moqNote: string;
  sortOrder: string;
  isActive: boolean;
  colors: ProductColorSwatch[];
}

function suggestNextModelCode(products: ReferenceProduct[]): string {
  let maxNum = 0;
  for (const p of products) {
    const match = /^BLF-(\d+)$/i.exec(p.modelCode.trim());
    if (match) {
      const n = parseInt(match[1], 10);
      if (Number.isFinite(n) && n > maxNum) maxNum = n;
    }
  }
  const next = maxNum + 1;
  return `BLF-${String(next).padStart(2, '0')}`;
}

function createEmptyForm(products: ReferenceProduct[]): ProductFormState {
  return {
    modelCode: suggestNextModelCode(products),
    defaultName: '',
    dimensions: '',
    startingPriceUsd: '',
    imageUrl: '',
    galleryImages: [],
    description: '',
    typicalMaterials: '600D Polyester, Matte Nylon, or Recycled RPET',
    brandingMethods: 'Woven label, embroidery, screen print, or custom zipper pulls',
    packagingOptions: 'Individual polybag, hangtag, reinforced export master carton',
    useCase: 'Wholesale retail collections & private-label bag programs',
    moqNote: 'Confirmed per project quote based on fabric, colourway, and branding.',
    sortOrder: String((products.length + 1) * 10),
    isActive: true,
    colors: [
      { id: 'black', name: 'Black', hex: '#1B1C1E' },
      { id: 'olive', name: 'Olive', hex: '#5A6646' },
    ],
  };
}

function productToForm(p: ReferenceProduct): ProductFormState {
  const gallery = getProductGallery(p);
  return {
    modelCode: p.modelCode,
    defaultName: p.defaultName,
    dimensions: p.dimensions,
    startingPriceUsd: String(p.startingPriceUsd),
    imageUrl: gallery[0] ?? p.imageUrl,
    galleryImages: gallery,
    description: p.description ?? '',
    typicalMaterials: p.typicalMaterials ?? '',
    brandingMethods: p.brandingMethods ?? '',
    packagingOptions: p.packagingOptions ?? '',
    useCase: p.useCase ?? '',
    moqNote: p.moqNote ?? '',
    sortOrder: String(p.sortOrder ?? 100),
    isActive: p.isActive !== false,
    colors: p.colors.length > 0 ? p.colors : [{ id: 'black', name: 'Black', hex: '#1B1C1E' }],
  };
}

export function AdminProductsPanel({
  token,
  products,
  storageMode,
  onProductsUpdated,
  onNotifyStorefront,
}: AdminProductsPanelProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'draft'>('all');
  const [bannerMessage, setBannerMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  // Modal editor state
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [form, setForm] = useState<ProductFormState>(() => createEmptyForm(products));
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [uploadProgressText, setUploadProgressText] = useState('');
  const [extraUrlInput, setExtraUrlInput] = useState('');

  // Custom swatch inputs
  const [customColorName, setCustomColorName] = useState('');
  const [customColorHex, setCustomColorHex] = useState('#303C2B');

  // Row-level busy / confirm states
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const stats = useMemo(() => {
    const published = products.filter((p) => p.isActive !== false).length;
    return { total: products.length, published, drafts: products.length - published };
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      const isPub = p.isActive !== false;
      if (statusFilter === 'published' && !isPub) return false;
      if (statusFilter === 'draft' && isPub) return false;
      if (!q) return true;
      return (
        p.modelCode.toLowerCase().includes(q) ||
        p.defaultName.toLowerCase().includes(q) ||
        (p.description || '').toLowerCase().includes(q) ||
        p.colors.some((c) => c.name.toLowerCase().includes(q))
      );
    });
  }, [products, searchQuery, statusFilter]);

  const openCreateEditor = () => {
    setEditingProductId(null);
    setForm(createEmptyForm(products));
    setFieldErrors({});
    setFormError('');
    setCustomColorName('');
    setExtraUrlInput('');
    setEditorOpen(true);
  };

  const openEditEditor = (product: ReferenceProduct) => {
    setEditingProductId(product.id);
    setForm(productToForm(product));
    setFieldErrors({});
    setFormError('');
    setCustomColorName('');
    setExtraUrlInput('');
    setEditorOpen(true);
  };

  const appendGalleryUrls = (incomingUrls: string[]) => {
    setForm((prev) => {
      const existing = prev.galleryImages.length > 0
        ? [...prev.galleryImages]
        : prev.imageUrl.trim()
        ? [prev.imageUrl.trim()]
        : [];
      for (const raw of incomingUrls) {
        const clean = raw.trim();
        if (!clean || existing.includes(clean)) continue;
        if (existing.length >= 12) break;
        existing.push(clean);
      }
      return {
        ...prev,
        imageUrl: existing[0] ?? '',
        galleryImages: existing,
      };
    });
  };

  const handleSetCoverPhoto = (index: number) => {
    setForm((prev) => {
      if (index <= 0 || index >= prev.galleryImages.length) return prev;
      const next = [...prev.galleryImages];
      const [picked] = next.splice(index, 1);
      next.unshift(picked);
      return { ...prev, imageUrl: next[0] ?? '', galleryImages: next };
    });
  };

  const handleMoveGalleryPhoto = (index: number, direction: -1 | 1) => {
    setForm((prev) => {
      const target = index + direction;
      if (target < 0 || target >= prev.galleryImages.length) return prev;
      const next = [...prev.galleryImages];
      [next[index], next[target]] = [next[target], next[index]];
      return { ...prev, imageUrl: next[0] ?? '', galleryImages: next };
    });
  };

  const handleRemoveGalleryPhoto = (index: number) => {
    setForm((prev) => {
      const next = prev.galleryImages.filter((_, i) => i !== index);
      return { ...prev, imageUrl: next[0] ?? '', galleryImages: next };
    });
  };

  const handleAddGalleryUrl = () => {
    const clean = extraUrlInput.trim();
    if (!clean) return;
    if (!isSafeImageUrl(clean)) {
      setFieldErrors((prev) => ({
        ...prev,
        imageUrl: 'Enter a valid https:// image URL or an uploaded /api/media/ path.',
      }));
      return;
    }
    appendGalleryUrls([clean]);
    setExtraUrlInput('');
    setFieldErrors((prev) => {
      const copy = { ...prev };
      delete copy.imageUrl;
      return copy;
    });
  };

  const handlePhotosUpload = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList);
    const remainingSlots = Math.max(0, 12 - form.galleryImages.length);
    if (remainingSlots === 0) {
      setFormError('Maximum 12 photos per product. Remove a photo before adding more.');
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    const toUpload = files.slice(0, remainingSlots);
    setUploadingPhoto(true);
    setFormError('');
    const uploadedUrls: string[] = [];

    try {
      for (let i = 0; i < toUpload.length; i += 1) {
        setUploadProgressText(
          toUpload.length > 1
            ? `Optimizing & uploading ${i + 1}/${toUpload.length}...`
            : 'Optimizing & uploading photo...'
        );
        const prepared = await prepareImageForUpload(toUpload[i]);
        const fd = new FormData();
        fd.append('image', prepared);
        const res = await fetch('/api/admin/products/upload-image', {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
          body: fd,
        });
        const data = (await res.json()) as { imageUrl?: string; error?: string };
        if (!res.ok || !data.imageUrl) {
          setFormError(
            data.error ||
              `Could not upload "${toUpload[i].name}". Please use PNG, JPG, JPEG, WEBP, GIF, AVIF, BMP, or HEIC.`
          );
          break;
        }
        uploadedUrls.push(data.imageUrl);
      }

      if (uploadedUrls.length > 0) {
        appendGalleryUrls(uploadedUrls);
        setFieldErrors((prev) => {
          const copy = { ...prev };
          delete copy.imageUrl;
          return copy;
        });
      }
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'Network error while uploading product photos.'
      );
    } finally {
      setUploadingPhoto(false);
      setUploadProgressText('');
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const togglePresetColor = (preset: { name: string; hex: string; borderHex?: string }) => {
    setForm((prev) => {
      const exists = prev.colors.some(
        (c) => c.name.toLowerCase() === preset.name.toLowerCase()
      );
      if (exists) {
        return {
          ...prev,
          colors: prev.colors.filter(
            (c) => c.name.toLowerCase() !== preset.name.toLowerCase()
          ),
        };
      }
      const slug = preset.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      return {
        ...prev,
        colors: [
          ...prev.colors,
          { id: slug, name: preset.name, hex: preset.hex, borderHex: preset.borderHex },
        ],
      };
    });
  };

  const addCustomColor = () => {
    const cleanName = customColorName.trim();
    if (!cleanName) return;
    const slug = cleanName.toLowerCase().replace(/[^a-z0-9]+/g, '-') || `color-${Date.now()}`;
    setForm((prev) => {
      if (prev.colors.some((c) => c.name.toLowerCase() === cleanName.toLowerCase())) {
        return prev;
      }
      return {
        ...prev,
        colors: [...prev.colors, { id: slug, name: cleanName, hex: customColorHex }],
      };
    });
    setCustomColorName('');
  };

  const removeColor = (colorName: string) => {
    setForm((prev) => ({
      ...prev,
      colors: prev.colors.filter((c) => c.name !== colorName),
    }));
  };

  const handleSaveProduct = async (e: FormEvent) => {
    e.preventDefault();
    setFormError('');
    setFieldErrors({});

    const parsedPrice = Number(form.startingPriceUsd);
    const cleanedGallery = form.galleryImages.map((u) => u.trim()).filter(Boolean);
    const primaryImg = form.imageUrl.trim() || cleanedGallery[0] || '';
    const mergedGallery = primaryImg
      ? [primaryImg, ...cleanedGallery.filter((u) => u !== primaryImg)]
      : cleanedGallery;

    const payload = {
      modelCode: form.modelCode.trim().toUpperCase(),
      defaultName: form.defaultName.trim(),
      dimensions: form.dimensions.trim(),
      startingPriceUsd: parsedPrice,
      imageUrl: primaryImg,
      galleryImages: mergedGallery,
      description: form.description.trim(),
      typicalMaterials: form.typicalMaterials.trim(),
      brandingMethods: form.brandingMethods.trim(),
      packagingOptions: form.packagingOptions.trim(),
      useCase: form.useCase.trim(),
      moqNote: form.moqNote.trim(),
      sortOrder: Number.isFinite(Number(form.sortOrder)) ? Number(form.sortOrder) : 100,
      isActive: form.isActive,
      colors: form.colors,
    };

    const validation = validateProductPayload(payload);
    if (!validation.valid) {
      setFieldErrors(validation.errors);
      setFormError('Please fix the highlighted fields before saving.');
      return;
    }

    setSaving(true);
    try {
      const url = editingProductId
        ? `/api/admin/products/${encodeURIComponent(editingProductId)}`
        : '/api/admin/products';
      const method = editingProductId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const data = (await res.json()) as {
        product?: ReferenceProduct;
        error?: string;
        fieldErrors?: Record<string, string>;
      };

      if (!res.ok || !data.product) {
        if (data.fieldErrors) setFieldErrors(data.fieldErrors);
        setFormError(data.error || 'Could not save product.');
        return;
      }

      const saved = data.product;
      const nextList = editingProductId
        ? products.map((p) => (p.id === saved.id ? saved : p))
        : [...products, saved];
      nextList.sort((a, b) => (a.sortOrder ?? 100) - (b.sortOrder ?? 100));

      onProductsUpdated(nextList);
      onNotifyStorefront();
      setEditorOpen(false);
      setBannerMessage({
        type: 'success',
        text: editingProductId
          ? `Updated ${saved.modelCode} — ${saved.defaultName}. Live website synced.`
          : saved.isActive !== false
          ? `Published ${saved.modelCode} — ${saved.defaultName} live on the website!`
          : `Saved ${saved.modelCode} — ${saved.defaultName} as a hidden draft.`,
      });
    } catch {
      setFormError('Network error while saving product. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublish = async (product: ReferenceProduct) => {
    const nextActive = product.isActive === false;
    setTogglingId(product.id);
    setBannerMessage(null);
    try {
      const res = await fetch(`/api/admin/products/${encodeURIComponent(product.id)}/publish`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ isActive: nextActive }),
      });
      const data = (await res.json()) as { product?: ReferenceProduct; error?: string };
      if (!res.ok || !data.product) {
        setBannerMessage({
          type: 'error',
          text: data.error || 'Could not change publish status.',
        });
        return;
      }
      onProductsUpdated(products.map((p) => (p.id === product.id ? data.product! : p)));
      onNotifyStorefront();
      setBannerMessage({
        type: 'success',
        text: nextActive
          ? `${product.modelCode} is now Published and visible on the live website.`
          : `${product.modelCode} is now Hidden (Draft) and removed from the live website.`,
      });
    } finally {
      setTogglingId(null);
    }
  };

  const handleDeleteProduct = async (product: ReferenceProduct) => {
    setDeletingId(product.id);
    setBannerMessage(null);
    try {
      const res = await fetch(`/api/admin/products/${encodeURIComponent(product.id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = (await res.json()) as { deleted?: boolean; error?: string };
      if (!res.ok || !data.deleted) {
        setBannerMessage({ type: 'error', text: data.error || 'Failed to delete product.' });
        return;
      }
      onProductsUpdated(products.filter((p) => p.id !== product.id));
      onNotifyStorefront();
      setConfirmDeleteId(null);
      setBannerMessage({
        type: 'success',
        text: `Deleted ${product.modelCode} — ${product.defaultName}.`,
      });
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-5">
      {/* Top Action Header */}
      <div className="bg-white border border-[#E3E6DF] rounded-xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#303C2B]">
            CATALOG MANAGEMENT
          </p>
          <h1 className="text-xl sm:text-2xl font-bold text-[#172027] mt-0.5">
            Products &amp; Publishing
          </h1>
          <p className="text-xs sm:text-sm text-[#58625D] mt-1">
            Add new bags, upload product photos, edit wholesale prices, or toggle Published/Draft.
            Changes update your live website &amp; PDF catalog instantly.
          </p>
          <div className="flex flex-wrap items-center gap-3 mt-2.5 text-xs">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#2E7D32]">
              <span className="w-2 h-2 rounded-full bg-[#2E7D32]" />
              {stats.published} Published Live
            </span>
            <span className="text-[#CBD1C6]">·</span>
            <span className="font-medium text-[#58625D]">{stats.drafts} Drafts</span>
            <span className="text-[#CBD1C6]">·</span>
            <span className="text-[#727C77] font-mono text-[11px]">
              Database: {storageMode === 'supabase' ? 'Supabase' : 'Local SQLite'}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={openCreateEditor}
          className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#303C2B] hover:bg-[#232D20] rounded-lg transition-colors cursor-pointer shrink-0 whitespace-nowrap"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Add New Product</span>
        </button>
      </div>

      {/* Wholesale PDF Catalog Upload Card */}
      <AdminCatalogPdfCard token={token} />

      {/* Feedback Banner */}
      {bannerMessage && (
        <div
          role="status"
          className={`px-4 py-3 rounded-lg border text-sm flex items-center justify-between gap-3 ${
            bannerMessage.type === 'success'
              ? 'bg-[#EEF5EE] border-[#C5DEC6] text-[#1F5623]'
              : 'bg-red-50 border-red-200 text-red-800'
          }`}
        >
          <div className="flex items-center gap-2">
            {bannerMessage.type === 'success' && <Check className="w-4 h-4 shrink-0" />}
            <span>{bannerMessage.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setBannerMessage(null)}
            aria-label="Dismiss notification"
            className="p-1 opacity-70 hover:opacity-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Search & Filter Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="inline-flex p-1 bg-white border border-[#E3E6DF] rounded-lg w-fit">
          {(
            [
              { id: 'all', label: `All (${stats.total})` },
              { id: 'published', label: `Published (${stats.published})` },
              { id: 'draft', label: `Drafts (${stats.drafts})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                statusFilter === tab.id
                  ? 'bg-[#303C2B] text-white'
                  : 'text-[#58625D] hover:text-[#172027]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-[#727C77] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by code, name, or colour..."
            aria-label="Search admin products"
            className="w-full ps-9 pe-3 py-2 text-sm bg-white border border-[#CFD4C9] rounded-md focus:border-[#303C2B]"
          />
        </div>
      </div>

      {/* Products List */}
      {filteredProducts.length === 0 ? (
        <div className="bg-white border border-[#E3E6DF] rounded-lg p-12 text-center space-y-3">
          <ShoppingBag className="w-8 h-8 mx-auto text-[#8C958E]" />
          <p className="text-sm font-semibold text-[#172027]">No products match your filter.</p>
          <p className="text-xs text-[#58625D]">
            Click “Add New Product” to publish a new wholesale bag to the storefront.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3">
          {filteredProducts.map((product) => {
            const isPublished = product.isActive !== false;
            const isConfirmingDelete = confirmDeleteId === product.id;

            return (
              <div
                key={product.id}
                className="bg-white border border-[#E3E6DF] rounded-lg p-4 flex flex-col md:flex-row md:items-center gap-4"
              >
                {/* Thumbnail */}
                <div className="relative w-full md:w-28 h-36 md:h-20 rounded-md overflow-hidden bg-[#F5F6F3] border border-[#E6E8E2] shrink-0 flex items-center justify-center">
                  {product.imageUrl ? (
                    <img
                      src={product.imageUrl}
                      alt={product.defaultName}
                      className="w-full h-full object-cover object-center"
                    />
                  ) : (
                    <ShoppingBag className="w-6 h-6 text-[#8C958E]" />
                  )}
                  {getProductGallery(product).length > 1 && (
                    <span className="absolute bottom-1 right-1 inline-flex items-center gap-1 px-1.5 py-0.5 text-[10px] font-semibold bg-[#172027]/80 text-white rounded">
                      <Images className="w-2.5 h-2.5" />
                      {getProductGallery(product).length}
                    </span>
                  )}
                </div>

                {/* Details */}
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-[#F5F6F3] border border-[#E3E6DF] text-[#172027]">
                      {product.modelCode}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded ${
                        isPublished
                          ? 'bg-[#EEF5EE] text-[#2E7D32]'
                          : 'bg-[#F3F4F1] text-[#58625D]'
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          isPublished ? 'bg-[#2E7D32]' : 'bg-[#8C958E]'
                        }`}
                      />
                      {isPublished ? 'Published Live' : 'Hidden Draft'}
                    </span>
                    <span className="font-mono text-xs font-semibold text-[#303C2B] ms-auto md:ms-0">
                      From ${product.startingPriceUsd.toFixed(2)} USD
                    </span>
                  </div>

                  <h2 className="text-base font-bold text-[#172027] truncate">
                    {product.defaultName}
                  </h2>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#58625D]">
                    <span className="font-mono">{product.dimensions}</span>
                    <div className="flex items-center gap-1.5">
                      {product.colors.slice(0, 7).map((c) => (
                        <span
                          key={c.id}
                          title={c.name}
                          className="w-3.5 h-3.5 rounded-full inline-block"
                          style={{
                            backgroundColor: c.hex,
                            border: c.borderHex
                              ? `1px solid ${c.borderHex}`
                              : '1px solid rgba(0,0,0,0.18)',
                          }}
                        />
                      ))}
                      <span className="text-[11px] text-[#727C77]">
                        {product.colors.length} colour{product.colors.length === 1 ? '' : 's'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Clear Action Buttons */}
                <div className="flex flex-wrap items-center gap-2 shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-[#EFEFEA]">
                  <button
                    type="button"
                    disabled={togglingId === product.id}
                    onClick={() => void handleTogglePublish(product)}
                    className={`min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md border transition-colors cursor-pointer ${
                      isPublished
                        ? 'bg-white border-[#CFD4C9] text-[#4A534E] hover:border-[#172027] hover:text-[#172027]'
                        : 'bg-[#303C2B] border-[#303C2B] text-white hover:bg-[#232D20]'
                    }`}
                  >
                    {isPublished ? (
                      <>
                        <EyeOff className="w-3.5 h-3.5" />
                        <span>Unpublish</span>
                      </>
                    ) : (
                      <>
                        <Eye className="w-3.5 h-3.5" />
                        <span>Publish Live</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => openEditEditor(product)}
                    className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#172027] bg-white border border-[#CFD4C9] hover:border-[#172027] rounded-md transition-colors cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>

                  {isConfirmingDelete ? (
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={deletingId === product.id}
                        onClick={() => void handleDeleteProduct(product)}
                        className="min-h-[38px] px-3 py-1.5 text-xs font-semibold text-white bg-[#C62828] hover:bg-red-800 rounded-md cursor-pointer"
                      >
                        {deletingId === product.id ? 'Deleting...' : 'Confirm Delete'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="min-h-[38px] px-2.5 py-1.5 text-xs font-medium text-[#58625D] border border-[#CFD4C9] rounded-md cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(product.id)}
                      aria-label={`Delete ${product.defaultName}`}
                      className="min-h-[38px] inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#58625D] hover:text-[#C62828] border border-[#E3E6DF] hover:border-red-300 rounded-md transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ADD / EDIT PRODUCT MODAL */}
      {editorOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="product-editor-title"
          className="fixed inset-0 z-50 bg-[#172027]/60 backdrop-blur-[1px] flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
        >
          <div className="w-full max-w-3xl bg-white border border-[#E3E6DF] rounded-xl shadow-2xl max-h-[92vh] flex flex-col overflow-hidden">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-[#E3E6DF] flex items-center justify-between gap-4 shrink-0">
              <div>
                <h2 id="product-editor-title" className="text-lg font-bold text-[#172027]">
                  {editingProductId ? `Edit Product — ${form.modelCode}` : 'Add & Publish New Product'}
                </h2>
                <p className="text-xs text-[#58625D] mt-0.5">
                  Fill in bag details, upload a photo, and click Publish to show it on Baglongfan.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                aria-label="Close product editor"
                className="p-2 text-[#58625D] hover:text-[#172027] hover:bg-[#F5F6F3] rounded-md cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSaveProduct} className="overflow-y-auto flex-1 p-6 space-y-6">
              {formError && (
                <div
                  role="alert"
                  className="p-3.5 text-xs sm:text-sm text-red-800 bg-red-50 border border-red-200 rounded-md"
                >
                  {formError}
                </div>
              )}

              {/* 1. Product Photos & Multi-Image Gallery */}
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="block text-xs font-bold uppercase tracking-wider text-[#303C2B]">
                    1. Product Photos &amp; Gallery ({form.galleryImages.length}/12)
                  </span>
                  <span className="text-[11px] text-[#727C77]">
                    First photo is the main storefront cover
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-start">
                  <div className="sm:col-span-4 aspect-[4/3] rounded-lg overflow-hidden bg-[#F5F6F3] border border-[#E3E6DF] flex items-center justify-center relative">
                    {form.imageUrl ? (
                      <>
                        <img
                          src={form.imageUrl}
                          alt="Product cover preview"
                          className="w-full h-full object-cover object-center"
                        />
                        <span className="absolute top-2 left-2 px-2 py-0.5 text-[10px] font-semibold bg-[#303C2B] text-white rounded">
                          Main Cover
                        </span>
                      </>
                    ) : (
                      <div className="text-center p-4 text-xs text-[#727C77]">
                        <ImagePlus className="w-7 h-7 mx-auto mb-1.5 text-[#8C958E]" />
                        <span>No photos yet</span>
                      </div>
                    )}
                  </div>

                  <div className="sm:col-span-8 space-y-3">
                    <input
                      ref={fileInputRef}
                      type="file"
                      multiple
                      accept={ACCEPTED_PRODUCT_IMAGE_ATTR}
                      onChange={(e) => void handlePhotosUpload(e.target.files)}
                      className="hidden"
                      id="admin-product-photo-input"
                    />
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        disabled={uploadingPhoto || form.galleryImages.length >= 12}
                        onClick={() => fileInputRef.current?.click()}
                        className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#303C2B] hover:bg-[#232D20] disabled:opacity-60 rounded-md cursor-pointer"
                      >
                        {uploadingPhoto ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <ImagePlus className="w-4 h-4" />
                        )}
                        <span>
                          {uploadingPhoto
                            ? uploadProgressText || 'Uploading...'
                            : 'Upload Photos (Single or Multiple)'}
                        </span>
                      </button>
                      <span className="text-[11px] text-[#727C77]">
                        PNG, JPG, JPEG, WEBP, AVIF, GIF, BMP, HEIC — auto-optimized
                      </span>
                    </div>

                    <div>
                      <label htmlFor="prod-image-url" className="block text-xs font-medium text-[#58625D] mb-1">
                        Or add an image URL / pick studio presets
                      </label>
                      <div className="flex gap-2">
                        <input
                          id="prod-image-url"
                          type="text"
                          value={extraUrlInput}
                          onChange={(e) => setExtraUrlInput(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleAddGalleryUrl();
                            }
                          }}
                          placeholder="https://... or /api/media/..."
                          className="flex-1 px-3 py-2 text-xs font-mono border border-[#CFD4C9] rounded-md focus:border-[#303C2B]"
                        />
                        <button
                          type="button"
                          onClick={handleAddGalleryUrl}
                          className="px-3 py-2 text-xs font-semibold text-[#172027] bg-[#F5F6F3] border border-[#CFD4C9] hover:border-[#172027] rounded-md cursor-pointer whitespace-nowrap"
                        >
                          + Add URL
                        </button>
                      </div>
                      {fieldErrors.imageUrl && (
                        <p className="text-xs text-red-600 mt-1">{fieldErrors.imageUrl}</p>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {STUDIO_PHOTO_PRESETS.map((preset) => {
                        const inGallery = form.galleryImages.includes(preset.url);
                        return (
                          <button
                            key={preset.url}
                            type="button"
                            onClick={() => appendGalleryUrls([preset.url])}
                            className={`px-2 py-1 text-[11px] rounded border cursor-pointer ${
                              inGallery
                                ? 'border-[#303C2B] bg-[#303C2B] text-white'
                                : 'border-[#E3E6DF] bg-[#F5F6F3] text-[#4A534E] hover:border-[#303C2B]'
                            }`}
                          >
                            {preset.label.split(' ')[0]}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Multi-Image Gallery Strip */}
                {form.galleryImages.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-2.5 pt-2">
                    {form.galleryImages.map((url, idx) => (
                      <div
                        key={`${url}-${idx}`}
                        className={`relative rounded-lg overflow-hidden border bg-[#F5F6F3] ${
                          idx === 0 ? 'border-[#303C2B] ring-1 ring-[#303C2B]' : 'border-[#E3E6DF]'
                        }`}
                      >
                        <div className="aspect-[4/3] w-full overflow-hidden">
                          <img
                            src={url}
                            alt={`Product photo ${idx + 1}`}
                            className="w-full h-full object-cover object-center"
                          />
                        </div>
                        <div className="p-1.5 bg-white border-t border-[#EFEFEA] flex items-center justify-between gap-1">
                          <div className="flex items-center gap-0.5">
                            {idx === 0 ? (
                              <span className="text-[10px] font-bold text-[#303C2B] px-1">
                                Cover
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleSetCoverPhoto(idx)}
                                title="Set as main cover photo"
                                className="p-1 text-[#58625D] hover:text-[#303C2B] cursor-pointer"
                              >
                                <Star className="w-3.5 h-3.5" />
                              </button>
                            )}
                            {idx > 0 && (
                              <button
                                type="button"
                                onClick={() => handleMoveGalleryPhoto(idx, -1)}
                                title="Move left"
                                className="p-0.5 text-[#58625D] hover:text-[#172027] cursor-pointer"
                              >
                                <ChevronLeft className="w-3.5 h-3.5" />
                              </button>
                            )}
                            {idx < form.galleryImages.length - 1 && (
                              <button
                                type="button"
                                onClick={() => handleMoveGalleryPhoto(idx, 1)}
                                title="Move right"
                                className="p-0.5 text-[#58625D] hover:text-[#172027] cursor-pointer"
                              >
                                <ChevronRight className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRemoveGalleryPhoto(idx)}
                            aria-label={`Remove photo ${idx + 1}`}
                            className="p-1 text-[#727C77] hover:text-red-600 cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* 2. Core Product Details */}
              <div className="pt-4 border-t border-[#E3E6DF] space-y-3">
                <span className="block text-xs font-bold uppercase tracking-wider text-[#303C2B]">
                  2. Core Product Information
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                  <div className="sm:col-span-4">
                    <label htmlFor="prod-code" className="block text-xs font-semibold text-[#172027] mb-1">
                      Model Code *
                    </label>
                    <input
                      id="prod-code"
                      type="text"
                      required
                      value={form.modelCode}
                      onChange={(e) => setForm((prev) => ({ ...prev, modelCode: e.target.value }))}
                      placeholder="e.g. BLF-07"
                      className="w-full px-3 py-2 text-sm font-mono border border-[#CFD4C9] rounded-md focus:border-[#303C2B]"
                    />
                    {fieldErrors.modelCode && (
                      <p className="text-xs text-red-600 mt-1">{fieldErrors.modelCode}</p>
                    )}
                  </div>

                  <div className="sm:col-span-8">
                    <label htmlFor="prod-name" className="block text-xs font-semibold text-[#172027] mb-1">
                      Product Name *
                    </label>
                    <input
                      id="prod-name"
                      type="text"
                      required
                      value={form.defaultName}
                      onChange={(e) => setForm((prev) => ({ ...prev, defaultName: e.target.value }))}
                      placeholder="e.g. Waterproof Commuter Laptop Backpack"
                      className="w-full px-3 py-2 text-sm border border-[#CFD4C9] rounded-md focus:border-[#303C2B]"
                    />
                    {fieldErrors.defaultName && (
                      <p className="text-xs text-red-600 mt-1">{fieldErrors.defaultName}</p>
                    )}
                  </div>

                  <div className="sm:col-span-5">
                    <label htmlFor="prod-dims" className="block text-xs font-semibold text-[#172027] mb-1">
                      Dimensions *
                    </label>
                    <input
                      id="prod-dims"
                      type="text"
                      required
                      value={form.dimensions}
                      onChange={(e) => setForm((prev) => ({ ...prev, dimensions: e.target.value }))}
                      placeholder="e.g. 44 × 30 × 15 cm"
                      className="w-full px-3 py-2 text-sm font-mono border border-[#CFD4C9] rounded-md focus:border-[#303C2B]"
                    />
                    {fieldErrors.dimensions && (
                      <p className="text-xs text-red-600 mt-1">{fieldErrors.dimensions}</p>
                    )}
                  </div>

                  <div className="sm:col-span-4">
                    <label htmlFor="prod-price" className="block text-xs font-semibold text-[#172027] mb-1">
                      Starting Wholesale Price (USD) *
                    </label>
                    <input
                      id="prod-price"
                      type="number"
                      step="0.01"
                      min="0.01"
                      required
                      value={form.startingPriceUsd}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, startingPriceUsd: e.target.value }))
                      }
                      placeholder="e.g. 3.40"
                      className="w-full px-3 py-2 text-sm font-mono border border-[#CFD4C9] rounded-md focus:border-[#303C2B]"
                    />
                    {fieldErrors.startingPriceUsd && (
                      <p className="text-xs text-red-600 mt-1">{fieldErrors.startingPriceUsd}</p>
                    )}
                  </div>

                  <div className="sm:col-span-3">
                    <label htmlFor="prod-sort" className="block text-xs font-semibold text-[#172027] mb-1">
                      Display Order
                    </label>
                    <input
                      id="prod-sort"
                      type="number"
                      value={form.sortOrder}
                      onChange={(e) => setForm((prev) => ({ ...prev, sortOrder: e.target.value }))}
                      className="w-full px-3 py-2 text-sm font-mono border border-[#CFD4C9] rounded-md focus:border-[#303C2B]"
                    />
                  </div>

                  <div className="sm:col-span-12">
                    <label htmlFor="prod-desc" className="block text-xs font-semibold text-[#172027] mb-1">
                      Short Description (shown on product card &amp; detail page)
                    </label>
                    <textarea
                      id="prod-desc"
                      rows={2}
                      value={form.description}
                      onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
                      placeholder="Clean summary of bag silhouette, target buyer use, and key compartments..."
                      className="w-full px-3 py-2 text-sm border border-[#CFD4C9] rounded-md focus:border-[#303C2B]"
                    />
                  </div>
                </div>
              </div>

              {/* 3. Colour Swatches */}
              <div className="pt-4 border-t border-[#E3E6DF] space-y-3">
                <span className="block text-xs font-bold uppercase tracking-wider text-[#303C2B]">
                  3. Available Reference Colours *
                </span>

                {/* Active selected colours */}
                <div className="flex flex-wrap gap-2">
                  {form.colors.map((c) => (
                    <span
                      key={c.id + c.name}
                      className="inline-flex items-center gap-2 px-2.5 py-1 text-xs font-medium bg-[#F5F6F3] border border-[#CFD4C9] rounded-md text-[#172027]"
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full"
                        style={{
                          backgroundColor: c.hex,
                          border: c.borderHex
                            ? `1px solid ${c.borderHex}`
                            : '1px solid rgba(0,0,0,0.2)',
                        }}
                      />
                      <span>{c.name}</span>
                      <button
                        type="button"
                        onClick={() => removeColor(c.name)}
                        aria-label={`Remove ${c.name}`}
                        className="text-[#727C77] hover:text-red-600 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </span>
                  ))}
                </div>

                {fieldErrors.colors && (
                  <p className="text-xs text-red-600">{fieldErrors.colors}</p>
                )}

                {/* Quick Presets */}
                <div className="space-y-1.5">
                  <span className="block text-[11px] font-medium text-[#58625D]">
                    Quick-add standard bag colours:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {PRESET_SWATCHES.map((preset) => {
                      const active = form.colors.some(
                        (c) => c.name.toLowerCase() === preset.name.toLowerCase()
                      );
                      return (
                        <button
                          key={preset.name}
                          type="button"
                          onClick={() => togglePresetColor(preset)}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs rounded border cursor-pointer ${
                            active
                              ? 'border-[#303C2B] bg-[#303C2B] text-white'
                              : 'border-[#E3E6DF] bg-white text-[#4A534E] hover:border-[#303C2B]'
                          }`}
                        >
                          <span
                            className="w-3 h-3 rounded-full"
                            style={{
                              backgroundColor: preset.hex,
                              border: '1px solid rgba(0,0,0,0.2)',
                            }}
                          />
                          <span>{preset.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Custom colour adder */}
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <input
                    type="color"
                    aria-label="Pick custom colour"
                    value={customColorHex}
                    onChange={(e) => setCustomColorHex(e.target.value)}
                    className="w-9 h-9 p-0.5 border border-[#CFD4C9] rounded cursor-pointer bg-white"
                  />
                  <input
                    type="text"
                    value={customColorName}
                    onChange={(e) => setCustomColorName(e.target.value)}
                    placeholder="Custom colour name (e.g. Khaki)"
                    className="px-3 py-1.5 text-xs border border-[#CFD4C9] rounded-md w-52"
                  />
                  <button
                    type="button"
                    onClick={addCustomColor}
                    className="px-3 py-1.5 text-xs font-semibold text-[#172027] bg-[#F5F6F3] border border-[#CFD4C9] hover:border-[#172027] rounded-md cursor-pointer"
                  >
                    + Add Colour
                  </button>
                </div>
              </div>

              {/* 4. Wholesale Specification Details */}
              <div className="pt-4 border-t border-[#E3E6DF] space-y-3">
                <span className="block text-xs font-bold uppercase tracking-wider text-[#303C2B]">
                  4. Wholesale Specification Sheet (Optional)
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label htmlFor="prod-materials" className="block text-xs font-medium text-[#58625D] mb-1">
                      Configurable Fabrics
                    </label>
                    <input
                      id="prod-materials"
                      type="text"
                      value={form.typicalMaterials}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, typicalMaterials: e.target.value }))
                      }
                      className="w-full px-3 py-2 text-xs border border-[#CFD4C9] rounded-md"
                    />
                  </div>
                  <div>
                    <label htmlFor="prod-branding" className="block text-xs font-medium text-[#58625D] mb-1">
                      Logo &amp; Branding Options
                    </label>
                    <input
                      id="prod-branding"
                      type="text"
                      value={form.brandingMethods}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, brandingMethods: e.target.value }))
                      }
                      className="w-full px-3 py-2 text-xs border border-[#CFD4C9] rounded-md"
                    />
                  </div>
                  <div>
                    <label htmlFor="prod-packing" className="block text-xs font-medium text-[#58625D] mb-1">
                      Export Packaging
                    </label>
                    <input
                      id="prod-packing"
                      type="text"
                      value={form.packagingOptions}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, packagingOptions: e.target.value }))
                      }
                      className="w-full px-3 py-2 text-xs border border-[#CFD4C9] rounded-md"
                    />
                  </div>
                  <div>
                    <label htmlFor="prod-usecase" className="block text-xs font-medium text-[#58625D] mb-1">
                      Typical Market Use
                    </label>
                    <input
                      id="prod-usecase"
                      type="text"
                      value={form.useCase}
                      onChange={(e) => setForm((prev) => ({ ...prev, useCase: e.target.value }))}
                      className="w-full px-3 py-2 text-xs border border-[#CFD4C9] rounded-md"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="prod-moq" className="block text-xs font-medium text-[#58625D] mb-1">
                      MOQ &amp; Lead Time Note
                    </label>
                    <input
                      id="prod-moq"
                      type="text"
                      value={form.moqNote}
                      onChange={(e) => setForm((prev) => ({ ...prev, moqNote: e.target.value }))}
                      className="w-full px-3 py-2 text-xs border border-[#CFD4C9] rounded-md"
                    />
                  </div>
                </div>
              </div>

              {/* 5. Publish Toggle */}
              <div className="p-4 bg-[#F5F6F3] border border-[#E3E6DF] rounded-lg flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-bold text-[#172027]">Publish Live on Website</p>
                  <p className="text-xs text-[#58625D]">
                    When enabled, this bag appears immediately on Home, Products, Quote forms, and PDF Catalog.
                  </p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer shrink-0">
                  <input
                    type="checkbox"
                    checked={form.isActive}
                    onChange={(e) => setForm((prev) => ({ ...prev, isActive: e.target.checked }))}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-[#CFD4C9] peer-checked:bg-[#303C2B] rounded-full transition-colors after:content-[''] after:absolute after:top-0.5 after:start-0.5 after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-5" />
                </label>
              </div>

              {/* Submit Footer */}
              <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#E3E6DF]">
                <button
                  type="button"
                  onClick={() => setEditorOpen(false)}
                  className="px-4 py-2.5 text-sm font-medium text-[#58625D] hover:text-[#172027] border border-[#CFD4C9] rounded-md cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold text-white bg-[#303C2B] hover:bg-[#232D20] disabled:opacity-60 rounded-md cursor-pointer"
                >
                  {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>
                    {saving
                      ? 'Saving...'
                      : editingProductId
                      ? 'Save Changes'
                      : form.isActive
                      ? 'Publish Product Live'
                      : 'Save as Draft'}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
