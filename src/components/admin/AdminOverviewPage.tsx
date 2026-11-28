import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Download,
  Globe,
  Inbox,
  Mail,
  Package,
  Phone,
  Plus,
  Settings,
  Upload,
} from 'lucide-react';
import { SUPPORTED_LANGUAGES } from '../../i18n/translations';
import type {
  ContactInquiryRecord,
  EmailLogRecord,
  QuoteRequestRecord,
  QuoteStatus,
  ReferenceProduct,
  SiteContactSettings,
} from '../../types/baglongfan';
import {
  DEFAULT_SITE_SETTINGS,
  normalizeLanguageCode,
  resolveDisplayEmail,
  resolveDisplayPhone,
  resolveEnabledLanguages,
} from '../../utils/siteSettings';
import type { AdminSectionRoute } from '../../utils/router';
import { AdminAnalyticsChart } from './AdminAnalyticsChart';

interface AdminOverviewPageProps {
  products: ReferenceProduct[];
  quotes: QuoteRequestRecord[];
  inquiries: ContactInquiryRecord[];
  emailLogs: EmailLogRecord[];
  siteSettings?: SiteContactSettings;
  storageMode: string;
  onSelectSection: (section: AdminSectionRoute) => void;
  onOpenQuote: (quoteId: string) => void;
}

const STATUS_STYLE: Record<QuoteStatus, string> = {
  New: 'bg-amber-50 text-amber-800 border-amber-200',
  'Quote Sent': 'bg-sky-50 text-sky-800 border-sky-200',
  Confirmed: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  'In Production': 'bg-indigo-50 text-indigo-800 border-indigo-200',
};

