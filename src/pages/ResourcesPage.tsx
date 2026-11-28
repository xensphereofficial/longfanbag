import { ArrowRight } from 'lucide-react';
import { getDestinationMarkets, getSourcingGuides } from '../data/editorial';
import type { TranslationDict } from '../i18n/translations';
import type { LanguageCode } from '../types/baglongfan';
import { PageHeader } from '../components/PageHeader';
import { buildQuotePagePath } from '../utils/router';

interface ResourcesPageProps {
  t: TranslationDict;
  language: LanguageCode;
  onNavigate: (path: string) => void;
}

export function ResourcesPage({ t, language, onNavigate }: ResourcesPageProps) {
  const sourcingGuides = getSourcingGuides(language);
  const destinationMarkets = getDestinationMarkets(language);

  const nav = (path: string) => (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: t.ui.navHome, href: '/' }, { label: t.ui.navResources }]}
        eyebrow={t.ui.guidesEyebrow}
        title={t.ui.resourcesHeading}
        subtitle={t.ui.resourcesSubtext}
        onNavigate={onNavigate}
      />

      {/* Guides List */}
      <section className="py-12 sm:py-16 bg-white border-b border-[#E6E8E2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold text-[#172027] mb-8">{t.ui.guidesHeading}</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {sourcingGuides.map((guide) => (
              <a
                key={guide.slug}
                href={`/resources/${guide.slug}`}
                onClick={nav(`/resources/${guide.slug}`)}
                className="group bg-white border border-[#E6E8E2] hover:border-[#303C2B] rounded-[2px] overflow-hidden flex flex-col transition-colors"
              >
                <div className="aspect-[16/10] bg-[#ECEEE8] overflow-hidden">
                  <img
                    src={guide.imageUrl}
                    alt={guide.imageAlt}
                    className="w-full h-full object-cover object-center group-hover:scale-[1.03] transition-transform duration-500"
                  />
                </div>
                <div className="p-6 flex flex-col flex-1">
                  <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5D6661] mb-2">
                    <span className="text-[#303C2B]">{guide.category}</span>
                    <span>·</span>
                    <span>{guide.readTime}</span>
                  </div>
                  <h3
                    className="text-lg font-bold text-[#172027] group-hover:text-[#303C2B] leading-snug mb-2"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    {guide.title}
                  </h3>
                  <p className="text-sm text-[#58625D] leading-relaxed flex-1">{guide.excerpt}</p>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#172027] group-hover:text-[#303C2B] mt-4 pt-3.5 border-t border-[#E6E8E2]">
                    <span>{t.ui.readArticle}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* Destination Export Planning */}
      <section className="py-12 sm:py-16 bg-[#F5F6F3]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold text-[#172027] mb-3">
            {t.ui.destSectionHeading}
          </h2>
          <p className="text-sm text-[#58625D] mb-8 max-w-2xl">
            {t.ui.destSectionSubtext}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {destinationMarkets.map((market) => (
              <div
                key={market.id}
                className="bg-white border border-[#E6E8E2] rounded-[2px] overflow-hidden flex flex-col"
              >
                <div className="aspect-[16/8] bg-[#ECEEE8] overflow-hidden">
                  <img
                    src={market.imageUrl}
                    alt={market.imageAlt}
                    className="w-full h-full object-cover object-center"
                  />
                </div>
                <div className="p-6 flex flex-col flex-1 space-y-3">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-lg font-bold text-[#172027]">{market.regionName}</h3>
                    <span className="text-[11px] font-mono text-[#303C2B]">
                      {market.shippingRoutes}
                    </span>
                  </div>
                  <p className="text-xs text-[#58625D]">{market.shortSubtitle}</p>
                  <ul className="space-y-1.5 text-xs text-[#4A534E] list-disc ps-4 flex-1">
                    {market.planningFocus.map((pt) => (
                      <li key={pt}>{pt}</li>
                    ))}
                  </ul>
                  <div className="pt-2">
                    <a
                      href={buildQuotePagePath('custom', undefined, undefined, market.marketParam)}
                      onClick={nav(
                        buildQuotePagePath('custom', undefined, undefined, market.marketParam)
                      )}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#303C2B] hover:underline"
                    >
                      <span>
                        {t.ui.requestQuoteForPrefix} {market.regionName}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
