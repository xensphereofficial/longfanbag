import { ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';
import { findGuideBySlug } from '../data/editorial';
import type { TranslationDict } from '../i18n/translations';
import type { LanguageCode } from '../types/baglongfan';
import { PageHeader } from '../components/PageHeader';
import { NotFoundPage } from './NotFoundPage';
import { buildQuotePagePath } from '../utils/router';

interface GuideDetailPageProps {
  slug: string;
  language: LanguageCode;
  t: TranslationDict;
  ownerWhatsApp?: string;
  onNavigate: (path: string) => void;
}

export function GuideDetailPage({
  slug,
  language,
  t,
  ownerWhatsApp = '',
  onNavigate,
}: GuideDetailPageProps) {
  const guide = findGuideBySlug(slug, language);
  if (!guide) {
    return <NotFoundPage t={t} ownerWhatsApp={ownerWhatsApp} onNavigate={onNavigate} />;
  }
  const nav = (path: string) => (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <>
      <PageHeader
        breadcrumbs={[
          { label: t.ui.navHome, href: '/' },
          { label: t.ui.navResources, href: '/resources' },
          { label: guide.category },
        ]}
        eyebrow={`${guide.category.toUpperCase()} · ${guide.readTime.toUpperCase()}`}
        title={guide.title}
        subtitle={guide.excerpt}
        onNavigate={onNavigate}
        action={
          <a
            href="/resources"
            onClick={nav('/resources')}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold text-[#172027] bg-white border border-[#CFD4C9] hover:border-[#172027] rounded-[2px] whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{t.ui.allGuides}</span>
          </a>
        }
      />

      <article className="py-12 sm:py-16 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="aspect-[16/9] rounded-[2px] overflow-hidden bg-[#F5F6F3] border border-[#E6E8E2]">
            <img
              src={guide.imageUrl}
              alt={guide.imageAlt}
              className="w-full h-full object-cover object-center"
            />
          </div>

          <div className="bg-[#F5F6F3] border border-[#E6E8E2] rounded-[2px] p-6 space-y-3">
            <h2 className="text-sm font-bold uppercase tracking-wider text-[#303C2B]">
              {t.ui.keyBuyerTakeaways}
            </h2>
            <ul className="space-y-2 text-sm text-[#172027]">
              {guide.keyTakeaways.map((point) => (
                <li key={point} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#303C2B] mt-0.5 shrink-0" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-8">
            {guide.sections.map((section) => (
              <section key={section.heading} className="space-y-3">
                <h2 className="text-xl sm:text-2xl font-bold text-[#172027]">
                  {section.heading}
                </h2>
                {section.paragraphs.map((p) => (
                  <p key={p} className="text-sm sm:text-base text-[#4A534E] leading-[1.75]">
                    {p}
                  </p>
                ))}
                {section.bullets && (
                  <ul className="space-y-2 text-sm text-[#4A534E] list-disc ps-5 marker:text-[#303C2B]">
                    {section.bullets.map((b) => (
                      <li key={b} className="leading-relaxed">
                        {b}
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
          </div>

          <div className="pt-8 border-t border-[#E6E8E2] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-sm text-[#58625D]">
              {t.ui.guideCtaPrompt}
            </p>
            <a
              href={buildQuotePagePath('custom')}
              onClick={nav(buildQuotePagePath('custom'))}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#303C2B] hover:bg-[#232D20] rounded-[2px] whitespace-nowrap"
            >
              <span>{t.headerRequestQuote}</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      </article>
    </>
  );
}
