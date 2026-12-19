import { MaterialIcon } from '../../../../components/ui/MaterialIcon';
import { SectionAccent } from '../../../../components/ui/SectionAccent';
import { SCHOLARLY_COUNCIL } from '../../../../data/catalogData';

export function ScholarlyCouncilSection() {
  return (
    <section className="relative overflow-hidden px-gutter-mobile md:px-margin mb-space-xl flex flex-col gap-space-md max-w-[1280px] w-full mx-auto">
      <SectionAccent variant="sacred" />

      <div className="relative z-10">
        <h2 className="font-title-lg md:font-headline-md text-title-lg md:text-headline-md text-on-surface">
          Scholarly Council &amp; Verification
        </h2>
        <p className="font-body-sm md:font-body-md text-body-sm md:text-body-md text-text-muted">
          Every reading is manually reviewed by certified scholars
        </p>
      </div>

      <div className="relative z-10 grid grid-cols-2 md:grid-cols-2 gap-3 md:gap-gutter">
        {SCHOLARLY_COUNCIL.map((scholar) => (
          <article
            key={scholar.id}
            className="bg-surface-card rounded-xl p-3 md:p-space-md shadow-sm flex flex-col md:flex-row md:items-center gap-2 md:gap-space-md border border-border-sand/40"
          >
            <div className="relative w-full md:w-28 h-28 rounded-lg overflow-hidden bg-surface-container shrink-0">
              <img
                src={scholar.imageUrl}
                alt={scholar.imageAlt}
                className="w-full h-full object-cover"
                loading="lazy"
              />
              <span className="absolute bottom-1.5 left-1.5 px-1.5 py-0.5 rounded bg-surface/90 text-on-surface font-label-sm text-label-sm font-semibold flex items-center gap-0.5">
                <MaterialIcon name="verified" filled className="text-[12px] text-primary" />
                {scholar.titleBadge}
              </span>
            </div>

            <div className="flex flex-col">
              <h3 className="font-title-md md:font-title-lg text-title-md md:text-title-lg text-on-surface truncate">
                {scholar.name}
              </h3>
              <p className="font-label-sm md:font-body-sm text-label-sm md:text-body-sm text-text-muted">
                {scholar.credentials}
              </p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
