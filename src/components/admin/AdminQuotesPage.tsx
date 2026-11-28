import { useMemo, useState, type FormEvent } from 'react';
import {
  Check,
  ClipboardList,
  Copy,
  Download,
  Eye,
  FileText,
  Mail,
  Paperclip,
  Plus,
  Search,
  Send,
  Trash2,
} from 'lucide-react';
import type {
  QuoteAttachment,
  QuoteLineItem,
  QuoteRequestRecord,
  QuoteStatus,
} from '../../types/baglongfan';
import {
  buildWhatsAppUrl,
  calculateQuoteTotals,
  formatOwnerQuoteReplyForWhatsApp,
  VALID_QUOTE_STATUSES,
} from '../../utils/quoteLogic';
import { WhatsAppOfficialIcon } from '../FloatingWhatsAppButton';

const STATUS_BADGE_STYLE: Record<QuoteStatus, string> = {
  New: 'bg-amber-50 text-amber-800 border-amber-200',
  'Quote Sent': 'bg-sky-50 text-sky-800 border-sky-200',
  Confirmed: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  'In Production': 'bg-indigo-50 text-indigo-800 border-indigo-200',
};

interface AdminQuotesPageProps {
  quotes: QuoteRequestRecord[];
  selectedQuoteId: string | null;
  onSelectQuote: (id: string) => void;
  previewUrls: Record<string, string>;
  onStatusChange: (quoteId: string, status: QuoteStatus) => Promise<void> | void;
  onDeleteQuote?: (quoteId: string) => Promise<void> | void;
  onDownloadOrViewFile: (att: QuoteAttachment, mode: 'view' | 'download') => Promise<void> | void;
  // Reply builder controlled state
  lineItems: QuoteLineItem[];
  setLineItems: (updater: (prev: QuoteLineItem[]) => QuoteLineItem[]) => void;
  moq: string;
  setMoq: (v: string) => void;
  sampleCost: string;
  setSampleCost: (v: string) => void;
  sampleLeadTime: string;
  setSampleLeadTime: (v: string) => void;
  productionLeadTime: string;
  setProductionLeadTime: (v: string) => void;
  shippingOptions: string;
  setShippingOptions: (v: string) => void;
  replyMessage: string;
  setReplyMessage: (v: string) => void;
  replySending: boolean;
  replyFeedback: string;
  onSendReply: (e: FormEvent) => void;
}

