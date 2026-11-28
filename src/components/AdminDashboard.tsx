import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  ChevronRight,
  ClipboardList,
  Database,
  ExternalLink,
  Inbox,
  LayoutDashboard,
  Lock,
  LogOut,
  Mail,
  Menu,
  Package,
  RefreshCw,
  Settings,
  X,
} from 'lucide-react';
import type {
  ContactInquiryRecord,
  EmailLogRecord,
  LanguageCode,
  QuoteAttachment,
  QuoteLineItem,
  QuoteRequestRecord,
  QuoteStatus,
  ReferenceProduct,
  SiteContactSettings,
} from '../types/baglongfan';
import { DEFAULT_SITE_SETTINGS } from '../utils/siteSettings';
import type { AdminSectionRoute } from '../utils/router';
import { AdminOverviewPage } from './admin/AdminOverviewPage';
import { AdminProductsPanel } from './admin/AdminProductsPanel';
import { AdminQuotesPage } from './admin/AdminQuotesPage';
import { AdminInquiriesPage } from './admin/AdminInquiriesPage';
import { AdminSettingsPage } from './admin/AdminSettingsPage';
import { AdminOutboxPage } from './admin/AdminOutboxPage';

interface AdminDashboardProps {
  activeSection?: AdminSectionRoute;
  onSelectSection?: (section: AdminSectionRoute) => void;
  onBackToSite: () => void;
  initialSiteSettings?: SiteContactSettings;
  onSiteSettingsSaved?: (settings: SiteContactSettings) => void;
  onProductsChanged?: () => void;
  onPreviewLanguage?: (lang: LanguageCode) => void;
}

const SECTION_META: Record<
  AdminSectionRoute,
  { title: string; subtitle: string; group: 'main' | 'config' }
> = {
  dashboard: {
    title: 'Dashboard',
    subtitle: 'Business overview & quick navigation',
    group: 'main',
  },
  products: {
    title: 'Products',
    subtitle: 'Publish, edit & manage bag models',
    group: 'main',
  },
  quotes: {
    title: 'Quote Requests',
    subtitle: 'Review RFQs & send wholesale quotes',
    group: 'main',
  },
  inquiries: {
    title: 'Contact Messages',
    subtitle: 'General buyer inquiries inbox',
    group: 'main',
  },
  settings: {
    title: 'Contact & Languages',
    subtitle: 'Contact info, social links, languages & security',
    group: 'config',
  },
  outbox: {
    title: 'Email Outbox',
    subtitle: 'Outgoing notification logs',
    group: 'config',
  },
};

