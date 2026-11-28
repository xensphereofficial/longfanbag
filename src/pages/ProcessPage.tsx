import { ArrowRight, CheckCircle2, Upload } from 'lucide-react';
import type { TranslationDict } from '../i18n/translations';
import { PageHeader } from '../components/PageHeader';
import { buildQuotePagePath } from '../utils/router';

interface ProcessPageProps {
  t: TranslationDict;
  onNavigate: (path: string) => void;
}

export function ProcessPage({ t, onNavigate }: ProcessPageProps) {
  const nav = (path: string) => (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: t.ui.navHome, href: '/' }, { label: t.navProcess }]}
        eyebrow={t.ui.processEyebrow}
        title={t.processHeading}
        subtitle={t.ui.processPageSubtext}
        onNavigate={onNavigate}
        action={
          <a
            href={buildQuotePagePath('custom')}
            onClick={nav(buildQuotePagePath('custom'))}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#303C2B] hover:bg-[#232D20] rounded-[2px] whitespace-nowrap"
          >
            <span>{t.headerRequestQuote}</span>
            <ArrowRight className="w-4 h-4" />
          </a>
        }
      />

      <section className="py-12 sm:py-16 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
          {t.processSteps.map((step, idx) => (
            <article
              key={step.num}
              className="border border-[#E6E8E2] rounded-[2px] bg-[#F9FAF8] p-6 sm:p-8 grid grid-cols-1 md:grid-cols-12 gap-6 items-start"
            >
              <div className="md:col-span-2 flex md:flex-col items-center md:items-start gap-3">
                <span className="w-10 h-10 rounded-full bg-[#303C2B] text-white font-mono text-sm font-bold inline-flex items-center justify-center">
                  {step.num}
                </span>
                <span className="text-[11px] font-mono uppercase tracking-wider text-[#58625D]">
                  {t.ui.stageLabel} {step.num}
                </span>
              </div>

              <div className="md:col-span-10 space-y-3">
                <h2 className="text-xl font-bold text-[#172027]">{step.title}</h2>
                <p className="text-sm text-[#4A534E] leading-relaxed">{step.desc}</p>
                {t.ui.processDeliverables[idx] && (
                  <ul className="pt-2 grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs text-[#303C2B] font-medium">
                    {t.ui.processDeliverables[idx].map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-1.5 bg-white border border-[#E6E8E2] rounded-[2px] p-2.5"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 mt-0.5 shrink-0 text-[#303C2B]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </article>
          ))}

          <div className="pt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#E6E8E2]">
            <p className="text-sm text-[#58625D]">
              {t.ui.processBottomPrompt}
            </p>
            <div className="flex flex-wrap gap-3">
              <a
                href={buildQuotePagePath('custom')}
                onClick={nav(buildQuotePagePath('custom'))}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#303C2B] hover:bg-[#232D20] rounded-[2px]"
              >
                <span>{t.briefCustomBtn}</span>
                <ArrowRight className="w-4 h-4" />
              </a>
              <a
                href={buildQuotePagePath('upload')}
                onClick={nav(buildQuotePagePath('upload'))}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#172027] bg-white border border-[#CFD4C9] hover:border-[#172027] rounded-[2px]"
              >
                <Upload className="w-4 h-4 text-[#303C2B]" />
                <span>{t.briefUploadBtn}</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
