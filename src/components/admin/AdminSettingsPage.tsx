import { useState, type FormEvent } from 'react';
import {
  Check,
  Clock,
  ExternalLink,
  Globe,
  KeyRound,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Save,
  Share2,
  Shield,
} from 'lucide-react';
import { SUPPORTED_LANGUAGES } from '../../i18n/translations';
import type { LanguageCode, SiteContactSettings } from '../../types/baglongfan';
import { buildWhatsAppUrl } from '../../utils/quoteLogic';
import {
  normalizeLanguageCode,
  resolveDisplayAddress,
  resolveDisplayEmail,
  resolveDisplayPhone,
  resolveEnabledLanguages,
} from '../../utils/siteSettings';
import { WhatsAppOfficialIcon } from '../FloatingWhatsAppButton';

type SettingsTab = 'contact' | 'languages' | 'social' | 'security';

interface AdminSettingsPageProps {
  settingsForm: SiteContactSettings;
  onChange: (updater: (prev: SiteContactSettings) => SiteContactSettings) => void;
  onSubmit: (e: FormEvent) => void;
  saving: boolean;
  feedback: string;
  errors: Record<string, string>;
  usingEnvPasscode: boolean;
  onChangePassword: (payload: {
    currentPassword: string;
    newPassword: string;
  }) => Promise<{ ok: boolean; message: string }>;
  onPreviewLanguage?: (lang: LanguageCode) => void;
}

