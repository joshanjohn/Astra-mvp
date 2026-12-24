import { Link } from 'react-router-dom';

import { Plan, PLANS, rupees } from '../../data/offers';
import { MaterialIcon } from '../ui/MaterialIcon';
import { Reveal } from '../../components/motion/Reveal';

function PlanCard({ plan }: { plan: Plan }) {
  const featured = plan.id === 'complete';
  const saving = plan.worth ? plan.worth - plan.price : 0;
  return (
    <article
      aria-labelledby={`plan-${plan.id}`}
      className={`relative flex flex-col rounded-xl p-space-lg md:p-space-xl ${
        featured
          ? 'bg-night text-night-ivory ring-1 ring-gold-hairline shadow-[0_18px_50px_-20px_rgba(20,13,8,0.6)] lg:-my-4'
          : plan.id === 'personal'
            ? 'bg-surface-card border border-border-sand'
            : 'border border-border-sand'
      }`}
    >
      {plan.badge && (
        <span className="absolute -top-3 left-space-lg inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-gold-hairline text-night font-label-md text-label-md">
          <MaterialIcon name="workspace_premium" className="text-[16px]" />
          {plan.badge}
        </span>
      )}
      <Reveal as="h3" variant="wipe" id={`plan-${plan.id}`} className={`font-headline-md text-headline-sm ${featured ? 'text-night-ivory' : 'text-secondary'}`}>
        {plan.name}
      </Reveal>
      <p className={`mt-1 font-body-md text-body-md ${featured ? 'text-night-ivory/80' : 'text-on-surface-variant'}`}>{plan.pitch}</p>

      <div className="mt-space-md">
        <p className="flex items-baseline gap-1.5">
          <span className={`font-display-lg text-[48px] leading-none ${featured ? 'text-night-ivory' : 'text-on-surface'}`}>
            {plan.price ? rupees(plan.price) : '₹0'}
          </span>
          {plan.price > 0 && <span className={featured ? 'text-night-ivory/70' : 'text-text-muted'}>/ year</span>}
        </p>
        <p className={`mt-1.5 font-body-sm text-body-sm ${featured ? 'text-night-ivory/75' : 'text-text-muted'}`}>
          {plan.worth ? (
            <>
              <s className="opacity-80">{rupees(plan.worth)}</s> if bought separately ·{' '}
              <span className="text-gold-hairline font-semibold">save {rupees(saving)}</span>
            </>
          ) : (
            plan.priceNote
          )}
        </p>
      </div>

      <ul className="mt-space-lg flex-1 space-y-3">
        {plan.includes.map((item) => (
          <li key={item} className="flex gap-2.5 font-body-md text-body-md">
            <MaterialIcon name="check" className={`text-[20px] shrink-0 ${featured ? 'text-gold-hairline' : 'text-primary'}`} />
            <span className={featured ? 'text-night-ivory/90' : 'text-on-surface'}>{item}</span>
          </li>
        ))}
      </ul>

      <Link
        to={plan.id === 'free' ? '/horoscope' : `/order?plan=${plan.id}`}
        className={`mt-space-lg inline-flex items-center justify-center gap-2 min-h-[48px] px-6 rounded-lg font-label-lg text-label-lg font-semibold transition-colors ${
          featured
            ? 'bg-gold-hairline text-night hover:bg-night-ivory'
            : plan.id === 'personal'
              ? 'bg-primary text-on-primary hover:bg-primary-container'
              : 'border border-primary text-primary hover:bg-primary hover:text-on-primary'
        }`}
      >
        {plan.cta}
      </Link>
    </article>
  );
}

export function PlanCards() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-space-lg lg:gap-gutter lg:items-stretch pt-3">
      {PLANS.map((p) => (
        <PlanCard key={p.id} plan={p} />
      ))}
    </div>
  );
}
