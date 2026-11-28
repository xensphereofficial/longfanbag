import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  FileText,
  MessageCircle,
  Trash2,
  Upload,
} from 'lucide-react';
import { REFERENCE_PRODUCTS } from '../data/catalog';
import type { TranslationDict } from '../i18n/translations';
import type { LanguageCode, QuoteType, ReferenceProduct } from '../types/baglongfan';
import { buildWhatsAppUrl, validateQuoteInput } from '../utils/quoteLogic';
import { GA_EVENTS } from '../utils/googleAnalytics';
import { trackMetaPixelEvent } from '../utils/metaPixel';
import { ACCEPTED_QUOTE_FILE_ATTR, prepareImageForUpload } from '../utils/imageUpload';

interface QuoteRequestFormProps {
  initialMode: QuoteType;
  initialProduct?: ReferenceProduct | null;
  initialColor?: string;
  initialDestinationMarket?: string;
  products?: ReferenceProduct[];
  lockMode?: boolean;
  language: LanguageCode;
  t: TranslationDict;
  ownerWhatsApp: string;
  onCancel?: () => void;
}

interface SubmittedReceipt {
  referenceCode: string;
  summaryText: string;
}

export function QuoteRequestForm({
  initialMode,
  initialProduct = null,
  initialColor = '',
  initialDestinationMarket = '',
  products,
  lockMode = false,
  language,
  t,
  ownerWhatsApp,
  onCancel,
}: QuoteRequestFormProps) {
  const catalogList = products && products.length > 0 ? products : REFERENCE_PRODUCTS;
  const [mode, setMode] = useState<QuoteType>(initialMode);
  const [selectedModelCode, setSelectedModelCode] = useState(
    initialProduct?.modelCode ?? catalogList[0].modelCode
  );
  const [selectedColor, setSelectedColor] = useState(
    initialColor || initialProduct?.colors[0]?.name || catalogList[0].colors[0]?.name || 'Black'
  );

  // Flow A: Custom bag fields
  const [bagType, setBagType] = useState('');
  const [material, setMaterial] = useState('');
  const [sizeSpec, setSizeSpec] = useState('');
  const [colorsRequested, setColorsRequested] = useState('');
  const [logoBranding, setLogoBranding] = useState('');
  const [targetPrice, setTargetPrice] = useState('');
  const [destinationMarket, setDestinationMarket] = useState(initialDestinationMarket);

  // Flow B: Upload modification notes
  const [modificationNotes, setModificationNotes] = useState('');

  // Shared fields
  const [quantity, setQuantity] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [message, setMessage] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [filePreviews, setFilePreviews] = useState<string[]>([]);

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<SubmittedReceipt | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  useEffect(() => {
    if (initialProduct) {
      setSelectedModelCode(initialProduct.modelCode);
      setSelectedColor(initialColor || initialProduct.colors[0]?.name || 'Black');
    }
  }, [initialProduct, initialColor]);

  useEffect(() => {
    if (initialDestinationMarket) {
      setDestinationMarket(initialDestinationMarket);
    }
  }, [initialDestinationMarket]);

  useEffect(() => {
    const urls = files.map((file) =>
      file.type.startsWith('image/') ? URL.createObjectURL(file) : ''
    );
    setFilePreviews(urls);
    return () => {
      urls.forEach((u) => {
        if (u) URL.revokeObjectURL(u);
      });
    };
  }, [files]);

  const activeProduct =
    catalogList.find((p) => p.modelCode === selectedModelCode) ?? catalogList[0];

  const handleModelChange = (modelCode: string) => {
    setSelectedModelCode(modelCode);
    const found = catalogList.find((p) => p.modelCode === modelCode);
    if (found && !found.colors.some((c) => c.name === selectedColor)) {
      setSelectedColor(found.colors[0]?.name ?? 'Black');
    }
  };

  const handleFileAdd = async (incoming: FileList | null) => {
    if (!incoming) return;
    const next = [...files];
    for (const rawFile of Array.from(incoming)) {
      if (next.length >= 5) break;
      try {
        const prepared = await prepareImageForUpload(rawFile);
        next.push(prepared);
      } catch (err) {
        setServerError(err instanceof Error ? err.message : 'Unsupported file format.');
      }
    }
    setFiles(next);
    setFieldErrors((prev) => {
      const copy = { ...prev };
      delete copy.attachments;
      return copy;
    });
  };

  const handleFileRemove = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const resetForAnother = () => {
    setReceipt(null);
    setQuantity('');
    setMessage('');
    setModificationNotes('');
    setFiles([]);
    setFieldErrors({});
    setServerError('');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setServerError('');

    const validation = validateQuoteInput({
      type: mode,
      customerName,
      whatsapp,
      email,
      quantity,
      referenceModelCode: mode === 'reference' ? activeProduct.modelCode : undefined,
      selectedColor: mode === 'reference' ? selectedColor : undefined,
      bagType: mode === 'custom' ? bagType : undefined,
      modificationNotes: mode === 'upload' ? modificationNotes : undefined,
      attachmentCount: files.length,
    });

    if (!validation.valid) {
      setFieldErrors(validation.errors);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);

    try {
      const formData = new FormData();
      formData.append('type', mode);
      formData.append('language', language);
      formData.append('customerName', customerName.trim());
      formData.append('whatsapp', whatsapp.trim());
      formData.append('email', email.trim());
      formData.append('companyName', companyName.trim());
      formData.append('quantity', quantity.trim());
      formData.append('message', message.trim());

      if (mode === 'reference') {
        formData.append('referenceModelCode', activeProduct.modelCode);
        formData.append('referenceModelName', activeProduct.defaultName);
        formData.append('selectedColor', selectedColor);
      } else if (mode === 'custom') {
        formData.append('bagType', bagType.trim());
        formData.append('material', material.trim());
        formData.append('sizeSpec', sizeSpec.trim());
        formData.append('colorsRequested', colorsRequested.trim());
        formData.append('logoBranding', logoBranding.trim());
        formData.append('targetPrice', targetPrice.trim());
        formData.append('destinationMarket', destinationMarket.trim());
      } else if (mode === 'upload') {
        formData.append('modificationNotes', modificationNotes.trim());
      }

      files.forEach((file) => {
        formData.append('files', file);
      });

      const response = await fetch('/api/quotes', {
        method: 'POST',
        body: formData,
      });

      const data = (await response.json()) as {
        referenceCode?: string;
        error?: string;
        fieldErrors?: Record<string, string>;
      };

      if (!response.ok || !data.referenceCode) {
        if (data.fieldErrors) setFieldErrors(data.fieldErrors);
        setServerError(data.error || 'Could not submit your quote request. Please check your entries.');
        setSubmitting(false);
        return;
      }

      trackMetaPixelEvent('Lead', {
        content_name: mode === 'reference' ? activeProduct.modelCode : mode,
      });
      GA_EVENTS.quoteSubmitted(mode, data.referenceCode);

      const summaryParts = [
        `Hello Baglongfan, I just submitted quote request ${data.referenceCode}.`,
        mode === 'reference'
          ? `Style: ${activeProduct.modelCode} (${activeProduct.defaultName}) — Colour: ${selectedColor}`
          : mode === 'custom'
          ? `Custom Bag: ${bagType}`
          : `Uploaded Reference Style (${files.length} file(s))`,
        `Quantity: ${quantity}`,
        `Name: ${customerName}`,
      ];

      setReceipt({
        referenceCode: data.referenceCode,
        summaryText: summaryParts.join('\n'),
      });
    } catch {
      setServerError('Network error while submitting quote request. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (receipt) {
    return (
      <div className="py-6 text-center space-y-5" data-testid="quote-success-panel">
        <div className="w-12 h-12 mx-auto rounded-full bg-[#303C2B]/10 text-[#303C2B] flex items-center justify-center">
          <CheckCircle2 className="w-6 h-6" />
        </div>
        <div className="space-y-2">
          <h3 className="text-xl font-bold text-[#111315]">{t.quoteSuccessTitle}</h3>
          <p className="text-sm text-neutral-600">
            {t.quoteSuccessRef}:{' '}
            <span className="font-mono font-semibold text-[#111315] select-all">
              {receipt.referenceCode}
            </span>
          </p>
          <p className="text-sm text-neutral-600 max-w-md mx-auto leading-relaxed">
            {t.quoteSuccessBody}
          </p>
        </div>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <a
            href={buildWhatsAppUrl(ownerWhatsApp, receipt.summaryText)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => {
              trackMetaPixelEvent('Contact', { channel: 'whatsapp_post_quote' });
              GA_EVENTS.whatsAppClicked('post_quote');
            }}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#303C2B] hover:bg-[#232D20] rounded-[2px] transition-colors"
          >
            <MessageCircle className="w-4 h-4" aria-hidden="true" />
            <span>{t.continueWhatsAppBtn}</span>
          </a>
          <button
            type="button"
            onClick={resetForAnother}
            className="w-full sm:w-auto px-4 py-2.5 text-sm font-medium text-neutral-700 border border-neutral-300 hover:border-neutral-900 rounded-[2px] transition-colors cursor-pointer"
          >
            {t.submitAnotherBtn}
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      {!lockMode && (
        <div
          role="tablist"
          aria-label="Quote request type"
          className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 sm:gap-1 p-1.5 sm:p-1 bg-[#F5F6F3] rounded-[2px] border border-[#E6E8E2]"
        >
          {(
            [
              { id: 'reference', num: '01', label: t.tabReference },
              { id: 'custom', num: '02', label: t.tabCustom },
              { id: 'upload', num: '03', label: t.tabUpload },
            ] as const
          ).map((tab) => {
            const active = mode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setMode(tab.id);
                  setFieldErrors({});
                  setServerError('');
                }}
                className={`min-h-[44px] sm:min-h-0 px-3.5 sm:px-3 py-2.5 sm:py-2 text-xs sm:text-sm font-semibold rounded-[2px] transition-colors cursor-pointer flex items-center justify-between sm:justify-center gap-2 text-start sm:text-center ${
                  active
                    ? 'bg-[#303C2B] text-white sm:bg-white sm:text-[#172027] sm:shadow-sm'
                    : 'bg-white/60 sm:bg-transparent text-[#4A534E] hover:text-[#172027]'
                }`}
              >
                <span className="flex items-center gap-2">
                  <span
                    className={`sm:hidden font-mono text-[11px] ${
                      active ? 'text-[#DCE3D7]' : 'text-[#727C77]'
                    }`}
                  >
                    {tab.num}
                  </span>
                  <span>{tab.label}</span>
                </span>
              </button>
            );
          })}
        </div>
      )}

      {serverError && (
        <div
          role="alert"
          className="p-3.5 text-sm text-red-800 bg-red-50 border border-red-200 rounded-[2px]"
        >
          {serverError}
        </div>
      )}

      {/* Flow C: Reference Style */}
      {mode === 'reference' && (
        <div className="space-y-4">
          {!lockMode && (
            <div className="flex items-center gap-4 p-3.5 bg-[#FAFAF8] border border-neutral-200 rounded-[2px]">
              <img
                src={activeProduct.imageUrl}
                alt={activeProduct.defaultName}
                referrerPolicy="no-referrer"
                className="w-20 h-16 object-cover rounded bg-[#F4F4F2] shrink-0"
              />
              <div className="min-w-0 flex-1">
                <label htmlFor="quote-ref-model" className="block text-xs font-medium text-neutral-500 mb-1">
                  {t.fieldSelectModel}
                </label>
                <select
                  id="quote-ref-model"
                  value={activeProduct.modelCode}
                  onChange={(e) => handleModelChange(e.target.value)}
                  className="w-full min-h-[44px] sm:min-h-0 text-[16px] sm:text-sm font-semibold text-[#172027] bg-white border border-[#CFD4C9] rounded-[2px] px-2.5 py-2 sm:py-1.5"
                >
                  {catalogList.map((p) => (
                    <option key={p.modelCode} value={p.modelCode}>
                      {p.modelCode} — {t.products[p.id]?.name ?? p.defaultName} ({t.startingFrom} $
                      {p.startingPriceUsd.toFixed(2)})
                    </option>
                  ))}
                </select>
                <p className="text-xs text-neutral-500 mt-1 font-mono">{activeProduct.dimensions}</p>
              </div>
            </div>
          )}

          <div>
            <span className="block text-xs font-semibold text-neutral-700 mb-2">
              {t.fieldSelectColour}:{' '}
              <span className="text-[#303C2B]">{t.colors[selectedColor] ?? selectedColor}</span>
            </span>
            <div className="flex flex-wrap gap-2">
              {activeProduct.colors.map((swatch) => {
                const active = swatch.name === selectedColor;
                return (
                  <button
                    key={swatch.id}
                    type="button"
                    onClick={() => setSelectedColor(swatch.name)}
                    className={`inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-[2px] border transition-colors cursor-pointer ${
                      active
                        ? 'border-[#111315] bg-[#111315] text-white'
                        : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-400'
                    }`}
                  >
                    <span
                      className="w-3 h-3 rounded-full shrink-0"
                      style={{
                        backgroundColor: swatch.hex,
                        border: swatch.borderHex
                          ? `1px solid ${swatch.borderHex}`
                          : '1px solid rgba(255,255,255,0.25)',
                      }}
                    />
                    <span>{t.colors[swatch.name] ?? swatch.name}</span>
                  </button>
                );
              })}
            </div>
            {fieldErrors.selectedColor && (
              <p className="text-xs text-red-600 mt-1">{fieldErrors.selectedColor}</p>
            )}
          </div>
        </div>
      )}

      {/* Flow A: Custom-Made Bag */}
      {mode === 'custom' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label htmlFor="quote-bag-type" className="block text-xs font-semibold text-neutral-700 mb-1">
              {t.fieldBagType} *
            </label>
            <input
              id="quote-bag-type"
              type="text"
              value={bagType}
              onChange={(e) => setBagType(e.target.value)}
              placeholder={t.ui.placeholderBagType}
              className="w-full min-h-[44px] sm:min-h-0 px-3 py-2.5 sm:py-2 text-[16px] sm:text-sm border border-[#CFD4C9] rounded-[2px] focus:border-[#303C2B]"
            />
            {fieldErrors.bagType && (
              <p className="text-xs text-red-600 mt-1">{fieldErrors.bagType}</p>
            )}
          </div>

          <div>
            <label htmlFor="quote-material" className="block text-xs font-semibold text-neutral-700 mb-1">
              {t.fieldMaterial}
            </label>
            <input
              id="quote-material"
              type="text"
              value={material}
              onChange={(e) => setMaterial(e.target.value)}
              placeholder={t.ui.placeholderMaterial}
              className="w-full min-h-[44px] sm:min-h-0 px-3 py-2.5 sm:py-2 text-[16px] sm:text-sm border border-[#CFD4C9] rounded-[2px] focus:border-[#303C2B]"
            />
          </div>

          <div>
            <label htmlFor="quote-size" className="block text-xs font-semibold text-neutral-700 mb-1">
              {t.fieldSize}
            </label>
            <input
              id="quote-size"
              type="text"
              value={sizeSpec}
              onChange={(e) => setSizeSpec(e.target.value)}
              placeholder={t.ui.placeholderSize}
              className="w-full min-h-[44px] sm:min-h-0 px-3 py-2.5 sm:py-2 text-[16px] sm:text-sm border border-[#CFD4C9] rounded-[2px] focus:border-[#303C2B]"
            />
          </div>

          <div>
            <label htmlFor="quote-colors" className="block text-xs font-semibold text-neutral-700 mb-1">
              {t.fieldColours}
            </label>
            <input
              id="quote-colors"
              type="text"
              value={colorsRequested}
              onChange={(e) => setColorsRequested(e.target.value)}
              placeholder={t.ui.placeholderColors}
              className="w-full min-h-[44px] sm:min-h-0 px-3 py-2.5 sm:py-2 text-[16px] sm:text-sm border border-[#CFD4C9] rounded-[2px] focus:border-[#303C2B]"
            />
          </div>

          <div>
            <label htmlFor="quote-logo" className="block text-xs font-semibold text-neutral-700 mb-1">
              {t.fieldLogoBranding}
            </label>
            <input
              id="quote-logo"
              type="text"
              value={logoBranding}
              onChange={(e) => setLogoBranding(e.target.value)}
              placeholder={t.ui.placeholderLogo}
              className="w-full min-h-[44px] sm:min-h-0 px-3 py-2.5 sm:py-2 text-[16px] sm:text-sm border border-[#CFD4C9] rounded-[2px] focus:border-[#303C2B]"
            />
          </div>

          <div>
            <label htmlFor="quote-target-price" className="block text-xs font-semibold text-neutral-700 mb-1">
              {t.fieldTargetPrice}
            </label>
            <input
              id="quote-target-price"
              type="text"
              value={targetPrice}
              onChange={(e) => setTargetPrice(e.target.value)}
              placeholder={t.ui.placeholderTargetPrice}
              className="w-full min-h-[44px] sm:min-h-0 px-3 py-2.5 sm:py-2 text-[16px] sm:text-sm border border-[#CFD4C9] rounded-[2px] focus:border-[#303C2B]"
            />
          </div>

          <div>
            <label htmlFor="quote-market" className="block text-xs font-semibold text-neutral-700 mb-1">
              {t.fieldDestinationMarket}
            </label>
            <input
              id="quote-market"
              type="text"
              value={destinationMarket}
              onChange={(e) => setDestinationMarket(e.target.value)}
              placeholder={t.ui.placeholderMarket}
              className="w-full min-h-[44px] sm:min-h-0 px-3 py-2.5 sm:py-2 text-[16px] sm:text-sm border border-[#CFD4C9] rounded-[2px] focus:border-[#303C2B]"
            />
          </div>
        </div>
      )}

      {/* File Upload (Flow A & Flow B) */}
      {(mode === 'custom' || mode === 'upload') && (
        <div>
          <label htmlFor="quote-file-input" className="block text-xs font-semibold text-neutral-700 mb-1.5">
            {t.fieldUploadFiles} {mode === 'upload' ? '*' : ''}
          </label>
          <div className="border border-dashed border-neutral-300 rounded-[2px] p-5 bg-[#FAFAF8] text-center">
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept={ACCEPTED_QUOTE_FILE_ATTR}
              onChange={(e) => void handleFileAdd(e.target.files)}
              className="hidden"
              id="quote-file-input"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#111315] bg-white border border-neutral-300 hover:border-neutral-900 rounded-[2px] transition-colors cursor-pointer"
            >
              <Upload className="w-4 h-4" aria-hidden="true" />
              <span>{t.ui.chooseFilesBtn}</span>
            </button>
            <p className="text-xs text-neutral-500 mt-2">{t.fieldUploadHint}</p>

            {files.length > 0 && (
              <ul className="mt-3 space-y-2 text-start">
                {files.map((file, idx) => (
                  <li
                    key={`${file.name}-${idx}`}
                    className="flex items-center justify-between gap-3 px-3 py-2 bg-white border border-neutral-200 rounded-[2px] text-xs"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      {filePreviews[idx] ? (
                        <img
                          src={filePreviews[idx]}
                          alt={file.name}
                          className="w-9 h-9 object-cover rounded border border-neutral-200 shrink-0"
                        />
                      ) : (
                        <FileText className="w-5 h-5 text-neutral-500 shrink-0" />
                      )}
                      <div className="min-w-0">
                        <p className="font-medium text-neutral-800 truncate">{file.name}</p>
                        <p className="text-[11px] text-neutral-500 font-mono">
                          {(file.size / 1024).toFixed(0)} KB
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleFileRemove(idx)}
                      aria-label={`Remove ${file.name}`}
                      className="p-1 text-neutral-400 hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          {fieldErrors.attachments && (
            <p className="text-xs text-red-600 mt-1">{fieldErrors.attachments}</p>
          )}
        </div>
      )}

      {/* Flow B Modification Notes */}
      {mode === 'upload' && (
        <div>
          <label htmlFor="quote-mod-notes" className="block text-xs font-semibold text-neutral-700 mb-1">
            {t.fieldModificationNotes}
          </label>
          <textarea
            id="quote-mod-notes"
            rows={3}
            value={modificationNotes}
            onChange={(e) => setModificationNotes(e.target.value)}
            placeholder={t.ui.placeholderModNotes}
            className="w-full min-h-[44px] sm:min-h-0 px-3 py-2.5 sm:py-2 text-[16px] sm:text-sm border border-[#CFD4C9] rounded-[2px] focus:border-[#303C2B]"
          />
        </div>
      )}

      {/* Shared Quantity & Buyer Contact Fields */}
      <div className="pt-4 border-t border-neutral-200 grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="quote-quantity" className="block text-xs font-semibold text-neutral-700 mb-1">
            {t.fieldQuantity} *
          </label>
          <input
            id="quote-quantity"
            type="text"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            placeholder={t.ui.placeholderQty}
            className="w-full min-h-[44px] sm:min-h-0 px-3 py-2.5 sm:py-2 text-[16px] sm:text-sm border border-[#CFD4C9] rounded-[2px] focus:border-[#303C2B]"
          />
          {fieldErrors.quantity && (
            <p className="text-xs text-red-600 mt-1">{fieldErrors.quantity}</p>
          )}
        </div>

        <div>
          <label htmlFor="quote-company" className="block text-xs font-semibold text-neutral-700 mb-1">
            {t.fieldCompany}
          </label>
          <input
            id="quote-company"
            type="text"
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
            placeholder={t.ui.placeholderCompany}
            className="w-full min-h-[44px] sm:min-h-0 px-3 py-2.5 sm:py-2 text-[16px] sm:text-sm border border-[#CFD4C9] rounded-[2px] focus:border-[#303C2B]"
          />
        </div>

        <div>
          <label htmlFor="quote-name" className="block text-xs font-semibold text-neutral-700 mb-1">
            {t.fieldYourName} *
          </label>
          <input
            id="quote-name"
            type="text"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder={t.ui.placeholderFullName}
            className="w-full min-h-[44px] sm:min-h-0 px-3 py-2.5 sm:py-2 text-[16px] sm:text-sm border border-[#CFD4C9] rounded-[2px] focus:border-[#303C2B]"
          />
          {fieldErrors.customerName && (
            <p className="text-xs text-red-600 mt-1">{fieldErrors.customerName}</p>
          )}
        </div>

        <div>
          <label htmlFor="quote-whatsapp" className="block text-xs font-semibold text-neutral-700 mb-1">
            {t.fieldWhatsApp} *
          </label>
          <input
            id="quote-whatsapp"
            type="tel"
            value={whatsapp}
            onChange={(e) => setWhatsapp(e.target.value)}
            placeholder="+44 7700 900123"
            className="w-full min-h-[44px] sm:min-h-0 px-3 py-2.5 sm:py-2 text-[16px] sm:text-sm border border-[#CFD4C9] rounded-[2px] focus:border-[#303C2B]"
          />
          {fieldErrors.whatsapp && (
            <p className="text-xs text-red-600 mt-1">{fieldErrors.whatsapp}</p>
          )}
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="quote-email" className="block text-xs font-semibold text-neutral-700 mb-1">
            {t.fieldEmail} *
          </label>
          <input
            id="quote-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="buyer@company.com"
            className="w-full min-h-[44px] sm:min-h-0 px-3 py-2.5 sm:py-2 text-[16px] sm:text-sm border border-[#CFD4C9] rounded-[2px] focus:border-[#303C2B]"
          />
          {fieldErrors.email && (
            <p className="text-xs text-red-600 mt-1">{fieldErrors.email}</p>
          )}
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="quote-message" className="block text-xs font-semibold text-neutral-700 mb-1">
            {t.fieldMessage}
          </label>
          <textarea
            id="quote-message"
            rows={3}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={t.ui.placeholderMessage}
            className="w-full min-h-[44px] sm:min-h-0 px-3 py-2.5 sm:py-2 text-[16px] sm:text-sm border border-[#CFD4C9] rounded-[2px] focus:border-[#303C2B]"
          />
        </div>
      </div>

      <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2.5 sm:gap-3 pt-2">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="w-full sm:w-auto min-h-[44px] px-4 py-2.5 text-sm font-medium text-[#4A534E] hover:text-[#172027] border border-[#DDE0D8] sm:border-0 rounded-[2px] cursor-pointer"
          >
            {t.closeBtn}
          </button>
        )}
        <button
          type="submit"
          disabled={submitting}
          className="w-full sm:w-auto min-h-[48px] sm:min-h-0 px-6 py-3 sm:py-2.5 text-sm font-semibold text-white bg-[#303C2B] hover:bg-[#232D20] disabled:opacity-60 rounded-[2px] transition-colors cursor-pointer whitespace-nowrap"
        >
          {submitting ? t.submittingBtn : t.submitQuoteBtn}
        </button>
      </div>
    </form>
  );
}
