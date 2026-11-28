import { ArrowRight, CheckCircle2, Upload } from 'lucide-react';
import {
  EDITORIAL_MATERIAL_LIBRARY,
  EDITORIAL_PATTERN_ATELIER,
  EDITORIAL_QC_INSPECTION,
} from '../data/catalog';
import type { TranslationDict } from '../i18n/translations';
import { PageHeader } from '../components/PageHeader';
import { buildQuotePagePath } from '../utils/router';

interface WhyUsPageProps {
  t: TranslationDict;
  onNavigate: (path: string) => void;
}

export function WhyUsPage({ t, onNavigate }: WhyUsPageProps) {
  const nav = (path: string) => (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: t.ui.navHome, href: '/' }, { label: t.navWhyUs }]}
        eyebrow={t.partnerEyebrow}
        title={`Baglongfan — ${t.partnerHeading}`}
        subtitle={t.partnerIntro}
        onNavigate={onNavigate}
        action={
          <a
            href={buildQuotePagePath('custom')}
            onClick={nav(buildQuotePagePath('custom'))}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#303C2B] hover:bg-[#232D20] rounded-[2px] transition-colors whitespace-nowrap"
          >
            <span>{t.headerRequestQuote}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </a>
        }
      />

      {/* Editorial Studio Showcase */}
      <section className="py-12 sm:py-16 bg-white border-b border-[#E6E8E2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {[
              {
                img: EDITORIAL_MATERIAL_LIBRARY,
                alt: 'Baglongfan textile library of nylon, canvas, buckles, and zippers',
                ...(t.ui.studioCards[0] ?? {
                  label: '01 / MATERIAL SELECTION',
                  title: 'Curated Textiles & Hardware',
                  body: '',
                }),
              },
              {
                img: EDITORIAL_PATTERN_ATELIER,
                alt: 'Technical bag pattern drafting studio',
                ...(t.ui.studioCards[1] ?? {
                  label: '02 / OEM & ODM DEVELOPMENT',
                  title: 'Pattern & Sample Precision',
                  body: '',
                }),
              },
              {
                img: EDITORIAL_QC_INSPECTION,
                alt: 'Quality inspection specialist checking backpack seams and zippers',
                ...(t.ui.studioCards[2] ?? {
                  label: '03 / INSPECTION & EXPORT',
                  title: 'Order-Specific QC Plans',
                  body: '',
                }),
              },
            ].map((card) => (
              <article
                key={card.title}
                className="bg-white border border-[#E6E8E2] rounded-[2px] overflow-hidden flex flex-col"
              >
                <div className="aspect-[16/10] bg-[#F5F6F3] overflow-hidden">
                  <img
                    src={card.img}
                    alt={card.alt}
                    className="w-full h-full object-cover object-center"
                  />
                </div>
                <div className="p-6 flex-1 flex flex-col">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#303C2B] mb-2">
                    {card.label}
                  </p>
                  <h2 className="text-lg font-bold text-[#172027] mb-2">{card.title}</h2>
                  <p className="text-sm text-[#58625D] leading-relaxed">{card.body}</p>
                </div>
              </article>
            ))}
          </div>

          {/* 5 Core Capabilities */}
          <div className="pt-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#303C2B] mb-2">
              {t.capabilitiesEyebrow}
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#172027] mb-8">
              {t.capabilitiesHeading}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {t.capabilities.map((cap, idx) => (
                <div
                  key={cap.title}
                  className="p-6 bg-[#F9FAF8] border border-[#E6E8E2] rounded-[2px] space-y-2.5"
                >
                  <span className="font-mono text-xs font-bold text-[#303C2B]">0{idx + 1}</span>
                  <h3 className="text-base font-bold text-[#172027]">{cap.title}</h3>
                  <p className="text-sm text-[#58625D] leading-relaxed">{cap.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="py-12 sm:py-16 bg-[#F5F6F3]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl space-y-2">
            <h2 className="text-2xl font-bold text-[#172027]">
              {t.ui.whyUsBottomHeading}
            </h2>
            <p className="text-sm text-[#58625D] leading-relaxed">
              {t.ui.whyUsBottomBody}
            </p>
            <div className="flex flex-wrap gap-4 pt-1 text-xs text-[#303C2B] font-medium">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" /> {t.ui.whyUsBullet1}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" /> {t.ui.whyUsBullet2}
              </span>
            </div>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <a
              href={buildQuotePagePath('custom')}
              onClick={nav(buildQuotePagePath('custom'))}
              className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#303C2B] hover:bg-[#232D20] rounded-[2px]"
            >
              <span>{t.briefCustomBtn}</span>
              <ArrowRight className="w-4 h-4" />
            </a>
            <a
              href={buildQuotePagePath('upload')}
              onClick={nav(buildQuotePagePath('upload'))}
              className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-[#172027] bg-white border border-[#CFD4C9] hover:border-[#172027] rounded-[2px]"
            >
              <Upload className="w-4 h-4 text-[#303C2B]" />
              <span>{t.briefUploadBtn}</span>
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
