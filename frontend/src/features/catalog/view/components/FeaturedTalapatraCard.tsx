import { MaterialIcon } from '../../../../components/ui/MaterialIcon';
import { ThaliOllaCard } from '../../../../components/ui/ThaliOllaCard';
import { ReportProduct } from '../../../../types/astraTypes';

interface FeaturedTalapatraCardProps {
  product: ReportProduct;
  onSelect: (product: ReportProduct) => void;
}

const FEATURE_PILLS = [
  { icon: 'account_tree', label: 'D-1 to D-60' },
  { icon: 'favorite', label: 'Career & Vivaha' },
  { icon: 'shield_moon', label: 'Sade Sati' },
  { icon: 'auto_awesome', label: 'Sattvic Upayas' },
];

export function FeaturedTalapatraCard({ product, onSelect }: FeaturedTalapatraCardProps) {
  return (
    <ThaliOllaCard className="p-space-lg md:p-space-xl flex flex-col gap-space-sm md:gap-space-md">
      <div className="flex items-center justify-between pt-3 md:pt-2">
        <span className="px-2.5 py-0.5 bg-[#8B261D] text-[#FCF9F4] font-label-sm text-label-sm uppercase tracking-wider rounded-full shadow-sm inline-flex items-center gap-1">
          <MaterialIcon name="workspace_premium" className="text-[13px]" />
          {product.editionLabel}
        </span>
        <div className="flex items-baseline gap-1.5">
          <span className="line-through text-[#6E5239] font-body-sm text-body-sm">
            ₹{product.originalPrice}
          </span>
          <span className="font-headline-sm md:font-headline-md text-headline-sm md:text-headline-md font-bold text-[#8B261D]">
            ₹{product.price}
          </span>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-space-md">
        <div className="flex flex-col gap-1 lg:max-w-xl">
          <h3 className="font-headline-sm md:font-headline-md text-headline-sm md:text-headline-md text-[#2C1E14]">
            {product.title}
          </h3>
          <p className="font-body-editorial md:font-body-md text-body-sm md:text-body-md text-[#4A321F]">
            {product.summary}
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-2 my-1">
          {FEATURE_PILLS.map((pill) => (
            <div
              key={pill.label}
              className="flex items-center gap-2 p-2 rounded-lg bg-[#FAF1DC]/70 border border-[#C6A972]/50"
            >
              <MaterialIcon name={pill.icon} className="text-[#8B261D] text-[18px]" />
              <span className="font-label-md text-label-md text-[#2C1E14] whitespace-nowrap">
                {pill.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-sm pt-1">
        <div className="flex items-center gap-4 text-[#5C4028] font-label-sm text-label-sm">
          <span className="flex items-center gap-1">
            <MaterialIcon name="check_circle" className="text-[15px] text-[#8B261D]" />
            Acharya Seal + Email
          </span>
          <span className="font-semibold text-[#3B2616]">{product.slaLabel}</span>
        </div>

        <button
          type="button"
          onClick={() => onSelect(product)}
          className="w-full sm:w-auto sm:min-w-[280px] h-12 px-6 bg-primary hover:bg-[#733500] text-on-primary font-label-lg text-label-lg tracking-wider rounded-lg shadow-sm flex items-center justify-center gap-2 active:scale-[0.99] transition-all"
        >
          <span>{product.ctaLabel}</span>
          <MaterialIcon name="arrow_forward" className="text-[18px]" />
        </button>
      </div>
    </ThaliOllaCard>
  );
}
