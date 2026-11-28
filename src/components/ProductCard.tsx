import { useState } from 'react';
import { ArrowRight, Images, ShoppingBag } from 'lucide-react';
import type { ReferenceProduct } from '../types/baglongfan';
import type { TranslationDict } from '../i18n/translations';
import { getProductGallery } from '../utils/productLogic';

interface ProductCardProps {
  product: ReferenceProduct;
  t: TranslationDict;
  onViewSpecs: (modelCode: string) => void;
  onRequestQuote: (product: ReferenceProduct, selectedColor: string) => void;
}

export function ProductCard({
  product,
  t,
  onViewSpecs,
  onRequestQuote,
}: ProductCardProps) {
  const [selectedColor, setSelectedColor] = useState(product.colors[0]?.name ?? 'Black');
  const [imageError, setImageError] = useState(false);

  const gallery = getProductGallery(product);
  const primaryPhoto = gallery[0] ?? product.imageUrl;
  const secondaryPhoto = gallery.length > 1 ? gallery[1] : null;

  const translatedProduct = t.products[product.id];
  const displayName = translatedProduct?.name ?? product.defaultName;
  const displayCategory =
    translatedProduct?.category ?? product.categoryLabel ?? t.ui.referenceStyleFallback;
  const displayNote = translatedProduct?.note ?? product.description ?? '';
  const translatedSelectedColor = t.colors[selectedColor] ?? selectedColor;
  const detailPath = `/products/${product.modelCode}`;

  const handleOpenDetail = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    onViewSpecs(product.modelCode);
  };

  return (
    <article className="group flex flex-col bg-white border border-[#E6E8E2] rounded-[2px] overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:border-[#CFD4C9] hover:shadow-[0_10px_28px_rgba(23,32,39,0.05)]">
      {/* Studio Product Photo on Clean Alabaster Ground */}
      <a
        href={detailPath}
        onClick={handleOpenDetail}
        aria-label={`View specifications for ${displayName} (${product.modelCode})`}
        className="relative block aspect-[4/3] w-full bg-[#F5F6F3] overflow-hidden"
      >
        {!imageError ? (
          <>
            <img
              src={primaryPhoto}
              alt={`${displayName} (${product.modelCode}) wholesale reference bag`}
              referrerPolicy="no-referrer"
              loading="lazy"
              onError={() => setImageError(true)}
              className={`w-full h-full object-cover object-center transition-all duration-300 group-hover:scale-[1.03] ${
                secondaryPhoto ? 'group-hover:opacity-0' : ''
              }`}
            />
            {secondaryPhoto && (
              <img
                src={secondaryPhoto}
                alt={`${displayName} (${product.modelCode}) alternate view`}
                referrerPolicy="no-referrer"
                loading="lazy"
                className="absolute inset-0 w-full h-full object-cover object-center opacity-0 transition-all duration-300 group-hover:opacity-100 group-hover:scale-[1.03]"
              />
            )}
            {gallery.length > 1 && (
              <span className="absolute bottom-2.5 end-2.5 inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-mono font-semibold bg-[#172027]/75 text-white rounded-[2px] backdrop-blur-[1px]">
                <Images className="w-3 h-3" aria-hidden="true" />
                <span>{gallery.length}</span>
              </span>
            )}
          </>
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center gap-2 bg-[#F5F6F3] text-[#58625D] p-6 text-center">
            <ShoppingBag className="w-8 h-8 text-[#8C958E]" aria-hidden="true" />
            <span className="text-xs font-mono">{product.modelCode}</span>
            <span className="text-sm font-medium text-[#172027]">{displayName}</span>
          </div>
        )}
      </a>

      {/* Architectural Specification Body */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col">
        <div className="flex items-center justify-between gap-2 text-xs text-[#6B746F] mb-1.5">
          <span>{displayCategory}</span>
          <span className="font-mono font-medium text-[#39423E]">{product.modelCode}</span>
        </div>

        <div className="flex items-baseline justify-between gap-3 mb-2">
          <h3 className="text-[16px] font-bold text-[#172027] leading-snug">
            <a
              href={detailPath}
              onClick={handleOpenDetail}
              className="hover:text-[#303C2B] transition-colors"
            >
              {displayName}
            </a>
          </h3>
          <p className="text-sm font-semibold text-[#303C2B] whitespace-nowrap shrink-0 tabular-nums">
            <span className="text-xs font-normal text-[#6B746F]">{t.startingFrom}</span>{' '}
            ${product.startingPriceUsd.toFixed(2)}
          </p>
        </div>

        <p className="text-xs text-[#58625D] leading-relaxed mb-4">{displayNote}</p>

        <dl className="space-y-3 text-xs border-t border-[#EFEFEA] pt-3.5 mb-4 sm:mb-5">
          <div className="flex items-center justify-between gap-2">
            <dt className="text-[#6B746F]">{t.dimensionsLabel}</dt>
            <dd className="font-mono text-[#172027] tabular-nums">{product.dimensions}</dd>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <dt className="text-[#6B746F]">{t.coloursLabel}</dt>
              <dd className="text-[#172027] font-medium">{translatedSelectedColor}</dd>
            </div>
            <div
              className="flex flex-wrap items-center gap-2.5 sm:gap-2"
              role="radiogroup"
              aria-label={`${displayName} colours`}
            >
              {product.colors.map((swatch) => {
                const isSelected = swatch.name === selectedColor;
                const swatchLabel = t.colors[swatch.name] ?? swatch.name;
                return (
                  <button
                    key={swatch.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    aria-label={`${swatchLabel} colour for ${displayName}`}
                    title={swatchLabel}
                    onClick={() => setSelectedColor(swatch.name)}
                    className={`w-7 h-7 sm:w-6 sm:h-6 rounded-full flex items-center justify-center transition-transform cursor-pointer ${
                      isSelected
                        ? 'ring-2 ring-offset-2 ring-[#303C2B] scale-105'
                        : 'hover:scale-105'
                    }`}
                    style={{
                      backgroundColor: swatch.hex,
                      border: swatch.borderHex
                        ? `1px solid ${swatch.borderHex}`
                        : '1px solid rgba(23,32,39,0.14)',
                    }}
                  />
                );
              })}
            </div>
          </div>
        </dl>

        <div className="mt-auto space-y-1.5">
          <button
            type="button"
            onClick={() => onRequestQuote(product, selectedColor)}
            className="w-full min-h-[46px] inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-white bg-[#303C2B] hover:bg-[#232D20] rounded-[2px] transition-colors cursor-pointer whitespace-nowrap"
          >
            <span>{t.getQuoteForStyle}</span>
            <ArrowRight className="w-4 h-4 shrink-0 rtl:rotate-180" aria-hidden="true" />
          </button>
          <a
            href={detailPath}
            onClick={handleOpenDetail}
            className="min-h-[38px] flex items-center justify-between text-xs font-medium text-[#58625D] hover:text-[#172027] pt-1 transition-colors"
          >
            <span>{t.ui.viewSpecSheet}</span>
            <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" aria-hidden="true" />
          </a>
        </div>
      </div>
    </article>
  );
}
