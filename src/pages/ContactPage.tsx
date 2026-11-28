import { useState, type FormEvent } from 'react';
import { CheckCircle2, Clock, Mail, MapPin, MessageCircle, Phone, Send } from 'lucide-react';
import type { TranslationDict } from '../i18n/translations';
import type { LanguageCode, SiteContactSettings } from '../types/baglongfan';
import { PageHeader } from '../components/PageHeader';
import { GA_EVENTS } from '../utils/googleAnalytics';
import { trackMetaPixelEvent } from '../utils/metaPixel';
import { buildWhatsAppUrl, validateContactInput } from '../utils/quoteLogic';
import {
  resolveDisplayAddress,
  resolveDisplayEmail,
  resolveDisplayPhone,
  toTelHref,
} from '../utils/siteSettings';

interface ContactPageProps {
  t: TranslationDict;
  language: LanguageCode;
  ownerWhatsApp: string;
  siteSettings: SiteContactSettings;
  onNavigate: (path: string) => void;
}

export function ContactPage({
  t,
  language,
  ownerWhatsApp,
  siteSettings,
  onNavigate,
}: ContactPageProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [company, setCompany] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setServerError('');
    const validation = validateContactInput({ name, email, whatsapp, subject, message });
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          whatsapp: whatsapp.trim(),
          company: company.trim(),
          subject: subject.trim(),
          message: message.trim(),
          language,
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        fieldErrors?: Record<string, string>;
      };
      if (!res.ok) {
        if (data.fieldErrors) setErrors(data.fieldErrors);
        setServerError(data.error || 'Could not send message. Please try again.');
        return;
      }
      setSubmitted(true);
      GA_EVENTS.contactSubmitted();
      trackMetaPixelEvent('Lead', { content_name: 'contact_form' });
    } catch {
      setServerError('Network error while sending message.');
    } finally {
      setSubmitting(false);
    }
  };

  const socialLinks = [
    { label: 'Instagram', url: siteSettings.instagramUrl },
    { label: 'LinkedIn', url: siteSettings.linkedinUrl },
    { label: 'Facebook', url: siteSettings.facebookUrl },
    { label: 'YouTube', url: siteSettings.youtubeUrl },
  ].filter((item) => item.url && item.url.trim().length > 0);

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: t.ui.navHome, href: '/' }, { label: t.navContact }]}
        eyebrow={t.ui.contactEyebrow}
        title={t.ui.contactTitle}
        subtitle={t.ui.contactSubtitle}
        onNavigate={onNavigate}
      />

      <section className="py-10 sm:py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Contact Details */}
          <aside className="lg:col-span-5 space-y-6">
            <div className="bg-[#F5F6F3] border border-[#E6E8E2] rounded-[2px] p-6 space-y-4">
              <h2 className="text-lg font-bold text-[#172027]">{t.contactDirectTitle}</h2>
              <dl className="space-y-3.5 text-sm text-[#4A534E]">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#303C2B] mt-0.5 shrink-0" />
                  <div>
                    <dt className="text-xs font-semibold text-[#172027]">{t.ui.officeShowroomLabel}</dt>
                    <dd className="text-xs sm:text-sm text-[#58625D] mt-0.5">
                      {resolveDisplayAddress(siteSettings)}
                    </dd>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-[#303C2B] mt-0.5 shrink-0" />
                  <div>
                    <dt className="text-xs font-semibold text-[#172027]">{t.ui.phoneLabel}</dt>
                    <dd className="text-xs sm:text-sm text-[#58625D] mt-0.5">
                      <a
                        href={toTelHref(resolveDisplayPhone(siteSettings))}
                        className="hover:text-[#172027] hover:underline transition-colors"
                      >
                        {resolveDisplayPhone(siteSettings)}
                      </a>
                    </dd>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-[#303C2B] mt-0.5 shrink-0" />
                  <div>
                    <dt className="text-xs font-semibold text-[#172027]">{t.ui.emailLabel}</dt>
                    <dd className="text-xs sm:text-sm text-[#58625D] mt-0.5">
                      <a
                        href={`mailto:${resolveDisplayEmail(siteSettings)}`}
                        className="hover:text-[#172027] hover:underline transition-colors"
                      >
                        {resolveDisplayEmail(siteSettings)}
                      </a>
                    </dd>
                  </div>
                </div>
                {siteSettings.wechatId && (
                  <div className="flex items-start gap-3">
                    <MessageCircle className="w-4 h-4 text-[#303C2B] mt-0.5 shrink-0" />
                    <div>
                      <dt className="text-xs font-semibold text-[#172027]">{t.ui.wechatLabel}</dt>
                      <dd className="text-xs sm:text-sm text-[#58625D] mt-0.5">
                        {siteSettings.wechatId}
                      </dd>
                    </div>
                  </div>
                )}
                <div className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-[#303C2B] mt-0.5 shrink-0" />
                  <div>
                    <dt className="text-xs font-semibold text-[#172027]">{t.ui.businessHoursLabel}</dt>
                    <dd className="text-xs sm:text-sm text-[#58625D] mt-0.5">
                      {siteSettings.businessHours}
                    </dd>
                  </div>
                </div>
              </dl>

              {socialLinks.length > 0 && (
                <div className="pt-2 border-t border-[#E6E8E2]">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#58625D] mb-2">
                    {t.ui.followUs}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {socialLinks.map((social) => (
                      <a
                        key={social.label}
                        href={social.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-2.5 py-1 text-xs font-medium text-[#303C2B] bg-white border border-[#CFD4C9] hover:border-[#303C2B] rounded-[2px] transition-colors"
                      >
                        {social.label}
                      </a>
                    ))}
                  </div>
                </div>
              )}

              <div className="pt-2">
                <a
                  href={buildWhatsAppUrl(
                    ownerWhatsApp,
                    siteSettings.whatsappGreeting ||
                      'Hello Baglongfan, I would like to discuss a wholesale bag sourcing inquiry.'
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                    GA_EVENTS.whatsAppClicked('contact_page');
                    trackMetaPixelEvent('Contact', { channel: 'whatsapp_contact_page' });
                  }}
                  className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#303C2B] hover:bg-[#232D20] rounded-[2px] transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>{t.ui.chatDirectlyWhatsApp}</span>
                </a>
              </div>
            </div>
          </aside>

          {/* Contact Form */}
          <div className="lg:col-span-7 bg-white border border-[#E6E8E2] rounded-[2px] p-6 sm:p-8">
            {submitted ? (
              <div className="py-10 text-center space-y-4">
                <div className="w-12 h-12 mx-auto rounded-full bg-[#303C2B]/10 text-[#303C2B] flex items-center justify-center">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h2 className="text-xl font-bold text-[#172027]">{t.ui.contactSuccessTitle}</h2>
                <p className="text-sm text-[#58625D] max-w-md mx-auto">
                  {t.ui.contactSuccessBody}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setSubject('');
                    setMessage('');
                  }}
                  className="px-4 py-2 text-xs font-semibold text-[#172027] border border-[#CFD4C9] rounded-[2px] cursor-pointer"
                >
                  {t.ui.sendAnotherMessage}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                <h2 className="text-lg font-bold text-[#172027]">{t.ui.contactFormHeading}</h2>

                {serverError && (
                  <div
                    role="alert"
                    className="p-3 text-xs text-red-800 bg-red-50 border border-red-200 rounded-[2px]"
                  >
                    {serverError}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="contact-name" className="block text-xs font-semibold text-[#172027] mb-1">
                      {t.fieldYourName} *
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-[#CFD4C9] rounded-[2px] focus:border-[#303C2B]"
                    />
                    {errors.name && <p className="text-xs text-red-600 mt-1">{errors.name}</p>}
                  </div>
                  <div>
                    <label htmlFor="contact-email" className="block text-xs font-semibold text-[#172027] mb-1">
                      {t.fieldEmail} *
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-[#CFD4C9] rounded-[2px] focus:border-[#303C2B]"
                    />
                    {errors.email && <p className="text-xs text-red-600 mt-1">{errors.email}</p>}
                  </div>
                  <div>
                    <label htmlFor="contact-wa" className="block text-xs font-semibold text-[#172027] mb-1">
                      {t.fieldWhatsApp}
                    </label>
                    <input
                      id="contact-wa"
                      type="tel"
                      value={whatsapp}
                      onChange={(e) => setWhatsapp(e.target.value)}
                      placeholder="+44 7700 900123"
                      className="w-full px-3 py-2 text-sm border border-[#CFD4C9] rounded-[2px] focus:border-[#303C2B]"
                    />
                    {errors.whatsapp && <p className="text-xs text-red-600 mt-1">{errors.whatsapp}</p>}
                  </div>
                  <div>
                    <label htmlFor="contact-company" className="block text-xs font-semibold text-[#172027] mb-1">
                      {t.fieldCompany}
                    </label>
                    <input
                      id="contact-company"
                      type="text"
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-[#CFD4C9] rounded-[2px] focus:border-[#303C2B]"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-subject" className="block text-xs font-semibold text-[#172027] mb-1">
                    {t.ui.fieldSubject} *
                  </label>
                  <input
                    id="contact-subject"
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder={t.ui.subjectPlaceholder}
                    className="w-full px-3 py-2 text-sm border border-[#CFD4C9] rounded-[2px] focus:border-[#303C2B]"
                  />
                  {errors.subject && <p className="text-xs text-red-600 mt-1">{errors.subject}</p>}
                </div>

                <div>
                  <label htmlFor="contact-msg" className="block text-xs font-semibold text-[#172027] mb-1">
                    {t.fieldMessage} *
                  </label>
                  <textarea
                    id="contact-msg"
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={t.ui.contactMessagePlaceholder}
                    className="w-full px-3 py-2 text-sm border border-[#CFD4C9] rounded-[2px] focus:border-[#303C2B]"
                  />
                  {errors.message && <p className="text-xs text-red-600 mt-1">{errors.message}</p>}
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#303C2B] hover:bg-[#232D20] disabled:opacity-60 rounded-[2px] cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>{submitting ? t.ui.sendingBtn : t.ui.sendMessageBtn}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