export function AdminOverviewPage({
  products,
  quotes,
  inquiries,
  emailLogs,
  siteSettings = DEFAULT_SITE_SETTINGS,
  storageMode,
  onSelectSection,
  onOpenQuote,
}: AdminOverviewPageProps) {
  const publishedCount = products.filter((p) => p.isActive !== false).length;
  const draftCount = products.length - publishedCount;
  const newQuotesCount = quotes.filter((q) => q.status === 'New').length;
  const activeProductionCount = quotes.filter(
    (q) => q.status === 'Confirmed' || q.status === 'In Production'
  ).length;

  const recentQuotes = quotes.slice(0, 5);
  const recentInquiries = inquiries.slice(0, 4);
  const defaultLangCode = normalizeLanguageCode(siteSettings.defaultLanguage);
  const defaultLangLabel =
    SUPPORTED_LANGUAGES.find((l) => l.code === defaultLangCode)?.label ?? 'English';
  const enabledLangs = resolveEnabledLanguages(siteSettings);

  return (
    <div className="space-y-6">
      {/* Welcome & Quick Action Header */}
      <div className="bg-white border border-[#E3E6DF] rounded-xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#303C2B]">
            LONGFAN BAGS · BACKEND OVERVIEW
          </p>
          <h1 className="text-xl sm:text-2xl font-bold text-[#172027] mt-1">
            Operations Dashboard
          </h1>
          <p className="text-xs sm:text-sm text-[#58625D] mt-1">
            Manage published bag models, respond to wholesale quote briefs, review contact
            messages, and keep live business contact details updated.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onSelectSection('products')}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white bg-[#303C2B] hover:bg-[#232D20] rounded-lg transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Manage Products</span>
          </button>
          <button
            type="button"
            onClick={() => onSelectSection('products')}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#172027] bg-white hover:bg-[#F5F6F3] border border-[#CFD4C9] rounded-lg transition-colors cursor-pointer"
          >
            <Upload className="w-4 h-4 text-[#303C2B]" />
            <span>Upload PDF Catalog</span>
          </button>
          <a
            href="/api/catalog.pdf"
            download="Longfan-Bags-Reference-Catalog.pdf"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#172027] bg-[#F5F6F3] hover:bg-[#E8EBE4] border border-[#DDE0D8] rounded-lg transition-colors"
          >
            <Download className="w-4 h-4 text-[#303C2B]" />
            <span>PDF Catalog</span>
          </a>
        </div>
      </div>

      {/* 4 KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => onSelectSection('products')}
          className="text-start bg-white border border-[#E3E6DF] hover:border-[#303C2B] rounded-xl p-5 transition-colors cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-[#58625D]">Published Models</span>
            <span className="w-9 h-9 rounded-lg bg-[#F0F4EC] text-[#303C2B] inline-flex items-center justify-center">
              <Package className="w-4 h-4" />
            </span>
          </div>
          <p className="text-3xl font-bold text-[#172027] font-mono tabular-nums">
            {publishedCount}
          </p>
          <p className="text-xs text-[#58625D] mt-1.5 flex items-center justify-between">
            <span>
              {products.length} total · {draftCount} draft
            </span>
            <ArrowRight className="w-3.5 h-3.5 text-[#303C2B] opacity-70 group-hover:translate-x-0.5 transition-transform" />
          </p>
        </button>

        <button
          type="button"
          onClick={() => onSelectSection('quotes')}
          className="text-start bg-white border border-[#E3E6DF] hover:border-[#303C2B] rounded-xl p-5 transition-colors cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-[#58625D]">New Quote Requests</span>
            <span className="w-9 h-9 rounded-lg bg-amber-50 text-amber-700 inline-flex items-center justify-center">
              <ClipboardList className="w-4 h-4" />
            </span>
          </div>
          <p className="text-3xl font-bold text-[#172027] font-mono tabular-nums">
            {newQuotesCount}
          </p>
          <p className="text-xs text-[#58625D] mt-1.5 flex items-center justify-between">
            <span>{quotes.length} total submitted</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#303C2B] opacity-70 group-hover:translate-x-0.5 transition-transform" />
          </p>
        </button>

        <button
          type="button"
          onClick={() => onSelectSection('quotes')}
          className="text-start bg-white border border-[#E3E6DF] hover:border-[#303C2B] rounded-xl p-5 transition-colors cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-[#58625D]">Confirmed &amp; Production</span>
            <span className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-700 inline-flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </span>
          </div>
          <p className="text-3xl font-bold text-[#172027] font-mono tabular-nums">
            {activeProductionCount}
          </p>
          <p className="text-xs text-[#58625D] mt-1.5 flex items-center justify-between">
            <span>Active wholesale orders</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#303C2B] opacity-70 group-hover:translate-x-0.5 transition-transform" />
          </p>
        </button>

        <button
          type="button"
          onClick={() => onSelectSection('inquiries')}
          className="text-start bg-white border border-[#E3E6DF] hover:border-[#303C2B] rounded-xl p-5 transition-colors cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-[#58625D]">Contact Messages</span>
            <span className="w-9 h-9 rounded-lg bg-sky-50 text-sky-700 inline-flex items-center justify-center">
              <Inbox className="w-4 h-4" />
            </span>
          </div>
          <p className="text-3xl font-bold text-[#172027] font-mono tabular-nums">
            {inquiries.length}
          </p>
          <p className="text-xs text-[#58625D] mt-1.5 flex items-center justify-between">
            <span>{emailLogs.length} emails logged</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#303C2B] opacity-70 group-hover:translate-x-0.5 transition-transform" />
          </p>
        </button>
      </div>

      {/* 30-Day Recharts Lead Analytics */}
      <AdminAnalyticsChart quotes={quotes} inquiries={inquiries} />

      {/* Live Contact & Website Language Status Strip */}
      <div className="bg-white border border-[#E3E6DF] rounded-xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 flex-1">
          <div className="flex items-start gap-2.5">
            <span className="w-8 h-8 rounded-lg bg-[#F5F6F3] text-[#303C2B] inline-flex items-center justify-center shrink-0">
              <Phone className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#58625D]">
                WhatsApp &amp; Phone
              </p>
              <p className="text-xs font-mono font-semibold text-[#172027] truncate mt-0.5">
                {resolveDisplayPhone(siteSettings)}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <span className="w-8 h-8 rounded-lg bg-[#F5F6F3] text-[#303C2B] inline-flex items-center justify-center shrink-0">
              <Mail className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#58625D]">
                Business Email
              </p>
              <p className="text-xs font-mono font-semibold text-[#172027] truncate mt-0.5">
                {resolveDisplayEmail(siteSettings)}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <span className="w-8 h-8 rounded-lg bg-[#F5F6F3] text-[#303C2B] inline-flex items-center justify-center shrink-0">
              <Globe className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#58625D]">
                Website Languages
              </p>
              <p className="text-xs font-semibold text-[#172027] truncate mt-0.5">
                Default: {defaultLangLabel} · {enabledLangs.length} active
              </p>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onSelectSection('settings')}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#303C2B] bg-[#F5F6F3] hover:bg-[#E8EBE4] border border-[#DDE0D8] rounded-lg transition-colors cursor-pointer shrink-0"
        >
          <Settings className="w-3.5 h-3.5" />
          <span>Edit Contact &amp; Languages</span>
        </button>
      </div>

      {/* Main Two-Column Activity Area */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Recent Quote Requests */}
        <div className="lg:col-span-7 bg-white border border-[#E3E6DF] rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-[#EFEFEA] flex items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-[#172027]">Recent Quote Requests</h2>
              <p className="text-xs text-[#58625D]">Click any request to open the Quote Manager</p>
            </div>
            <button
              type="button"
              onClick={() => onSelectSection('quotes')}
              className="text-xs font-semibold text-[#303C2B] hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {recentQuotes.length === 0 ? (
            <div className="p-10 text-center space-y-2">
              <ClipboardList className="w-8 h-8 text-[#A6B0A8] mx-auto" />
              <p className="text-sm font-semibold text-[#172027]">No quote requests yet</p>
              <p className="text-xs text-[#58625D]">
                When buyers submit a quote on /quote, their brief and uploaded photos will appear
                here.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#EFEFEA]">
              {recentQuotes.map((q) => {
                const summary =
                  q.type === 'reference'
                    ? `${q.referenceModelCode} · ${q.referenceModelName}`
                    : q.type === 'custom'
                    ? q.bagType || 'Custom Bag Request'
                    : 'Uploaded Bag Reference';
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => onOpenQuote(q.id)}
                    className="w-full text-start px-5 py-3.5 hover:bg-[#F9FAF8] transition-colors flex items-center justify-between gap-4 cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-semibold text-[#303C2B]">
                          {q.referenceCode}
                        </span>
                        <span
                          className={`text-[10px] font-semibold px-2 py-0.5 rounded border ${STATUS_STYLE[q.status]}`}
                        >
                          {q.status}
                        </span>
                      </div>
                      <p className="text-sm font-semibold text-[#172027] truncate mt-1">
                        {q.customerName}
                        {q.companyName ? ` · ${q.companyName}` : ''}
                      </p>
                      <p className="text-xs text-[#58625D] truncate mt-0.5">
                        {summary} · Qty: {q.quantity}
                      </p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#8C958E] shrink-0" />
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Column: Quick Workspace Shortcuts & Recent Contact Messages */}
        <div className="lg:col-span-5 space-y-5">
          {/* Workspace Directory */}
          <div className="bg-white border border-[#E3E6DF] rounded-xl p-5 space-y-3">
            <h2 className="text-base font-bold text-[#172027]">Admin Pages Directory</h2>
            <p className="text-xs text-[#58625D]">
              Jump directly to any management page in your backend:
            </p>
            <div className="grid grid-cols-1 gap-2 pt-1">
              {[
                {
                  id: 'products' as AdminSectionRoute,
                  icon: Package,
                  title: 'Products & Catalog',
                  desc: 'Add, edit, upload bag photos, publish or hide models',
                },
                {
                  id: 'quotes' as AdminSectionRoute,
                  icon: ClipboardList,
                  title: 'Quote Requests',
                  desc: 'View buyer briefs, attachments & send itemized quotes',
                },
                {
                  id: 'inquiries' as AdminSectionRoute,
                  icon: Inbox,
                  title: 'Contact Messages',
                  desc: 'Read and reply to general Contact page inquiries',
                },
                {
                  id: 'settings' as AdminSectionRoute,
                  icon: Settings,
                  title: 'Contact Info & Languages',
                  desc: 'Update WhatsApp, email, WeChat, social links, website languages & password',
                },
                {
                  id: 'outbox' as AdminSectionRoute,
                  icon: Mail,
                  title: 'Email Notification Outbox',
                  desc: 'Review logged email alerts and SMTP delivery status',
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectSection(item.id)}
                    className="w-full text-start p-3 rounded-lg border border-[#EFEFEA] hover:border-[#303C2B] hover:bg-[#F9FAF8] transition-colors flex items-center gap-3 cursor-pointer"
                  >
                    <span className="w-9 h-9 rounded-lg bg-[#F5F6F3] text-[#303C2B] inline-flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-[#172027]">{item.title}</p>
                      <p className="text-xs text-[#58625D] leading-snug mt-0.5">{item.desc}</p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#8C958E] shrink-0" />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Latest Contact Messages */}
          <div className="bg-white border border-[#E3E6DF] rounded-xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#EFEFEA] flex items-center justify-between">
              <h2 className="text-sm font-bold text-[#172027]">Latest Contact Messages</h2>
              <button
                type="button"
                onClick={() => onSelectSection('inquiries')}
                className="text-xs font-semibold text-[#303C2B] hover:underline cursor-pointer"
              >
                Open Inbox
              </button>
            </div>
            {recentInquiries.length === 0 ? (
              <p className="p-5 text-xs text-[#727C77]">No contact messages received yet.</p>
            ) : (
              <div className="divide-y divide-[#EFEFEA]">
                {recentInquiries.map((inq) => (
                  <button
                    key={inq.id}
                    type="button"
                    onClick={() => onSelectSection('inquiries')}
                    className="w-full text-start px-5 py-3 hover:bg-[#F9FAF8] transition-colors flex items-center justify-between gap-3 cursor-pointer"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#172027] truncate">{inq.subject}</p>
                      <p className="text-[11px] text-[#58625D] mt-0.5 truncate">
                        {inq.name} · {inq.email}
                      </p>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-[#8C958E] shrink-0" />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Live Catalog Snapshot */}
      <div className="bg-white border border-[#E3E6DF] rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-[#EFEFEA] flex items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-[#172027]">Live Storefront Models</h2>
            <p className="text-xs text-[#58625D]">
              Active database: <span className="font-mono uppercase">{storageMode}</span> ·{' '}
              {publishedCount} published on live site
            </p>
          </div>
          <button
            type="button"
            onClick={() => onSelectSection('products')}
            className="text-xs font-semibold text-[#303C2B] hover:underline inline-flex items-center gap-1 cursor-pointer"
          >
            <span>Edit Catalog</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="p-5 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
          {products.slice(0, 6).map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => onSelectSection('products')}
              className="text-start border border-[#E6E8E2] hover:border-[#303C2B] rounded-lg overflow-hidden bg-white transition-colors cursor-pointer"
            >
              <div className="aspect-[4/3] bg-[#F5F6F3] overflow-hidden">
                <img
                  src={p.imageUrl}
                  alt={p.defaultName}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-2.5">
                <div className="flex items-center justify-between gap-1 text-[10px]">
                  <span className="font-mono font-semibold text-[#303C2B]">{p.modelCode}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded text-[9px] font-semibold ${
                      p.isActive !== false
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-neutral-100 text-neutral-600'
                    }`}
                  >
                    {p.isActive !== false ? 'Live' : 'Draft'}
                  </span>
                </div>
                <p className="text-xs font-semibold text-[#172027] truncate mt-1">
                  {p.defaultName}
                </p>
                <p className="text-[11px] font-mono text-[#58625D]">
                  From ${p.startingPriceUsd.toFixed(2)}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
