import { MaterialIcon } from '../../../../components/ui/MaterialIcon';
import { Reveal } from '../../../../components/motion/Reveal';

export function LeadershipTakeawayCard() {
  return (
    <section
      aria-labelledby="takeaway-heading"
      className="bg-surface-card rounded-xl p-space-lg shadow-sm relative overflow-hidden border border-border-sand/40"
    >
      <div className="flex items-start gap-space-md">
        <div className="w-12 h-12 rounded-xl bg-primary-fixed flex items-center justify-center text-primary shrink-0">
          <MaterialIcon name="stars" className="text-[28px]" />
        </div>

        <div className="space-y-space-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2 py-0.5 rounded bg-primary text-on-primary font-label-sm text-label-sm uppercase tracking-wider">
              High Probability Window
            </span>
            <span className="font-body-sm text-body-sm text-text-muted">
              Parashari Rule: 10th &amp; 9th Lord Yoga
            </span>
          </div>

          <Reveal as="h2" variant="wipe" id="takeaway-heading" className="font-headline-md text-headline-md text-on-surface">
            Pivotal Leadership Transition in Q2 2027
          </Reveal>

          <p className="font-body-md text-body-md text-text-muted leading-relaxed">
            During May–August 2027, the transit of Jupiter over Gemini brings direct Trine
            illumination to your 10th lord Mars in Leo. This triggers a formidable{' '}
            <span className="text-on-surface font-semibold">Simha Digbala</span> surge. Expect an
            executive pivot, significant autonomous equity allocation, or favorable capital closure
            for your private venture. Refrain from signing irreversible partnership debt agreements
            before the Shani transit clears your 4th house in February 2027.
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-4 text-label-sm text-label-sm font-semibold text-primary">
            <span className="flex items-center gap-1">
              <MaterialIcon name="check_circle" className="text-[16px]" />
              Refer to Page 7 for Complete Gochara Dates
            </span>
            <span className="flex items-center gap-1">
              <MaterialIcon name="menu_book" className="text-[16px]" />
              Page 11 for Stotra &amp; Dhyana Times
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