export function AdminDashboard({
  activeSection: controlledSection,
  onSelectSection,
  onBackToSite,
  initialSiteSettings = DEFAULT_SITE_SETTINGS,
  onSiteSettingsSaved,
  onProductsChanged,
  onPreviewLanguage,
}: AdminDashboardProps) {
  // Keep Bearer token strictly in React memory (never localStorage/sessionStorage)
  const [token, setToken] = useState<string | null>(null);
  const [authStatusLoading, setAuthStatusLoading] = useState(true);
  const [requiresSetup, setRequiresSetup] = useState(false);
  const [usingEnvPasscode, setUsingEnvPasscode] = useState(false);

  const [passwordInput, setPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);

  // Navigation & mobile left-side admin drawer
  const [internalSection, setInternalSection] = useState<AdminSectionRoute>(
    controlledSection ?? 'dashboard'
  );
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const activeSection = controlledSection ?? internalSection;
  const selectSection = useCallback(
    (next: AdminSectionRoute) => {
      setInternalSection(next);
      onSelectSection?.(next);
      setMobileDrawerOpen(false);
    },
    [onSelectSection]
  );

  // Core data state
  const [products, setProducts] = useState<ReferenceProduct[]>([]);
  const [storageMode, setStorageMode] = useState('sqlite');
  const [quotes, setQuotes] = useState<QuoteRequestRecord[]>([]);
  const [inquiries, setInquiries] = useState<ContactInquiryRecord[]>([]);
  const [emailLogs, setEmailLogs] = useState<EmailLogRecord[]>([]);
  const [settingsForm, setSettingsForm] = useState<SiteContactSettings>(initialSiteSettings);
  const [settingsSaving, setSettingsSaving] = useState(false);
  const [settingsFeedback, setSettingsFeedback] = useState('');
  const [settingsErrors, setSettingsErrors] = useState<Record<string, string>>({});
  const [dataLoading, setDataLoading] = useState(false);

  // Selected quote & reply builder state
  const [selectedQuoteId, setSelectedQuoteId] = useState<string | null>(null);
  const [lineItems, setLineItems] = useState<QuoteLineItem[]>([
    { description: '', quantity: 500, unitPriceUsd: 0 },
  ]);
  const [moq, setMoq] = useState('');
  const [sampleCost, setSampleCost] = useState('');
  const [sampleLeadTime, setSampleLeadTime] = useState('');
  const [productionLeadTime, setProductionLeadTime] = useState('');
  const [shippingOptions, setShippingOptions] = useState('');
  const [replyMessage, setReplyMessage] = useState('');
  const [replySending, setReplySending] = useState(false);
  const [replyFeedback, setReplyFeedback] = useState('');

  // Authenticated attachment previews & lightbox
  const [previewUrls, setPreviewUrls] = useState<Record<string, string>>({});
  const [lightboxAttachment, setLightboxAttachment] = useState<{
    name: string;
    url: string;
    mimeType: string;
  } | null>(null);

  // Close mobile admin drawer on Escape
  useEffect(() => {
    if (!mobileDrawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileDrawerOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileDrawerOpen]);

  const fetchAuthStatus = useCallback(async () => {
    setAuthStatusLoading(true);
    try {
      const res = await fetch('/api/admin/auth-status');
      const data = (await res.json()) as {
        requiresSetup: boolean;
        usingEnvPasscode: boolean;
      };
      setRequiresSetup(Boolean(data.requiresSetup));
      setUsingEnvPasscode(Boolean(data.usingEnvPasscode));
    } catch {
      setAuthError('Could not connect to server.');
    } finally {
      setAuthStatusLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchAuthStatus();
  }, [fetchAuthStatus]);

  const loadDashboardData = useCallback(async (authToken: string) => {
    setDataLoading(true);
    try {
      const headers = { Authorization: `Bearer ${authToken}` };
      const [productsRes, quotesRes, inquiriesRes, settingsRes] = await Promise.all([
        fetch('/api/admin/products', { headers }),
        fetch('/api/admin/quotes', { headers }),
        fetch('/api/admin/inquiries', { headers }),
        fetch('/api/site-settings'),
      ]);

      if (
        productsRes.status === 401 ||
        quotesRes.status === 401 ||
        inquiriesRes.status === 401
      ) {
        setToken(null);
        setAuthError('Session expired. Please sign in again.');
        return;
      }

      const productsJson = (await productsRes.json()) as {
        products?: ReferenceProduct[];
        storageMode?: string;
      };
      const quotesJson = (await quotesRes.json()) as { quotes?: QuoteRequestRecord[] };
      const inqJson = (await inquiriesRes.json()) as {
        inquiries?: ContactInquiryRecord[];
        emailLogs?: EmailLogRecord[];
      };

      setProducts(productsJson.products || []);
      if (productsJson.storageMode) setStorageMode(productsJson.storageMode);
      const nextQuotes = quotesJson.quotes || [];
      setQuotes(nextQuotes);
      setInquiries(inqJson.inquiries || []);
      setEmailLogs(inqJson.emailLogs || []);
      if (settingsRes.ok) {
        const sJson = (await settingsRes.json()) as { settings?: SiteContactSettings };
        if (sJson.settings) setSettingsForm(sJson.settings);
      }
      setSelectedQuoteId((prev) =>
        prev && nextQuotes.some((q) => q.id === prev) ? prev : nextQuotes[0]?.id ?? null
      );
    } finally {
      setDataLoading(false);
    }
  }, []);

  useEffect(() => {
    if (token) {
      void loadDashboardData(token);
    }
  }, [token, loadDashboardData]);

  const selectedQuote = useMemo(
    () => quotes.find((q) => q.id === selectedQuoteId) ?? null,
    [quotes, selectedQuoteId]
  );

  // Pre-seed reply builder item description when selecting a quote
  useEffect(() => {
    if (!selectedQuote) return;
    const defaultDesc =
      selectedQuote.type === 'reference'
        ? `${selectedQuote.referenceModelCode} ${selectedQuote.referenceModelName} (${selectedQuote.selectedColor})`
        : selectedQuote.type === 'custom'
        ? selectedQuote.bagType || 'Custom Bag Development'
        : 'Uploaded Reference Bag Style';
    const numericQty = parseInt(selectedQuote.quantity.replace(/[^\d]/g, ''), 10);
    setLineItems([
      {
        description: defaultDesc,
        quantity: Number.isFinite(numericQty) && numericQty > 0 ? numericQty : 500,
        unitPriceUsd: 0,
      },
    ]);
    setMoq('');
    setSampleCost('');
    setSampleLeadTime('');
    setProductionLeadTime('');
    setShippingOptions('Express courier / Air freight / Sea freight (confirm destination port)');
    setReplyMessage('');
    setReplyFeedback('');
  }, [selectedQuote?.id]);

  // Fetch authenticated image thumbnails for the active quote
  useEffect(() => {
    if (!token || !selectedQuote) return;
    let cancelled = false;
    const createdUrls: string[] = [];

    const loadPreviews = async () => {
      const next: Record<string, string> = {};
      for (const att of selectedQuote.attachments) {
        if (!att.mimeType.startsWith('image/')) continue;
        try {
          const res = await fetch(`/api/admin/files/${encodeURIComponent(att.storedName)}`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (!res.ok) continue;
          const blob = await res.blob();
          const url = URL.createObjectURL(blob);
          createdUrls.push(url);
          next[att.id] = url;
        } catch {
          // ignore preview error
        }
      }
      if (!cancelled) {
        setPreviewUrls(next);
      }
    };

    void loadPreviews();

    return () => {
      cancelled = true;
      createdUrls.forEach((u) => URL.revokeObjectURL(u));
    };
  }, [token, selectedQuote?.id]);

  const handleBootstrap = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (passwordInput.trim().length < 8) {
      setAuthError('Password must be at least 8 characters long.');
      return;
    }
    if (passwordInput !== confirmPasswordInput) {
      setAuthError('Passwords do not match.');
      return;
    }
    setAuthSubmitting(true);
    try {
      const res = await fetch('/api/admin/bootstrap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: passwordInput }),
      });
      const data = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !data.token) {
        setAuthError(data.error || 'Could not claim owner password.');
        await fetchAuthStatus();
        return;
      }
      setToken(data.token);
      setRequiresSetup(false);
      setPasswordInput('');
      setConfirmPasswordInput('');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthSubmitting(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: passwordInput }),
      });
      const data = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !data.token) {
        setAuthError(data.error || 'Invalid owner password.');
        return;
      }
      setToken(data.token);
      setPasswordInput('');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleStatusChange = async (quoteId: string, nextStatus: QuoteStatus) => {
    if (!token) return;
    const res = await fetch(`/api/admin/quotes/${encodeURIComponent(quoteId)}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) {
      const data = (await res.json()) as { quote: QuoteRequestRecord };
      setQuotes((prev) => prev.map((q) => (q.id === quoteId ? data.quote : q)));
    }
  };

  const handleDeleteQuote = async (quoteId: string) => {
    if (!token) return;
    const res = await fetch(`/api/admin/quotes/${encodeURIComponent(quoteId)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      setQuotes((prev) => {
        const next = prev.filter((q) => q.id !== quoteId);
        if (selectedQuoteId === quoteId) {
          setSelectedQuoteId(next[0]?.id ?? null);
        }
        return next;
      });
    }
  };

  const handleDeleteInquiry = async (inquiryId: string) => {
    if (!token) return;
    const res = await fetch(`/api/admin/inquiries/${encodeURIComponent(inquiryId)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      setInquiries((prev) => prev.filter((inq) => inq.id !== inquiryId));
    }
  };

  const handleSendReply = async (e: FormEvent) => {
    e.preventDefault();
    if (!token || !selectedQuote) return;
    setReplySending(true);
    setReplyFeedback('');
    try {
      const res = await fetch(`/api/admin/quotes/${encodeURIComponent(selectedQuote.id)}/reply`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          lineItems,
          moq,
          sampleCost,
          sampleLeadTime,
          productionLeadTime,
          shippingOptions,
          message: replyMessage,
        }),
      });
      const data = (await res.json()) as {
        quote?: QuoteRequestRecord;
        emailStatus?: string;
        error?: string;
      };
      if (!res.ok || !data.quote) {
        setReplyFeedback(data.error || 'Failed to save quote reply.');
        return;
      }
      setQuotes((prev) => prev.map((q) => (q.id === selectedQuote.id ? data.quote! : q)));
      setReplyFeedback(`Quote saved & status updated. Email status: ${data.emailStatus}`);
      void loadDashboardData(token);
    } finally {
      setReplySending(false);
    }
  };

  const handleSaveSiteSettings = async (e: FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setSettingsSaving(true);
    setSettingsFeedback('');
    setSettingsErrors({});
    try {
      const res = await fetch('/api/admin/site-settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(settingsForm),
      });
      const data = (await res.json()) as {
        settings?: SiteContactSettings;
        error?: string;
        fieldErrors?: Record<string, string>;
      };
      if (!res.ok || !data.settings) {
        if (data.fieldErrors) setSettingsErrors(data.fieldErrors);
        setSettingsFeedback(data.error || 'Could not save business settings.');
        return;
      }
      setSettingsForm(data.settings);
      onSiteSettingsSaved?.(data.settings);
      setSettingsFeedback(
        'Storefront contact info and language settings saved and updated live.'
      );
    } catch {
      setSettingsFeedback('Network error while saving business settings.');
    } finally {
      setSettingsSaving(false);
    }
  };

  const handleChangePassword = async ({
    currentPassword,
    newPassword,
  }: {
    currentPassword: string;
    newPassword: string;
  }): Promise<{ ok: boolean; message: string }> => {
    if (!token) {
      return { ok: false, message: 'Please sign in again to change the password.' };
    }
    try {
      const res = await fetch('/api/admin/password', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        return { ok: false, message: data.error || 'Could not update owner password.' };
      }
      return { ok: true, message: 'Owner admin password updated successfully.' };
    } catch {
      return { ok: false, message: 'Network error while updating owner password.' };
    }
  };

  const handleDownloadOrViewFile = async (att: QuoteAttachment, mode: 'view' | 'download') => {
    if (!token) return;
    const url = `/api/admin/files/${encodeURIComponent(att.storedName)}${
      mode === 'download' ? '?download=1' : ''
    }`;
    const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
    if (!res.ok) return;
    const blob = await res.blob();
    const blobUrl = URL.createObjectURL(blob);

    if (mode === 'download') {
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = att.originalName;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(blobUrl), 3000);
    } else {
      setLightboxAttachment({ name: att.originalName, url: blobUrl, mimeType: att.mimeType });
    }
  };

  const counts = useMemo(
    () => ({
      publishedProducts: products.filter((p) => p.isActive !== false).length,
      totalProducts: products.length,
      totalQuotes: quotes.length,
      newQuotes: quotes.filter((q) => q.status === 'New').length,
      inquiriesCount: inquiries.length,
      outboxCount: emailLogs.length,
    }),
    [products, quotes, inquiries, emailLogs]
  );

  // Unauthenticated view (Owner Setup or Sign In)
  if (!token) {
    return (
      <div className="min-h-screen bg-[#F5F6F3] flex flex-col">
        <header className="bg-white border-b border-[#E3E6DF] px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img
              src="/assets/aistudio/image_ad8345d7.png"
              alt="Longfan Bags"
              className="h-11 w-auto object-contain mix-blend-multiply"
            />
            <span className="text-[#CFD4C9]">/</span>
            <span className="text-sm font-medium text-[#58625D]">Owner Backend</span>
          </div>
          <button
            type="button"
            onClick={onBackToSite}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#4A534E] hover:text-[#172027] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Website</span>
          </button>
        </header>

        <main className="flex-1 flex items-center justify-center p-6">
          <div className="w-full max-w-md bg-white border border-[#E3E6DF] rounded-xl p-8 shadow-sm">
            <div className="flex items-center justify-between mb-5 pb-4 border-b border-[#EFEFEA]">
              <img
                src="/assets/aistudio/image_ad8345d7.png"
                alt="Longfan Bags"
                className="h-16 w-auto object-contain mix-blend-multiply"
              />
              <div className="w-10 h-10 rounded-lg bg-[#303C2B] text-white flex items-center justify-center">
                <Lock className="w-4 h-4" />
              </div>
            </div>

            {authStatusLoading ? (
              <p className="text-sm text-[#58625D]">Checking owner backend configuration...</p>
            ) : requiresSetup ? (
              <form onSubmit={handleBootstrap} className="space-y-4">
                <div>
                  <h1 className="text-xl font-bold text-[#172027]">Set Up Owner Password</h1>
                  <p className="text-sm text-[#58625D] mt-1.5 leading-relaxed">
                    Create your private owner password (at least 8 characters) to access your
                    Dashboard, Products, Quote Requests, Contact Messages, and Settings.
                  </p>
                </div>

                {authError && (
                  <div
                    role="alert"
                    className="p-3 text-xs text-red-800 bg-red-50 border border-red-200 rounded-lg"
                  >
                    {authError}
                  </div>
                )}

                <div>
                  <label
                    htmlFor="admin-setup-pw"
                    className="block text-xs font-semibold text-[#172027] mb-1"
                  >
                    New Owner Password
                  </label>
                  <input
                    id="admin-setup-pw"
                    type="password"
                    required
                    minLength={8}
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    placeholder="At least 8 characters"
                    className="w-full px-3.5 py-2.5 text-sm border border-[#CFD4C9] rounded-lg focus:border-[#303C2B]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="admin-setup-confirm"
                    className="block text-xs font-semibold text-[#172027] mb-1"
                  >
                    Confirm Password
                  </label>
                  <input
                    id="admin-setup-confirm"
                    type="password"
                    required
                    minLength={8}
                    value={confirmPasswordInput}
                    onChange={(e) => setConfirmPasswordInput(e.target.value)}
                    placeholder="Repeat owner password"
                    className="w-full px-3.5 py-2.5 text-sm border border-[#CFD4C9] rounded-lg focus:border-[#303C2B]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={authSubmitting}
                  className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#303C2B] hover:bg-[#232D20] disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
                >
                  {authSubmitting ? 'Saving...' : 'Create Owner Access'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <h1 className="text-xl font-bold text-[#172027]">Owner Backend Sign In</h1>
                  <p className="text-sm text-[#58625D] mt-1.5">
                    {usingEnvPasscode
                      ? 'Enter the owner passcode configured in your server environment.'
                      : 'Sign in to open your separate Dashboard, Products, Quotes, Messages & Settings pages.'}
                  </p>
                </div>

                {authError && (
                  <div
                    role="alert"
                    className="p-3 text-xs text-red-800 bg-red-50 border border-red-200 rounded-lg"
                  >
                    {authError}
                  </div>
                )}

                <div>
                  <label
                    htmlFor="admin-login-pw"
                    className="block text-xs font-semibold text-[#172027] mb-1"
                  >
                    Owner Password
                  </label>
                  <input
                    id="admin-login-pw"
                    type="password"
                    required
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    placeholder="Enter owner password"
                    className="w-full px-3.5 py-2.5 text-sm border border-[#CFD4C9] rounded-lg focus:border-[#303C2B]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={authSubmitting}
                  className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#303C2B] hover:bg-[#232D20] disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
                >
                  {authSubmitting ? 'Signing In...' : 'Sign In'}
                </button>
              </form>
            )}
          </div>
        </main>
      </div>
    );
  }

  const mainNavItems: Array<{
    id: AdminSectionRoute;
    label: string;
    icon: typeof LayoutDashboard;
    badge?: string | number;
    highlightBadge?: boolean;
  }> = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: LayoutDashboard,
    },
    {
      id: 'products',
      label: 'Products',
      icon: Package,
      badge: `${counts.publishedProducts}/${counts.totalProducts}`,
    },
    {
      id: 'quotes',
      label: 'Quote Requests',
      icon: ClipboardList,
      badge: counts.newQuotes > 0 ? `${counts.newQuotes} new` : counts.totalQuotes,
      highlightBadge: counts.newQuotes > 0,
    },
    {
      id: 'inquiries',
      label: 'Contact Messages',
      icon: Inbox,
      badge: counts.inquiriesCount,
    },
  ];

  const configNavItems: Array<{
    id: AdminSectionRoute;
    label: string;
    icon: typeof Settings;
    badge?: string | number;
  }> = [
    {
      id: 'settings',
      label: 'Contact & Languages',
      icon: Settings,
    },
    {
      id: 'outbox',
      label: 'Email Outbox',
      icon: Mail,
      badge: counts.outboxCount,
    },
  ];

  const activeMeta = SECTION_META[activeSection] ?? SECTION_META.dashboard;

  const renderSidebarLinks = () => (
    <div className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
      <div>
        <p className="px-3 mb-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[#7A847E]">
          Main
        </p>
        <div className="space-y-1">
          {mainNavItems.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={`/admin/${item.id}`}
                aria-current={active ? 'page' : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  selectSection(item.id);
                }}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 text-sm font-semibold rounded-lg transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#303C2B] text-white shadow-xs'
                    : 'text-[#4A534E] hover:bg-[#F5F6F3] hover:text-[#172027]'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.badge !== undefined && (
                  <span
                    className={`text-[11px] font-mono px-2 py-0.5 rounded-md shrink-0 ${
                      active
                        ? 'bg-white/20 text-white'
                        : item.highlightBadge
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-[#EEF0EB] text-[#4A534E]'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </a>
            );
          })}
        </div>
      </div>

      <div>
        <p className="px-3 mb-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[#7A847E]">
          Configuration
        </p>
        <div className="space-y-1">
          {configNavItems.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={`/admin/${item.id}`}
                aria-current={active ? 'page' : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  selectSection(item.id);
                }}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 text-sm font-semibold rounded-lg transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#303C2B] text-white shadow-xs'
                    : 'text-[#4A534E] hover:bg-[#F5F6F3] hover:text-[#172027]'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.badge !== undefined && (
                  <span
                    className={`text-[11px] font-mono px-2 py-0.5 rounded-md shrink-0 ${
                      active ? 'bg-white/20 text-white' : 'bg-[#EEF0EB] text-[#4A534E]'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </a>
            );
          })}
        </div>
      </div>
    </div>
  );

  const renderSidebarFooter = () => (
    <div className="p-3 border-t border-[#E3E6DF] space-y-1.5 bg-[#FAFAF8]">
      <button
        type="button"
        onClick={() => {
          setMobileDrawerOpen(false);
          onBackToSite();
        }}
        className="w-full flex items-center justify-between px-3.5 py-2 text-xs font-semibold text-[#172027] bg-white border border-[#E3E6DF] hover:border-[#303C2B]/40 rounded-lg transition-colors cursor-pointer"
      >
        <span className="flex items-center gap-2">
          <ExternalLink className="w-3.5 h-3.5 text-[#303C2B]" />
          <span>View Live Website</span>
        </span>
        <ChevronRight className="w-3.5 h-3.5 text-[#7A847E]" />
      </button>
      <button
        type="button"
        onClick={() => {
          setMobileDrawerOpen(false);
          setToken(null);
        }}
        className="w-full flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-[#58625D] hover:text-[#C62828] hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
      >
        <LogOut className="w-3.5 h-3.5" />
        <span>Sign Out</span>
      </button>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F5F6F3] text-[#172027] flex flex-col lg:flex-row">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 bg-white border-r border-[#E3E6DF] sticky top-0 h-screen">
        <div className="px-4 h-16 border-b border-[#E3E6DF] flex items-center justify-between gap-2 shrink-0">
          <a
            href="/admin/dashboard"
            onClick={(e) => {
              e.preventDefault();
              selectSection('dashboard');
            }}
            className="flex items-center gap-2 min-w-0 cursor-pointer"
          >
            <img
              src="/assets/aistudio/image_ad8345d7.png"
              alt="Longfan Bags"
              className="h-11 w-auto object-contain mix-blend-multiply shrink-0"
            />
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#58625D] truncate">
              Admin
            </span>
          </a>
        </div>

        <nav className="flex-1 flex flex-col min-h-0" aria-label="Admin sections">
          {renderSidebarLinks()}
          {renderSidebarFooter()}
        </nav>
      </aside>

      {/* Mobile / Tablet Sticky Top Bar (Left Menu Drawer Trigger) */}
      <header className="lg:hidden sticky top-0 z-30 bg-white border-b border-[#E3E6DF] px-3.5 h-15 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => setMobileDrawerOpen(true)}
            aria-label="Open admin menu"
            aria-expanded={mobileDrawerOpen}
            aria-controls="admin-left-drawer"
            className="p-2 text-[#172027] bg-[#F5F6F3] hover:bg-[#E8EBE4] rounded-lg cursor-pointer shrink-0"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#58625D] leading-none">
              Longfan Admin
            </p>
            <p className="text-sm font-bold text-[#172027] truncate mt-0.5">{activeMeta.title}</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => void loadDashboardData(token)}
            aria-label="Refresh backend data"
            className="p-2 text-[#58625D] border border-[#E3E6DF] rounded-lg cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${dataLoading ? 'animate-spin' : ''}`} />
          </button>
          <button
            type="button"
            onClick={onBackToSite}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-[#172027] border border-[#CFD4C9] rounded-lg cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Site</span>
          </button>
        </div>
      </header>

      {/* Mobile Left Slide-Over Admin Drawer */}
      {mobileDrawerOpen && (
        <div
          id="admin-left-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Admin navigation menu"
          className="lg:hidden fixed inset-0 z-[60] flex justify-start"
        >
          <aside className="relative w-[82vw] max-w-xs h-full bg-white shadow-2xl border-e border-[#E3E6DF] flex flex-col">
            <div className="px-4 h-16 border-b border-[#E3E6DF] flex items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2 min-w-0">
                <img
                  src="/assets/aistudio/image_ad8345d7.png"
                  alt="Longfan Bags"
                  className="h-11 w-auto object-contain mix-blend-multiply shrink-0"
                />
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#58625D]">
                  Admin
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(false)}
                aria-label="Close admin menu"
                className="p-2 text-[#172027] hover:bg-[#F5F6F3] rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav className="flex-1 flex flex-col min-h-0" aria-label="Mobile admin sections">
              {renderSidebarLinks()}
              {renderSidebarFooter()}
            </nav>
          </aside>

          <button
            type="button"
            aria-label="Close admin menu backdrop"
            onClick={() => setMobileDrawerOpen(false)}
            className="flex-1 bg-black/45 backdrop-blur-[1px] cursor-pointer"
          />
        </div>
      )}

      {/* Right Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Desktop Workspace Top Bar with Breadcrumb */}
        <header className="hidden lg:flex items-center justify-between gap-4 bg-white border-b border-[#E3E6DF] px-8 h-16 sticky top-0 z-20">
          <div className="flex items-center gap-2 text-sm min-w-0">
            <button
              type="button"
              onClick={() => selectSection('dashboard')}
              className="text-[#58625D] hover:text-[#172027] font-medium cursor-pointer"
            >
              Admin
            </button>
            <ChevronRight className="w-4 h-4 text-[#A6B0A8] shrink-0" />
            <span className="font-bold text-[#172027] truncate">{activeMeta.title}</span>
            <span className="text-[#D4D8CE] mx-1">·</span>
            <span className="text-xs text-[#58625D] truncate">{activeMeta.subtitle}</span>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-mono px-2.5 py-1 rounded-md bg-[#F5F6F3] border border-[#E3E6DF] text-[#4A534E]">
              <Database className="w-3 h-3 text-[#303C2B]" />
              <span>{storageMode.toUpperCase()}</span>
            </span>
            <button
              type="button"
              onClick={() => void loadDashboardData(token)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#172027] bg-white border border-[#CFD4C9] hover:border-[#303C2B] rounded-lg transition-colors cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${dataLoading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
          </div>
        </header>

        {/* Active Page Canvas */}
        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">
          {activeSection === 'dashboard' && (
            <AdminOverviewPage
              products={products}
              quotes={quotes}
              inquiries={inquiries}
              emailLogs={emailLogs}
              siteSettings={settingsForm}
              storageMode={storageMode}
              onSelectSection={selectSection}
              onOpenQuote={(quoteId) => {
                setSelectedQuoteId(quoteId);
                selectSection('quotes');
              }}
            />
          )}

          {activeSection === 'products' && (
            <AdminProductsPanel
              token={token}
              products={products}
              storageMode={storageMode}
              onProductsUpdated={(next) => setProducts(next)}
              onNotifyStorefront={() => onProductsChanged?.()}
            />
          )}

          {activeSection === 'quotes' && (
            <AdminQuotesPage
              quotes={quotes}
              selectedQuoteId={selectedQuoteId}
              onSelectQuote={setSelectedQuoteId}
              previewUrls={previewUrls}
              onStatusChange={handleStatusChange}
              onDeleteQuote={handleDeleteQuote}
              onDownloadOrViewFile={handleDownloadOrViewFile}
              lineItems={lineItems}
              setLineItems={setLineItems}
              moq={moq}
              setMoq={setMoq}
              sampleCost={sampleCost}
              setSampleCost={setSampleCost}
              sampleLeadTime={sampleLeadTime}
              setSampleLeadTime={setSampleLeadTime}
              productionLeadTime={productionLeadTime}
              setProductionLeadTime={setProductionLeadTime}
              shippingOptions={shippingOptions}
              setShippingOptions={setShippingOptions}
              replyMessage={replyMessage}
              setReplyMessage={setReplyMessage}
              replySending={replySending}
              replyFeedback={replyFeedback}
              onSendReply={handleSendReply}
            />
          )}

          {activeSection === 'inquiries' && (
            <AdminInquiriesPage inquiries={inquiries} onDeleteInquiry={handleDeleteInquiry} />
          )}

          {activeSection === 'settings' && (
            <AdminSettingsPage
              settingsForm={settingsForm}
              onChange={setSettingsForm}
              onSubmit={handleSaveSiteSettings}
              saving={settingsSaving}
              feedback={settingsFeedback}
              errors={settingsErrors}
              usingEnvPasscode={usingEnvPasscode}
              onChangePassword={handleChangePassword}
              onPreviewLanguage={onPreviewLanguage}
            />
          )}

          {activeSection === 'outbox' && <AdminOutboxPage emailLogs={emailLogs} />}
        </main>
      </div>

      {/* Attachment Lightbox */}
      {lightboxAttachment && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[70] bg-black/75 flex items-center justify-center p-4"
          onClick={() => {
            URL.revokeObjectURL(lightboxAttachment.url);
            setLightboxAttachment(null);
          }}
        >
          <div
            className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3 border-b border-[#E3E6DF] flex items-center justify-between gap-3">
              <span className="text-sm font-semibold text-[#172027] truncate">
                {lightboxAttachment.name}
              </span>
              <button
                type="button"
                onClick={() => {
                  URL.revokeObjectURL(lightboxAttachment.url);
                  setLightboxAttachment(null);
                }}
                aria-label="Close preview"
                className="p-1.5 text-[#58625D] hover:text-[#172027] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 overflow-auto flex-1 flex items-center justify-center bg-[#F5F6F3]">
              {lightboxAttachment.mimeType.startsWith('image/') ? (
                <img
                  src={lightboxAttachment.url}
                  alt={lightboxAttachment.name}
                  className="max-h-[75vh] object-contain"
                />
              ) : (
                <iframe
                  src={lightboxAttachment.url}
                  title={lightboxAttachment.name}
                  className="w-full h-[75vh] border-0 bg-white"
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
