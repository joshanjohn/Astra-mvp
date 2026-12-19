import { Link } from 'react-router-dom';

import { MaterialIcon } from '../../../../components/ui/MaterialIcon';
import { ORDER_MILESTONES } from '../../../../data/orderData';

export function FulfillmentTimeline() {
  return (
    <section
      aria-labelledby="milestones-heading"
      className="rounded-xl bg-surface-container-lowest p-space-lg md:p-space-xl shadow-md border border-border-sand/40"
    >
      <div className="flex items-center justify-between gap-2 mb-space-lg">
        <div>
          <h2 id="milestones-heading" className="font-headline-md text-headline-md text-on-surface">
            Fulfillment Milestones
          </h2>
          <p className="font-body-sm text-body-sm text-text-muted">
            Rigorous 4-stage pipeline governed by Parashari astrological code.
          </p>
        </div>
        <span className="font-label-sm text-label-sm px-2.5 py-1 rounded bg-secondary-fixed text-on-secondary-fixed font-bold uppercase tracking-wider shrink-0">
          Step 3 of 4
        </span>
      </div>

      <ol className="relative pl-6 space-y-space-xl">
        <div
          aria-hidden="true"
          className="absolute left-2.5 top-3 bottom-3 w-0.5 bg-surface-container"
        />

        {ORDER_MILESTONES.map((milestone) => {
          const isDone = milestone.status === 'done';
          const isActive = milestone.status === 'active';
          const isPending = milestone.status === 'pending';

          return (
            <li
              key={milestone.id}
              className={`relative flex items-start gap-space-md ${isPending ? 'opacity-70' : ''}`}
            >
              {isDone && (
                <div className="relative z-10 w-6 h-6 -ml-6 rounded-full bg-status-success text-on-primary flex items-center justify-center ring-4 ring-surface-container-lowest shrink-0">
                  <MaterialIcon name="check" className="text-[16px] font-bold" />
                </div>
              )}

              {isActive && (
                <div className="relative z-10 w-6 h-6 -ml-6 rounded-full bg-primary text-on-primary flex items-center justify-center ring-4 ring-primary-fixed shrink-0">
                  <span className="w-2.5 h-2.5 rounded-full bg-surface-bright animate-ping" />
                </div>
              )}

              {isPending && (
                <div className="relative z-10 w-6 h-6 -ml-6 rounded-full bg-surface-container text-text-muted flex items-center justify-center ring-4 ring-surface-container-lowest shrink-0">
                  <MaterialIcon name="hourglass_empty" className="text-[16px]" />
                </div>
              )}

              <div
                className={
                  isActive
                    ? 'flex-1 bg-primary-fixed/20 p-space-md rounded-lg border-l-4 border-primary'
                    : isDone
                    ? 'flex-1 bg-surface-container-low/60 p-space-md rounded-lg hover:bg-surface-container-low transition-colors'
                    : 'flex-1 bg-surface-container-low p-space-md rounded-lg'
                }
              >
                <div className="flex flex-wrap items-center justify-between gap-1 mb-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3
                      className={`font-title-md text-title-md text-on-surface ${
                        isActive ? 'font-bold' : 'font-semibold'
                      }`}
                    >
                      {milestone.title}
                    </h3>
                    {isActive && (
                      <span className="px-2 py-0.5 rounded bg-primary text-on-primary font-label-sm text-label-sm font-bold uppercase tracking-wide">
                        ACTIVE
                      </span>
                    )}
                  </div>
                  <span
                    className={`font-label-sm text-label-sm ${
                      isActive ? 'text-primary font-bold' : 'text-text-muted font-mono'
                    }`}
                  >
                    {milestone.timestampLabel}
                  </span>
                </div>

                <p className="font-body-sm text-body-sm text-text-muted leading-relaxed">
                  {milestone.description}
                </p>

                {milestone.metaLeft && milestone.metaRight && (
                  <div className="mt-2 flex flex-wrap items-center gap-3">
                    <span className="font-label-sm text-label-sm text-status-success inline-flex items-center gap-1 font-semibold">
                      <MaterialIcon name="lock" className="text-[14px]" />
                      {milestone.metaLeft}
                    </span>
                    <span className="font-label-sm text-label-sm text-text-muted font-mono">
                      {milestone.metaRight}
                    </span>
                  </div>
                )}

                {milestone.badges && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {milestone.badges.map((badge) => (
                      <span
                        key={badge}
                        className="px-2 py-0.5 rounded bg-surface-container text-text-muted font-label-sm text-label-sm"
                      >
                        {badge}
                      </span>
                    ))}
                  </div>
                )}

                {isActive && (
                  <div className="mt-3 flex items-center gap-3 p-2 rounded bg-surface-container-lowest">
                    <div className="w-8 h-8 rounded-full overflow-hidden shrink-0">
                      <img
                        src="/images/astrologer-rk-shastri.jpg"
                        alt="Pt. Radhakrishna Shastri, Master of Jyotish Siddhanta"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="text-left">
                      <span className="block font-label-lg text-label-lg font-bold text-on-surface leading-none">
                        Pt. Radhakrishna Shastri
                      </span>
                      <span className="font-label-sm text-label-sm text-text-muted">
                        Master of Jyotish Siddhanta • Banaras Hindu University
                      </span>
                    </div>
                  </div>
                )}

                {isPending && (
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-text-muted font-label-sm text-label-sm">
                    <span className="inline-flex items-center gap-1.5">
                      <MaterialIcon name="lock_clock" className="text-[14px]" />
                      Awaiting astrologer final verification
                    </span>
                    <Link
                      to="/report"
                      className="text-primary font-semibold hover:underline inline-flex items-center gap-1"
                    >
                      <span>Preview Completed Vault Report</span>
                      <MaterialIcon name="arrow_forward" className="text-[14px]" />
                    </Link>
                  </div>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
