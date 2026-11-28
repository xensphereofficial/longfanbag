import type { ReactNode } from 'react';
import { ChevronRight } from 'lucide-react';

interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface PageHeaderProps {
  breadcrumbs: BreadcrumbItem[];
  eyebrow?: string;
  title: string;
  subtitle?: string;
  onNavigate: (path: string) => void;
  action?: ReactNode;
}

export function PageHeader({
  breadcrumbs,
  eyebrow,
  title,
  subtitle,
  onNavigate,
  action,
}: PageHeaderProps) {
  return (
    <section className="bg-[#F5F6F3] border-b border-[#E6E8E2]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <nav aria-label="Breadcrumb" className="mb-4">
          <ol className="flex flex-wrap items-center gap-1.5 text-xs text-[#58625D]">
            {breadcrumbs.map((crumb, idx) => {
              const isLast = idx === breadcrumbs.length - 1;
              return (
                <li key={`${crumb.label}-${idx}`} className="inline-flex items-center gap-1.5">
                  {idx > 0 && (
                    <ChevronRight
                      className="w-3.5 h-3.5 text-[#8C958E] rtl:rotate-180"
                      aria-hidden="true"
                    />
                  )}
                  {crumb.href && !isLast ? (
                    <a
                      href={crumb.href}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(crumb.href!);
                      }}
                      className="hover:text-[#172027] transition-colors"
                    >
                      {crumb.label}
                    </a>
                  ) : (
                    <span className="font-medium text-[#172027]">{crumb.label}</span>
                  )}
                </li>
              );
            })}
          </ol>
        </nav>

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
          <div className="max-w-3xl">
            {eyebrow && (
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#303C2B] mb-2">
                {eyebrow}
              </p>
            )}
            <h1 className="text-[28px] sm:text-4xl font-bold text-[#172027] leading-[1.18] tracking-[-0.015em]">
              {title}
            </h1>
            {subtitle && (
              <p className="text-sm sm:text-base text-[#58625D] mt-3 leading-relaxed max-w-2xl">
                {subtitle}
              </p>
            )}
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </div>
      </div>
    </section>
  );
}
