import { REPORT_EXCERPTS } from '../../../../data/reportData';

export function ReportExcerptsCard() {
  return (
    <section
      aria-labelledby="excerpts-heading"
      className="bg-surface-card rounded-xl p-space-lg shadow-sm space-y-space-md border border-border-sand/40"
    >
      <div className="flex items-center justify-between gap-2">
        <h2 id="excerpts-heading" className="font-title-lg text-title-lg text-on-surface">
          Direct Report Excerpts (Pages 3-5 Preview)
        </h2>
        <span className="font-label-sm text-label-sm text-text-muted">3 of 12 pages rendered</span>
      </div>

      <div className="space-y-space-sm font-body-md text-body-md text-text-muted leading-relaxed">
        {REPORT_EXCERPTS.map((excerpt) => (
          <article
            key={excerpt.chapterTitle}
            className="p-space-md rounded-lg bg-surface-container-low space-y-1"
          >
            <h3 className="font-title-md text-title-md text-on-surface">{excerpt.chapterTitle}</h3>
            <p className="font-body-sm text-body-sm">{excerpt.quote}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
