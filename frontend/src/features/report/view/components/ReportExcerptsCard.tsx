import { REPORT_EXCERPTS } from '../../../../data/reportData';
import { Reveal } from '../../../../components/motion/Reveal';

export function ReportExcerptsCard() {
  return (
    <section
      aria-labelledby="excerpts-heading"
      className="folio thali-olla p-space-lg md:p-space-xl space-y-space-md"
    >
      <div className="flex items-center justify-between gap-2">
        <Reveal as="h2" variant="wipe" id="excerpts-heading" className="font-title-lg text-title-lg text-on-surface">
          Direct Report Excerpts (Pages 3-5 Preview)
        </Reveal>
        <span className="font-label-sm text-label-sm text-text-muted">3 of 12 pages rendered</span>
      </div>

      <div className="space-y-space-sm font-body-md text-body-md text-text-muted leading-relaxed">
        {REPORT_EXCERPTS.map((excerpt) => (
          <article
            key={excerpt.chapterTitle}
            className="pt-space-md border-t border-primary/40 space-y-1"
          >
            <Reveal as="h3" variant="wipe" className="font-title-md text-title-md text-on-surface">{excerpt.chapterTitle}</Reveal>
            <p className="font-body-editorial text-[18px] leading-7 text-on-surface-variant">{excerpt.quote}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