export function AdminQuotesPage({
  quotes,
  selectedQuoteId,
  onSelectQuote,
  previewUrls,
  onStatusChange,
  onDeleteQuote,
  onDownloadOrViewFile,
  lineItems,
  setLineItems,
  moq,
  setMoq,
  sampleCost,
  setSampleCost,
  sampleLeadTime,
  setSampleLeadTime,
  productionLeadTime,
  setProductionLeadTime,
  shippingOptions,
  setShippingOptions,
  replyMessage,
  setReplyMessage,
  replySending,
  replyFeedback,
  onSendReply,
}: AdminQuotesPageProps) {
  const [statusFilter, setStatusFilter] = useState<'All' | QuoteStatus>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedWhatsApp, setCopiedWhatsApp] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const selectedQuote = useMemo(
    () => quotes.find((q) => q.id === selectedQuoteId) ?? null,
    [quotes, selectedQuoteId]
  );

  const filteredQuotes = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return quotes.filter((q) => {
      if (statusFilter !== 'All' && q.status !== statusFilter) return false;
      if (!query) return true;
      return (
        q.referenceCode.toLowerCase().includes(query) ||
        q.customerName.toLowerCase().includes(query) ||
        q.whatsapp.toLowerCase().includes(query) ||
        q.email.toLowerCase().includes(query) ||
        (q.referenceModelCode || '').toLowerCase().includes(query) ||
        (q.bagType || '').toLowerCase().includes(query)
      );
    });
  }, [quotes, statusFilter, searchQuery]);

  const statusCounts = useMemo(() => {
    const map: Record<QuoteStatus, number> = {
      New: 0,
      'Quote Sent': 0,
      Confirmed: 0,
      'In Production': 0,
    };
    for (const q of quotes) {
      if (map[q.status] !== undefined) map[q.status] += 1;
    }
    return map;
  }, [quotes]);

  const calculatedTotals = useMemo(() => calculateQuoteTotals(lineItems), [lineItems]);

  const whatsAppQuotePreview = useMemo(() => {
    if (!selectedQuote) return '';
    return formatOwnerQuoteReplyForWhatsApp({
      referenceCode: selectedQuote.referenceCode,
      customerName: selectedQuote.customerName,
      lineItems,
      moq,
      sampleCost,
      sampleLeadTime,
      productionLeadTime,
      shippingOptions,
      message: replyMessage,
    });
  }, [
    selectedQuote,
    lineItems,
    moq,
    sampleCost,
    sampleLeadTime,
    productionLeadTime,
    shippingOptions,
    replyMessage,
  ]);

  return (
    <div className="space-y-5">
      {/* Page Header & Filters */}
      <div className="bg-white border border-[#E3E6DF] rounded-xl p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#303C2B]">
              WHOLESALE ORDERS & RFQS
            </p>
            <h1 className="text-xl font-bold text-[#172027] mt-0.5">Buyer Quote Requests</h1>
            <p className="text-xs sm:text-sm text-[#58625D] mt-0.5">
              Inspect submitted quote briefs, view buyer reference photos, and send itemized factory
              quotes by email or WhatsApp.
            </p>
          </div>

          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0">
            <div className="relative flex-1 sm:flex-initial">
              <Search className="w-4 h-4 text-[#727C77] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search buyer, WhatsApp, ref..."
                aria-label="Search quote requests"
                className="w-full sm:w-56 ps-9 pe-3 py-2 text-xs sm:text-sm bg-white border border-[#CFD4C9] rounded-lg focus:border-[#303C2B]"
              />
            </div>
            <select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'All' | QuoteStatus)}
              className="px-3 py-2 text-xs sm:text-sm bg-white border border-[#CFD4C9] rounded-lg focus:border-[#303C2B] shrink-0"
            >
              <option value="All">All Statuses ({quotes.length})</option>
              {VALID_QUOTE_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s} ({statusCounts[s]})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Status Summary Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-3 border-t border-[#EFEFEA]">
          {VALID_QUOTE_STATUSES.map((status) => {
            const active = statusFilter === status;
            return (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(active ? 'All' : status)}
                className={`flex items-center justify-between px-3 py-2 rounded-lg border text-xs transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#303C2B] text-white border-[#303C2B]'
                    : 'bg-[#F9FAF8] text-[#4A534E] border-[#E3E6DF] hover:border-[#303C2B]/40'
                }`}
              >
                <span className="font-semibold truncate">{status}</span>
                <span
                  className={`font-mono font-bold px-1.5 py-0.5 rounded ${
                    active ? 'bg-white/20 text-white' : 'bg-white text-[#172027]'
                  }`}
                >
                  {statusCounts[status]}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Master-Detail Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Quote Queue */}
        <div className="lg:col-span-5 bg-white border border-[#E3E6DF] rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-[#EFEFEA] bg-[#FAFAF8] flex items-center justify-between">
            <span className="text-xs font-semibold text-[#58625D] uppercase tracking-wider">
              Request Queue
            </span>
            <span className="text-xs font-mono text-[#58625D]">
              {filteredQuotes.length} shown
            </span>
          </div>

          {filteredQuotes.length === 0 ? (
            <div className="p-10 text-center space-y-2">
              <ClipboardList className="w-8 h-8 text-[#A6B0A8] mx-auto" />
              <p className="text-sm font-semibold text-[#172027]">No matching quote requests</p>
              <p className="text-xs text-[#58625D]">
                Try clearing the search query or switching status filter.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-[#EFEFEA] max-h-[70vh] overflow-y-auto">
              {filteredQuotes.map((q) => {
                const active = q.id === selectedQuoteId;
                const requestTitle =
                  q.type === 'reference'
                    ? `${q.referenceModelCode} · ${q.referenceModelName}`
                    : q.type === 'custom'
                    ? q.bagType || 'Custom Bag Request'
                    : 'Uploaded Bag Inspiration';
                return (
                  <li key={q.id}>
                    <button
                      type="button"
                      onClick={() => onSelectQuote(q.id)}
                      className={`w-full text-start p-4 transition-colors cursor-pointer border-s-2 ${
                        active
                          ? 'bg-[#F5F6F3] border-s-[#303C2B]'
                          : 'border-s-transparent hover:bg-[#FAFAF8]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="font-mono text-xs font-semibold text-[#172027]">
                          {q.referenceCode}
                        </span>
                        <span
                          className={`text-[11px] font-semibold px-2 py-0.5 rounded border ${STATUS_BADGE_STYLE[q.status]}`}
                        >
                          {q.status}
                        </span>
                      </div>
                      <p className="text-sm font-bold text-[#172027] truncate">{q.customerName}</p>
                      <p className="text-xs text-[#58625D] font-mono mt-0.5">{q.whatsapp}</p>
                      <div className="flex items-center justify-between gap-2 text-xs text-[#58625D] mt-2">
                        <span className="truncate">{requestTitle}</span>
                        <span className="shrink-0 font-mono font-medium">{q.quantity}</span>
                      </div>
                      {q.attachments.length > 0 && (
                        <p className="text-[11px] text-[#303C2B] mt-1.5 inline-flex items-center gap-1 font-medium">
                          <Paperclip className="w-3 h-3" />
                          <span>{q.attachments.length} file(s) attached</span>
                        </p>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Right Quote Detail & Reply Builder */}
        <div className="lg:col-span-7 bg-white border border-[#E3E6DF] rounded-xl p-5 sm:p-6 space-y-6">
          {!selectedQuote ? (
            <div className="py-16 text-center space-y-2">
              <ClipboardList className="w-9 h-9 text-[#A6B0A8] mx-auto" />
              <p className="text-sm font-semibold text-[#172027]">No Quote Selected</p>
              <p className="text-xs text-[#58625D]">
                Select a quote request on the left to inspect specifications and prepare a reply.
              </p>
            </div>
          ) : (
            <>
              {/* Quote Header */}
              <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-[#EFEFEA]">
                <div>
                  <div className="flex items-center gap-2 text-xs text-[#58625D] mb-1">
                    <span className="font-mono font-bold text-[#172027]">
                      {selectedQuote.referenceCode}
                    </span>
                    <span>·</span>
                    <span className="capitalize">{selectedQuote.type} Request</span>
                    <span>·</span>
                    <span>{new Date(selectedQuote.createdAt).toLocaleDateString()}</span>
                  </div>
                  <h2 className="text-xl font-bold text-[#172027]">{selectedQuote.customerName}</h2>
                  {selectedQuote.companyName && (
                    <p className="text-sm text-[#58625D]">{selectedQuote.companyName}</p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <label htmlFor="admin-status-select" className="text-xs font-medium text-[#58625D]">
                    Status
                  </label>
                  <select
                    id="admin-status-select"
                    value={selectedQuote.status}
                    onChange={(e) =>
                      void onStatusChange(selectedQuote.id, e.target.value as QuoteStatus)
                    }
                    className="px-3 py-1.5 text-xs font-semibold border border-[#CFD4C9] rounded-lg bg-white"
                  >
                    {VALID_QUOTE_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>

                  {onDeleteQuote && (
                    confirmDeleteId === selectedQuote.id ? (
                      <div className="inline-flex items-center gap-1.5 bg-red-50 border border-red-200 rounded-lg px-2 py-1">
                        <button
                          type="button"
                          disabled={deletingId === selectedQuote.id}
                          onClick={async () => {
                            setDeletingId(selectedQuote.id);
                            try {
                              await onDeleteQuote(selectedQuote.id);
                              setConfirmDeleteId(null);
                            } finally {
                              setDeletingId(null);
                            }
                          }}
                          className="text-[11px] font-semibold text-red-700 hover:underline cursor-pointer"
                        >
                          {deletingId === selectedQuote.id ? 'Deleting...' : 'Confirm Delete'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="text-[11px] text-[#58625D] hover:text-[#172027] cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(selectedQuote.id)}
                        aria-label={`Delete quote ${selectedQuote.referenceCode}`}
                        title="Delete quote request"
                        className="p-1.5 text-[#727C77] hover:text-red-600 border border-[#E3E6DF] rounded-lg cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )
                  )}
                </div>
              </div>

              {/* Direct Buyer Contact Buttons */}
              <div className="flex flex-wrap items-center gap-2.5 text-xs">
                <a
                  href={buildWhatsAppUrl(
                    selectedQuote.whatsapp,
                    `Hello ${selectedQuote.customerName}, regarding your Longfan Bags quote request ${selectedQuote.referenceCode}:`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 font-semibold text-white bg-[#25D366] hover:bg-[#1EBE5D] rounded-lg transition-colors"
                >
                  <WhatsAppOfficialIcon className="w-4 h-4" />
                  <span>WhatsApp: {selectedQuote.whatsapp}</span>
                </a>
                <a
                  href={`mailto:${selectedQuote.email}?subject=${encodeURIComponent(
                    `Longfan Bags Quote ${selectedQuote.referenceCode}`
                  )}`}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 font-medium text-[#172027] border border-[#CFD4C9] hover:border-[#172027] rounded-lg transition-colors"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>{selectedQuote.email}</span>
                </a>
              </div>

              {/* Buyer Specifications Card */}
              <div className="bg-[#F9FAF8] border border-[#E3E6DF] rounded-xl p-4">
                <h3 className="text-xs font-bold text-[#303C2B] uppercase tracking-wider mb-3">
                  Requested Specifications
                </h3>
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5 text-sm">
                  <div>
                    <dt className="text-xs text-[#58625D]">Quantity</dt>
                    <dd className="font-semibold text-[#172027]">{selectedQuote.quantity}</dd>
                  </div>
                  {selectedQuote.referenceModelCode && (
                    <div>
                      <dt className="text-xs text-[#58625D]">Reference Model</dt>
                      <dd className="font-semibold text-[#172027]">
                        {selectedQuote.referenceModelCode} — {selectedQuote.referenceModelName}
                      </dd>
                    </div>
                  )}
                  {selectedQuote.selectedColor && (
                    <div>
                      <dt className="text-xs text-[#58625D]">Selected Colour</dt>
                      <dd className="font-medium text-[#172027]">{selectedQuote.selectedColor}</dd>
                    </div>
                  )}
                  {selectedQuote.bagType && (
                    <div>
                      <dt className="text-xs text-[#58625D]">Bag Type</dt>
                      <dd className="font-medium text-[#172027]">{selectedQuote.bagType}</dd>
                    </div>
                  )}
                  {selectedQuote.material && (
                    <div>
                      <dt className="text-xs text-[#58625D]">Material</dt>
                      <dd className="text-[#172027]">{selectedQuote.material}</dd>
                    </div>
                  )}
                  {selectedQuote.sizeSpec && (
                    <div>
                      <dt className="text-xs text-[#58625D]">Dimensions</dt>
                      <dd className="font-mono text-xs text-[#172027]">{selectedQuote.sizeSpec}</dd>
                    </div>
                  )}
                  {selectedQuote.colorsRequested && (
                    <div>
                      <dt className="text-xs text-[#58625D]">Colours Requested</dt>
                      <dd className="text-[#172027]">{selectedQuote.colorsRequested}</dd>
                    </div>
                  )}
                  {selectedQuote.logoBranding && (
                    <div>
                      <dt className="text-xs text-[#58625D]">Logo / Branding</dt>
                      <dd className="text-[#172027]">{selectedQuote.logoBranding}</dd>
                    </div>
                  )}
                  {selectedQuote.targetPrice && (
                    <div>
                      <dt className="text-xs text-[#58625D]">Target Price</dt>
                      <dd className="font-mono text-[#172027]">{selectedQuote.targetPrice}</dd>
                    </div>
                  )}
                  {selectedQuote.destinationMarket && (
                    <div>
                      <dt className="text-xs text-[#58625D]">Destination Market</dt>
                      <dd className="text-[#172027]">{selectedQuote.destinationMarket}</dd>
                    </div>
                  )}
                </dl>

                {selectedQuote.modificationNotes && (
                  <div className="mt-3 pt-3 border-t border-[#E3E6DF]">
                    <p className="text-xs text-[#58625D] mb-1">Modification / Style Notes</p>
                    <p className="text-sm text-[#172027] whitespace-pre-wrap">
                      {selectedQuote.modificationNotes}
                    </p>
                  </div>
                )}

                {selectedQuote.message && (
                  <div className="mt-3 pt-3 border-t border-[#E3E6DF]">
                    <p className="text-xs text-[#58625D] mb-1">Customer Message</p>
                    <p className="text-sm text-[#172027] whitespace-pre-wrap">
                      {selectedQuote.message}
                    </p>
                  </div>
                )}
              </div>

              {/* Uploaded Reference Attachments */}
              {selectedQuote.attachments.length > 0 && (
                <div className="space-y-2.5">
                  <h3 className="text-xs font-bold text-[#303C2B] uppercase tracking-wider">
                    Uploaded Reference Files ({selectedQuote.attachments.length})
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {selectedQuote.attachments.map((att) => (
                      <div
                        key={att.id}
                        className="border border-[#E3E6DF] rounded-lg p-3 flex items-center gap-3 bg-white"
                      >
                        {previewUrls[att.id] ? (
                          <img
                            src={previewUrls[att.id]}
                            alt={att.originalName}
                            className="w-14 h-14 object-cover rounded border border-[#E3E6DF] shrink-0"
                          />
                        ) : (
                          <div className="w-14 h-14 rounded bg-[#F5F6F3] flex items-center justify-center shrink-0">
                            <FileText className="w-6 h-6 text-[#58625D]" />
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-semibold text-[#172027] truncate">
                            {att.originalName}
                          </p>
                          <p className="text-[11px] font-mono text-[#58625D]">
                            {(att.sizeBytes / 1024).toFixed(0)} KB
                          </p>
                          <div className="flex items-center gap-3 mt-1.5">
                            <button
                              type="button"
                              onClick={() => void onDownloadOrViewFile(att, 'view')}
                              className="inline-flex items-center gap-1 text-xs font-semibold text-[#303C2B] hover:underline cursor-pointer"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>View</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => void onDownloadOrViewFile(att, 'download')}
                              className="inline-flex items-center gap-1 text-xs font-medium text-[#58625D] hover:underline cursor-pointer"
                            >
                              <Download className="w-3.5 h-3.5" />
                              <span>Download</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Wholesale Quote Reply Form */}
              <form onSubmit={onSendReply} className="pt-5 border-t border-[#EFEFEA] space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base font-bold text-[#172027]">Send Wholesale Quote Reply</h3>
                  <span className="text-xs font-mono font-semibold text-[#303C2B] tabular-nums">
                    Subtotal: ${calculatedTotals.subtotalUsd.toFixed(2)} USD
                  </span>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#4A534E]">
                      Itemized Pricing (USD)
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setLineItems((prev) => [
                          ...prev,
                          { description: '', quantity: 100, unitPriceUsd: 0 },
                        ])
                      }
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#303C2B] hover:underline cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Line Item</span>
                    </button>
                  </div>

                  {lineItems.map((item, idx) => (
                    <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                      <input
                        type="text"
                        aria-label={`Line item ${idx + 1} description`}
                        value={item.description}
                        onChange={(e) =>
                          setLineItems((prev) =>
                            prev.map((row, i) =>
                              i === idx ? { ...row, description: e.target.value } : row
                            )
                          )
                        }
                        placeholder="Item description"
                        className="col-span-6 px-2.5 py-1.5 text-xs border border-[#CFD4C9] rounded-md"
                      />
                      <input
                        type="number"
                        min={1}
                        aria-label={`Line item ${idx + 1} quantity`}
                        value={item.quantity}
                        onChange={(e) =>
                          setLineItems((prev) =>
                            prev.map((row, i) =>
                              i === idx
                                ? { ...row, quantity: Number(e.target.value) || 0 }
                                : row
                            )
                          )
                        }
                        placeholder="Qty"
                        className="col-span-2 px-2 py-1.5 text-xs font-mono border border-[#CFD4C9] rounded-md"
                      />
                      <input
                        type="number"
                        step="0.01"
                        min={0}
                        aria-label={`Line item ${idx + 1} unit price`}
                        value={item.unitPriceUsd}
                        onChange={(e) =>
                          setLineItems((prev) =>
                            prev.map((row, i) =>
                              i === idx
                                ? { ...row, unitPriceUsd: Number(e.target.value) || 0 }
                                : row
                            )
                          )
                        }
                        placeholder="USD"
                        className="col-span-3 px-2 py-1.5 text-xs font-mono border border-[#CFD4C9] rounded-md"
                      />
                      <button
                        type="button"
                        disabled={lineItems.length <= 1}
                        onClick={() => setLineItems((prev) => prev.filter((_, i) => i !== idx))}
                        aria-label="Remove line item"
                        className="col-span-1 flex justify-center text-[#727C77] hover:text-red-600 disabled:opacity-30 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-[#58625D] mb-1">MOQ</label>
                    <input
                      type="text"
                      value={moq}
                      onChange={(e) => setMoq(e.target.value)}
                      placeholder="e.g. 300 pcs per colour"
                      className="w-full px-3 py-1.5 text-xs border border-[#CFD4C9] rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#58625D] mb-1">
                      Sample Cost
                    </label>
                    <input
                      type="text"
                      value={sampleCost}
                      onChange={(e) => setSampleCost(e.target.value)}
                      placeholder="e.g. $45 USD (refundable)"
                      className="w-full px-3 py-1.5 text-xs border border-[#CFD4C9] rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#58625D] mb-1">
                      Sample Lead Time
                    </label>
                    <input
                      type="text"
                      value={sampleLeadTime}
                      onChange={(e) => setSampleLeadTime(e.target.value)}
                      placeholder="e.g. 7–10 days"
                      className="w-full px-3 py-1.5 text-xs border border-[#CFD4C9] rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#58625D] mb-1">
                      Production Lead Time
                    </label>
                    <input
                      type="text"
                      value={productionLeadTime}
                      onChange={(e) => setProductionLeadTime(e.target.value)}
                      placeholder="e.g. 25–30 days"
                      className="w-full px-3 py-1.5 text-xs border border-[#CFD4C9] rounded-md"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-[#58625D] mb-1">
                      Shipping Options
                    </label>
                    <input
                      type="text"
                      value={shippingOptions}
                      onChange={(e) => setShippingOptions(e.target.value)}
                      className="w-full px-3 py-1.5 text-xs border border-[#CFD4C9] rounded-md"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-[#58625D] mb-1">
                      Notes to Buyer
                    </label>
                    <textarea
                      rows={2}
                      value={replyMessage}
                      onChange={(e) => setReplyMessage(e.target.value)}
                      placeholder="Additional terms, payment milestone, or colour swatch notes..."
                      className="w-full px-3 py-1.5 text-xs border border-[#CFD4C9] rounded-md"
                    />
                  </div>
                </div>

                {replyFeedback && (
                  <p className="text-xs font-medium text-[#2E7D32] bg-[#EEF5EE] border border-[#C5DEC6] px-3 py-2 rounded-lg">
                    {replyFeedback}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <button
                    type="submit"
                    disabled={replySending}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#303C2B] hover:bg-[#232D20] disabled:opacity-60 rounded-lg cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{replySending ? 'Sending...' : 'Save & Send Quote'}</span>
                  </button>

                  <a
                    href={buildWhatsAppUrl(selectedQuote.whatsapp, whatsAppQuotePreview)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#25D366] hover:bg-[#1EBE5D] rounded-lg transition-colors"
                  >
                    <WhatsAppOfficialIcon className="w-3.5 h-3.5" />
                    <span>Open in WhatsApp</span>
                  </a>

                  <button
                    type="button"
                    onClick={() => {
                      void navigator.clipboard?.writeText(whatsAppQuotePreview);
                      setCopiedWhatsApp(true);
                      setTimeout(() => setCopiedWhatsApp(false), 2000);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#58625D] hover:text-[#172027] border border-[#E3E6DF] rounded-lg cursor-pointer"
                  >
                    {copiedWhatsApp ? (
                      <Check className="w-3.5 h-3.5 text-[#2E7D32]" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>{copiedWhatsApp ? 'Copied' : 'Copy Text'}</span>
                  </button>
                </div>
              </form>

              {/* Previous Replies */}
              {selectedQuote.replies.length > 0 && (
                <div className="pt-4 border-t border-[#EFEFEA] space-y-2.5">
                  <h4 className="text-xs font-bold text-[#58625D] uppercase tracking-wider">
                    Sent Quote History ({selectedQuote.replies.length})
                  </h4>
                  {selectedQuote.replies.map((rep) => (
                    <div
                      key={rep.id}
                      className="p-3.5 rounded-lg bg-[#F9FAF8] border border-[#E3E6DF] text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between font-mono text-[#58625D]">
                        <span>Subtotal: ${rep.subtotalUsd.toFixed(2)} USD</span>
                        <span>{new Date(rep.createdAt).toLocaleString()}</span>
                      </div>
                      {rep.moq && <p className="text-[#172027]">MOQ: {rep.moq}</p>}
                      {rep.message && <p className="text-[#4A534E]">{rep.message}</p>}
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
