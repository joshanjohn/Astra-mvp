import { MaterialIcon } from '../../../../components/ui/MaterialIcon';
import { ReportProduct } from '../../../../types/astraTypes';

interface CatalogReportCardProps {
  product: ReportProduct;
  onSelect: (product: ReportProduct) => void;
}

export function CatalogReportCard({ product, onSelect }: CatalogReportCardProps) {
  return (
    <article className="bg-surface-card rounded-xl p-space-lg shadow-sm flex flex-col justify-between gap-space-sm relative border border-border-sand/40 hover:shadow-md transition-shadow">
      <div className="flex flex-col gap-space-sm">
        <div className="flex items-center justify-between">
          <span className="px-2 py-0.5 bg-secondary-container text-on-secondary-fixed font-label-sm text-label-sm rounded-full font-semibold">
            {product.discountBadge}
          </span>
          <div className="flex items-baseline gap-1.5">
            <span className="line-through text-text-muted font-body-sm text-body-sm">
              ₹{product.originalPrice}
            </span>
            <span className="font-headline-sm text-headline-sm font-bold text-primary">
              ₹{product.price}
            </span>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-lg bg-surface-container flex items-center justify-center text-primary shrink-0">
            <MaterialIcon name={product.iconName} className="text-[22px]" />
          </div>
          <div>
            <h3 className="font-title-lg text-title-lg text-on-surface">{product.title}</h3>
            <p className="font-body-sm text-body-sm text-text-muted">{product.summary}</p>
          </div>
        </div>

        <ul className="space-y-1.5 text-on-surface-variant font-body-sm text-body-sm bg-surface-container-low p-3 rounded-lg">
          {product.highlights.map((item) => (
            <li key={item} className="flex items-start gap-2">
              <MaterialIcon name="check" className="text-[16px] text-secondary shrink-0 mt-0.5" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>

      <button
        type="button"
        onClick={() => onSelect(product)}
        className="w-full h-12 bg-surface-container-high hover:bg-surface-variant text-on-surface font-label-lg text-label-lg rounded-lg flex items-center justify-center gap-2 active:scale-[0.99] transition-all"
      >
        <span>{product.ctaLabel}</span>
        <MaterialIcon name="arrow_forward" className="text-[18px]" />
      </button>
    </article>
  );
}