export function AdminSettingsPage({
  settingsForm,
  onChange,
  onSubmit,
  saving,
  feedback,
  errors,
  usingEnvPasscode,
  onChangePassword,
  onPreviewLanguage,
}: AdminSettingsPageProps) {
  const [activeTab, setActiveTab] = useState<SettingsTab>('contact');

  // Password form state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordFeedback, setPasswordFeedback] = useState<{ ok: boolean; message: string } | null>(
    null
  );

  const defaultLang = normalizeLanguageCode(settingsForm.defaultLanguage);
  const enabledLangs = resolveEnabledLanguages(settingsForm);
  const defaultLangMeta =
    SUPPORTED_LANGUAGES.find((l) => l.code === defaultLang) ?? SUPPORTED_LANGUAGES[0];

  const handleDefaultLanguageChange = (nextDefault: LanguageCode) => {
    onChange((prev) => {
      const currentEnabled = resolveEnabledLanguages(prev);
      const nextEnabled = currentEnabled.includes(nextDefault)
        ? currentEnabled
        : [nextDefault, ...currentEnabled];
      return {
        ...prev,
        defaultLanguage: nextDefault,
        enabledLanguages: nextEnabled,
      };
    });
  };

  const handleToggleLanguage = (code: LanguageCode) => {
    if (code === defaultLang) return;
    onChange((prev) => {
      const currentEnabled = resolveEnabledLanguages(prev);
      const exists = currentEnabled.includes(code);
      const nextEnabled = exists
        ? currentEnabled.filter((c) => c !== code)
        : [...currentEnabled, code];
      return {
        ...prev,
        enabledLanguages: nextEnabled.length > 0 ? nextEnabled : [defaultLang],
      };
    });
  };

  const handleEnableAllLanguages = () => {
    onChange((prev) => ({
      ...prev,
      enabledLanguages: SUPPORTED_LANGUAGES.map((l) => l.code),
    }));
  };

  const handlePasswordSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setPasswordFeedback(null);
    if (newPassword.trim().length < 8) {
      setPasswordFeedback({
        ok: false,
        message: 'New password must be at least 8 characters long.',
      });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordFeedback({
        ok: false,
        message: 'New password and confirmation do not match.',
      });
      return;
    }

    setPasswordSaving(true);
    try {
      const result = await onChangePassword({
        currentPassword,
        newPassword,
      });
      setPasswordFeedback(result);
      if (result.ok) {
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
      }
    } finally {
      setPasswordSaving(false);
    }
  };

  const socialLinksPreview = [
    { label: 'Instagram', url: settingsForm.instagramUrl },
    { label: 'LinkedIn', url: settingsForm.linkedinUrl },
    { label: 'Facebook', url: settingsForm.facebookUrl },
    { label: 'YouTube', url: settingsForm.youtubeUrl },
  ].filter((s) => s.url && s.url.trim().length > 0);

  const tabs: Array<{ id: SettingsTab; label: string; icon: typeof Phone }> = [
    { id: 'contact', label: 'Contact Info', icon: Phone },
    { id: 'languages', label: 'Website Languages', icon: Globe },
    { id: 'social', label: 'Social & Messaging', icon: Share2 },
    { id: 'security', label: 'Admin Security', icon: Shield },
  ];

  const isSuccessFeedback =
    feedback.toLowerCase().includes('saved') || feedback.toLowerCase().includes('updated');

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="bg-white border border-[#E3E6DF] rounded-xl p-5 sm:p-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#303C2B]">
          STOREFRONT CONFIGURATION
        </p>
        <h1 className="text-xl sm:text-2xl font-bold text-[#172027] mt-0.5">
          Business Contact, Languages &amp; Security
        </h1>
        <p className="text-xs sm:text-sm text-[#58625D] mt-1">
          Update your live contact details, choose the default website language and enabled
          languages, add social profiles, or update your owner password.
        </p>

        {/* Sub-navigation Tabs */}
        <div
          role="tablist"
          aria-label="Settings sections"
          className="flex flex-wrap gap-2 mt-5 pt-4 border-t border-[#EFEFEA]"
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#303C2B] text-white shadow-xs'
                    : 'bg-[#F5F6F3] text-[#4A534E] hover:text-[#172027] hover:bg-[#E8EBE4]'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left 7 Columns: Active Settings Form */}
        <div className="lg:col-span-7 space-y-5">
          {activeTab !== 'security' ? (
            <form
              onSubmit={onSubmit}
              className="bg-white border border-[#E3E6DF] rounded-xl p-6 space-y-5"
            >
              {/* TAB 1: CONTACT INFO */}
              {activeTab === 'contact' && (
                <div className="space-y-4">
                  <div className="pb-3 border-b border-[#EFEFEA]">
                    <h2 className="text-base font-bold text-[#172027]">
                      Direct Business Contact Information
                    </h2>
                    <p className="text-xs text-[#58625D] mt-0.5">
                      Changes immediately update the top header strip, footer, floating WhatsApp
                      button, and Contact page.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="sm:col-span-2">
                      <label
                        htmlFor="set-company-name"
                        className="block text-xs font-semibold text-[#172027] mb-1.5"
                      >
                        Company / Brand Name
                      </label>
                      <input
                        id="set-company-name"
                        type="text"
                        value={settingsForm.companyName ?? ''}
                        onChange={(e) =>
                          onChange((prev) => ({ ...prev, companyName: e.target.value }))
                        }
                        placeholder="e.g. Baglongfan"
                        className="w-full px-3.5 py-2.5 text-sm border border-[#CFD4C9] rounded-lg focus:border-[#303C2B]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="set-whatsapp"
                        className="block text-xs font-semibold text-[#172027] mb-1.5"
                      >
                        WhatsApp Business Number
                      </label>
                      <input
                        id="set-whatsapp"
                        type="text"
                        value={settingsForm.whatsappNumber}
                        onChange={(e) =>
                          onChange((prev) => ({ ...prev, whatsappNumber: e.target.value }))
                        }
                        placeholder="e.g. +86 195 7671 5473"
                        className="w-full px-3.5 py-2.5 text-sm border border-[#CFD4C9] rounded-lg focus:border-[#303C2B]"
                      />
                      {errors.whatsappNumber && (
                        <p className="text-xs text-red-600 mt-1">{errors.whatsappNumber}</p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="set-phone"
                        className="block text-xs font-semibold text-[#172027] mb-1.5"
                      >
                        Direct Phone Number
                      </label>
                      <input
                        id="set-phone"
                        type="text"
                        value={settingsForm.phone}
                        onChange={(e) => onChange((prev) => ({ ...prev, phone: e.target.value }))}
                        placeholder="e.g. +86 195 7671 5473"
                        className="w-full px-3.5 py-2.5 text-sm border border-[#CFD4C9] rounded-lg focus:border-[#303C2B]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="set-email"
                        className="block text-xs font-semibold text-[#172027] mb-1.5"
                      >
                        Business Email
                      </label>
                      <input
                        id="set-email"
                        type="email"
                        value={settingsForm.email}
                        onChange={(e) => onChange((prev) => ({ ...prev, email: e.target.value }))}
                        placeholder="e.g. sales@baglongfan.com"
                        className="w-full px-3.5 py-2.5 text-sm border border-[#CFD4C9] rounded-lg focus:border-[#303C2B]"
                      />
                      {errors.email && <p className="text-xs text-red-600 mt-1">{errors.email}</p>}
                    </div>

                    <div>
                      <label
                        htmlFor="set-wechat"
                        className="block text-xs font-semibold text-[#172027] mb-1.5"
                      >
                        WeChat ID (Optional)
                      </label>
                      <input
                        id="set-wechat"
                        type="text"
                        value={settingsForm.wechatId ?? ''}
                        onChange={(e) =>
                          onChange((prev) => ({ ...prev, wechatId: e.target.value }))
                        }
                        placeholder="e.g. longfan_sourcing"
                        className="w-full px-3.5 py-2.5 text-sm border border-[#CFD4C9] rounded-lg focus:border-[#303C2B]"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label
                        htmlFor="set-hours"
                        className="block text-xs font-semibold text-[#172027] mb-1.5"
                      >
                        Business Hours
                      </label>
                      <input
                        id="set-hours"
                        type="text"
                        value={settingsForm.businessHours}
                        onChange={(e) =>
                          onChange((prev) => ({ ...prev, businessHours: e.target.value }))
                        }
                        placeholder="e.g. Mon – Sat · 09:00 – 18:30 (GMT+8)"
                        className="w-full px-3.5 py-2.5 text-sm border border-[#CFD4C9] rounded-lg focus:border-[#303C2B]"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label
                        htmlFor="set-address"
                        className="block text-xs font-semibold text-[#172027] mb-1.5"
                      >
                        Office / Showroom Address
                      </label>
                      <input
                        id="set-address"
                        type="text"
                        value={settingsForm.officeAddress}
                        onChange={(e) =>
                          onChange((prev) => ({ ...prev, officeAddress: e.target.value }))
                        }
                        placeholder="e.g. Shiling Leather City, Huadu District, Guangzhou, China"
                        className="w-full px-3.5 py-2.5 text-sm border border-[#CFD4C9] rounded-lg focus:border-[#303C2B]"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label
                        htmlFor="set-announcement"
                        className="block text-xs font-semibold text-[#172027] mb-1.5"
                      >
                        Top Header Utility Notice (Optional)
                      </label>
                      <input
                        id="set-announcement"
                        type="text"
                        value={settingsForm.announcementBar ?? ''}
                        onChange={(e) =>
                          onChange((prev) => ({ ...prev, announcementBar: e.target.value }))
                        }
                        placeholder="Leave blank to use automatic translated tagline"
                        className="w-full px-3.5 py-2.5 text-sm border border-[#CFD4C9] rounded-lg focus:border-[#303C2B]"
                      />
                      <p className="text-[11px] text-[#727C77] mt-1">
                        Leave blank if you want the top bar tagline to automatically translate into
                        each visitor&apos;s selected language.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: WEBSITE LANGUAGES */}
              {activeTab === 'languages' && (
                <div className="space-y-5">
                  <div className="pb-3 border-b border-[#EFEFEA]">
                    <h2 className="text-base font-bold text-[#172027]">
                      Complete Website Language Settings
                    </h2>
                    <p className="text-xs text-[#58625D] mt-0.5">
                      Control the default language for new visitors and which languages appear in
                      the storefront switcher. Every page, product, form, and sourcing guide
                      switches cleanly without changing layout.
                    </p>
                  </div>

                  {/* Default Website Language */}
                  <div className="space-y-2.5">
                    <label
                      htmlFor="set-default-lang"
                      className="block text-xs font-semibold text-[#172027]"
                    >
                      Default Website Language
                    </label>
                    <select
                      id="set-default-lang"
                      value={defaultLang}
                      onChange={(e) => handleDefaultLanguageChange(e.target.value as LanguageCode)}
                      className="w-full px-3.5 py-2.5 text-sm font-medium border border-[#CFD4C9] rounded-lg focus:border-[#303C2B] bg-white"
                    >
                      {SUPPORTED_LANGUAGES.map((lang) => (
                        <option key={lang.code} value={lang.code}>
                          {lang.label}
                          {lang.country ? ` — ${lang.country}` : ''} ({lang.shortLabel})
                          {lang.dir === 'rtl' ? ' · RTL' : ''}
                        </option>
                      ))}
                    </select>
                    <p className="text-[11px] text-[#58625D]">
                      Saving a new default language immediately updates the storefront for visitors
                      and switches your live preview. The Admin panel always stays in English.
                    </p>
                  </div>

                  {/* Enabled Languages Checkboxes */}
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#172027]">
                        Enabled Languages in Storefront Switcher ({enabledLangs.length}/
                        {SUPPORTED_LANGUAGES.length})
                      </span>
                      <button
                        type="button"
                        onClick={handleEnableAllLanguages}
                        className="text-xs font-semibold text-[#303C2B] hover:underline cursor-pointer"
                      >
                        Enable All {SUPPORTED_LANGUAGES.length}
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {SUPPORTED_LANGUAGES.map((lang) => {
                        const isEnabled = enabledLangs.includes(lang.code);
                        const isDefault = lang.code === defaultLang;
                        return (
                          <button
                            key={lang.code}
                            type="button"
                            onClick={() => handleToggleLanguage(lang.code)}
                            disabled={isDefault}
                            className={`text-start p-3 rounded-lg border transition-colors flex items-center justify-between gap-3 ${
                              isEnabled
                                ? 'border-[#303C2B] bg-[#F5F7F2]'
                                : 'border-[#E3E6DF] bg-white hover:border-[#CFD4C9]'
                            } ${isDefault ? 'cursor-default' : 'cursor-pointer'}`}
                          >
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="text-sm font-semibold text-[#172027]">
                                  {lang.label}
                                </span>
                                {lang.country && (
                                  <span className="text-[11px] text-[#58625D]">
                                    · {lang.country}
                                  </span>
                                )}
                                <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-white border border-[#E3E6DF] text-[#58625D]">
                                  {lang.shortLabel}
                                </span>
                                {lang.dir === 'rtl' && (
                                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200">
                                    RTL
                                  </span>
                                )}
                              </div>
                              <p className="text-[11px] text-[#58625D] mt-0.5">
                                {isDefault
                                  ? 'Default site language (always enabled)'
                                  : isEnabled
                                  ? 'Visible in header & footer switcher'
                                  : 'Hidden from storefront visitors'}
                              </p>
                            </div>
                            <span
                              className={`w-5 h-5 rounded flex items-center justify-center shrink-0 ${
                                isEnabled
                                  ? 'bg-[#303C2B] text-white'
                                  : 'border border-[#CFD4C9] bg-white'
                              }`}
                            >
                              {isEnabled && <Check className="w-3.5 h-3.5" />}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: SOCIAL & MESSAGING */}
              {activeTab === 'social' && (
                <div className="space-y-4">
                  <div className="pb-3 border-b border-[#EFEFEA]">
                    <h2 className="text-base font-bold text-[#172027]">
                      WhatsApp Greeting &amp; Social Media Links
                    </h2>
                    <p className="text-xs text-[#58625D] mt-0.5">
                      Customize the pre-filled WhatsApp greeting message and add official company
                      social pages (displayed cleanly in the Footer and Contact page when filled).
                    </p>
                  </div>

                  <div>
                    <label
                      htmlFor="set-wa-greeting"
                      className="block text-xs font-semibold text-[#172027] mb-1.5"
                    >
                      Default WhatsApp Greeting Message
                    </label>
                    <textarea
                      id="set-wa-greeting"
                      rows={3}
                      value={settingsForm.whatsappGreeting ?? ''}
                      onChange={(e) =>
                        onChange((prev) => ({ ...prev, whatsappGreeting: e.target.value }))
                      }
                      placeholder="Hello Baglongfan, I would like to inquire about wholesale bag sourcing."
                      className="w-full px-3.5 py-2.5 text-sm border border-[#CFD4C9] rounded-lg focus:border-[#303C2B]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="set-instagram"
                        className="block text-xs font-semibold text-[#172027] mb-1.5"
                      >
                        Instagram URL
                      </label>
                      <input
                        id="set-instagram"
                        type="url"
                        value={settingsForm.instagramUrl ?? ''}
                        onChange={(e) =>
                          onChange((prev) => ({ ...prev, instagramUrl: e.target.value }))
                        }
                        placeholder="https://instagram.com/yourbrand"
                        className="w-full px-3.5 py-2.5 text-sm border border-[#CFD4C9] rounded-lg focus:border-[#303C2B]"
                      />
                      {errors.instagramUrl && (
                        <p className="text-xs text-red-600 mt-1">{errors.instagramUrl}</p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="set-linkedin"
                        className="block text-xs font-semibold text-[#172027] mb-1.5"
                      >
                        LinkedIn URL
                      </label>
                      <input
                        id="set-linkedin"
                        type="url"
                        value={settingsForm.linkedinUrl ?? ''}
                        onChange={(e) =>
                          onChange((prev) => ({ ...prev, linkedinUrl: e.target.value }))
                        }
                        placeholder="https://linkedin.com/company/yourbrand"
                        className="w-full px-3.5 py-2.5 text-sm border border-[#CFD4C9] rounded-lg focus:border-[#303C2B]"
                      />
                      {errors.linkedinUrl && (
                        <p className="text-xs text-red-600 mt-1">{errors.linkedinUrl}</p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="set-facebook"
                        className="block text-xs font-semibold text-[#172027] mb-1.5"
                      >
                        Facebook URL
                      </label>
                      <input
                        id="set-facebook"
                        type="url"
                        value={settingsForm.facebookUrl ?? ''}
                        onChange={(e) =>
                          onChange((prev) => ({ ...prev, facebookUrl: e.target.value }))
                        }
                        placeholder="https://facebook.com/yourbrand"
                        className="w-full px-3.5 py-2.5 text-sm border border-[#CFD4C9] rounded-lg focus:border-[#303C2B]"
                      />
                      {errors.facebookUrl && (
                        <p className="text-xs text-red-600 mt-1">{errors.facebookUrl}</p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="set-youtube"
                        className="block text-xs font-semibold text-[#172027] mb-1.5"
                      >
                        YouTube URL
                      </label>
                      <input
                        id="set-youtube"
                        type="url"
                        value={settingsForm.youtubeUrl ?? ''}
                        onChange={(e) =>
                          onChange((prev) => ({ ...prev, youtubeUrl: e.target.value }))
                        }
                        placeholder="https://youtube.com/@yourbrand"
                        className="w-full px-3.5 py-2.5 text-sm border border-[#CFD4C9] rounded-lg focus:border-[#303C2B]"
                      />
                      {errors.youtubeUrl && (
                        <p className="text-xs text-red-600 mt-1">{errors.youtubeUrl}</p>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {feedback && (
                <p
                  className={`text-xs font-medium px-3.5 py-2.5 rounded-lg border ${
                    isSuccessFeedback
                      ? 'text-[#2E7D32] bg-[#EEF5EE] border-[#C5DEC6]'
                      : 'text-red-800 bg-red-50 border-red-200'
                  }`}
                >
                  {feedback}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#303C2B] hover:bg-[#232D20] disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>{saving ? 'Saving...' : 'Save Storefront Settings'}</span>
                </button>

                {activeTab === 'languages' && onPreviewLanguage && (
                  <button
                    type="button"
                    onClick={() => onPreviewLanguage(defaultLang)}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-[#172027] bg-[#F5F6F3] hover:bg-[#E8EBE4] border border-[#CFD4C9] rounded-lg transition-colors cursor-pointer"
                  >
                    <ExternalLink className="w-4 h-4 text-[#303C2B]" />
                    <span>Preview Site in {defaultLangMeta.label}</span>
                  </button>
                )}
              </div>
            </form>
          ) : (
            /* TAB 4: ADMIN SECURITY */
            <form
              onSubmit={handlePasswordSubmit}
              className="bg-white border border-[#E3E6DF] rounded-xl p-6 space-y-5"
            >
              <div className="pb-3 border-b border-[#EFEFEA]">
                <h2 className="text-base font-bold text-[#172027]">Change Owner Admin Password</h2>
                <p className="text-xs text-[#58625D] mt-0.5">
                  Update the password used to sign in to this owner backend.
                </p>
              </div>

              {usingEnvPasscode ? (
                <div className="p-4 text-xs text-amber-900 bg-amber-50 border border-amber-200 rounded-lg leading-relaxed">
                  Admin authentication is currently controlled by the{' '}
                  <code className="font-mono font-semibold">ADMIN_PASSCODE</code> server
                  environment variable. Update it in your environment configuration to change the
                  passcode.
                </div>
              ) : (
                <>
                  <div className="space-y-4">
                    <div>
                      <label
                        htmlFor="sec-current-pw"
                        className="block text-xs font-semibold text-[#172027] mb-1.5"
                      >
                        Current Owner Password
                      </label>
                      <input
                        id="sec-current-pw"
                        type="password"
                        required
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        placeholder="Enter current password"
                        className="w-full px-3.5 py-2.5 text-sm border border-[#CFD4C9] rounded-lg focus:border-[#303C2B]"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="sec-new-pw"
                          className="block text-xs font-semibold text-[#172027] mb-1.5"
                        >
                          New Owner Password
                        </label>
                        <input
                          id="sec-new-pw"
                          type="password"
                          required
                          minLength={8}
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          placeholder="At least 8 characters"
                          className="w-full px-3.5 py-2.5 text-sm border border-[#CFD4C9] rounded-lg focus:border-[#303C2B]"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="sec-confirm-pw"
                          className="block text-xs font-semibold text-[#172027] mb-1.5"
                        >
                          Confirm New Password
                        </label>
                        <input
                          id="sec-confirm-pw"
                          type="password"
                          required
                          minLength={8}
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          placeholder="Repeat new password"
                          className="w-full px-3.5 py-2.5 text-sm border border-[#CFD4C9] rounded-lg focus:border-[#303C2B]"
                        />
                      </div>
                    </div>
                  </div>

                  {passwordFeedback && (
                    <p
                      className={`text-xs font-medium px-3.5 py-2.5 rounded-lg border ${
                        passwordFeedback.ok
                          ? 'text-[#2E7D32] bg-[#EEF5EE] border-[#C5DEC6]'
                          : 'text-red-800 bg-red-50 border-red-200'
                      }`}
                    >
                      {passwordFeedback.message}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={passwordSaving}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#303C2B] hover:bg-[#232D20] disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
                  >
                    <KeyRound className="w-4 h-4" />
                    <span>{passwordSaving ? 'Updating...' : 'Update Owner Password'}</span>
                  </button>
                </>
              )}
            </form>
          )}
        </div>

        {/* Right 5 Columns: Live Storefront Preview */}
        <aside className="lg:col-span-5 space-y-5">
          {/* Live Contact Card Preview */}
          <div className="bg-white border border-[#E3E6DF] rounded-xl p-6 space-y-4">
            <div className="pb-3 border-b border-[#EFEFEA]">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#58625D]">
                LIVE PREVIEW
              </p>
              <h2 className="text-base font-bold text-[#172027] mt-0.5">
                {(settingsForm.companyName ?? '').trim() || 'Baglongfan'} · Contact Card
              </h2>
            </div>

            <div className="space-y-3 text-xs bg-[#F9FAF8] border border-[#E3E6DF] rounded-lg p-4">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#303C2B] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#172027]">Office / Showroom</p>
                  <p className="text-[#58625D] mt-0.5">{resolveDisplayAddress(settingsForm)}</p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 text-[#303C2B] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#172027]">Direct Phone</p>
                  <p className="text-[#58625D] font-mono mt-0.5">
                    {resolveDisplayPhone(settingsForm)}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Mail className="w-4 h-4 text-[#303C2B] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#172027]">Business Email</p>
                  <p className="text-[#58625D] font-mono mt-0.5">
                    {resolveDisplayEmail(settingsForm)}
                  </p>
                </div>
              </div>

              {(settingsForm.wechatId ?? '').trim() && (
                <div className="flex items-start gap-2.5">
                  <MessageCircle className="w-4 h-4 text-[#303C2B] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-[#172027]">WeChat ID</p>
                    <p className="text-[#58625D] font-mono mt-0.5">{settingsForm.wechatId}</p>
                  </div>
                </div>
              )}

              <div className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-[#303C2B] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#172027]">Business Hours</p>
                  <p className="text-[#58625D] mt-0.5">
                    {settingsForm.businessHours.trim() || 'Mon – Sat · 09:00 – 18:30 (GMT+8)'}
                  </p>
                </div>
              </div>

              {socialLinksPreview.length > 0 && (
                <div className="pt-2 border-t border-[#E3E6DF] flex flex-wrap gap-1.5">
                  {socialLinksPreview.map((s) => (
                    <span
                      key={s.label}
                      className="px-2 py-0.5 rounded bg-white border border-[#CFD4C9] text-[11px] font-medium text-[#303C2B]"
                    >
                      {s.label}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <a
              href={buildWhatsAppUrl(
                settingsForm.whatsappNumber || '+86 195 7671 5473',
                settingsForm.whatsappGreeting ||
                  'Hello Longfan Bags, testing WhatsApp link from Admin Settings.'
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#25D366] hover:bg-[#1EBE5D] rounded-lg transition-colors"
            >
              <WhatsAppOfficialIcon className="w-4 h-4" />
              <span>
                Test WhatsApp ({settingsForm.whatsappNumber || '+86 195 7671 5473'})
              </span>
            </a>
          </div>

          {/* Active Language Status Preview */}
          <div className="bg-white border border-[#E3E6DF] rounded-xl p-6 space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-[#303C2B]" />
                <h2 className="text-sm font-bold text-[#172027]">Active Website Languages</h2>
              </div>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-[#F5F6F3] border border-[#E3E6DF] text-[#303C2B]">
                Default: {defaultLangMeta.label}
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {SUPPORTED_LANGUAGES.filter((l) => enabledLangs.includes(l.code)).map((lang) => (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => onPreviewLanguage?.(lang.code)}
                  title={`Open storefront in ${lang.label}`}
                  className={`px-2.5 py-1 text-xs rounded-md border transition-colors cursor-pointer ${
                    lang.code === defaultLang
                      ? 'bg-[#303C2B] text-white border-[#303C2B] font-semibold'
                      : 'bg-[#F9FAF8] text-[#172027] border-[#DDE0D8] hover:border-[#303C2B]'
                  }`}
                >
                  {lang.label}
                </button>
              ))}
            </div>
            <p className="text-[11px] text-[#58625D]">
              Click any active language badge above to preview the live storefront in that
              language.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
