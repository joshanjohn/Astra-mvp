import { Link } from 'react-router-dom';

import { OfferImage } from '../../../../components/offers/OfferImage';
import { MaterialIcon } from '../../../../components/ui/MaterialIcon';
import { CONSULTATION, rupees } from '../../../../data/offers';
import { Reveal } from '../../../../components/motion/Reveal';

export function ConsultationBand() {
  const c = CONSULTATION;
  return (
    <div className="grid grid-cols-1 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-space-lg md:gap-space-xl items-center bg-surface-card border border-border-sand rounded-xl p-space-md md:p-space-lg">
      <OfferImage src={c.image} alt={c.imageAlt} fallbackIcon="support_agent" className="w-full aspect-[4/3] rounded-lg" />
      <div>
        <p className="font-label-md text-label-md text-text-muted">One-time · 60 minutes</p>
        <Reveal as="h3" variant="wipe" className="mt-1 font-headline-md text-headline-sm md:text-headline-md text-on-surface">Talk to an astrologer</Reveal>
        <p className="mt-space-sm font-body-lg text-body-md md:text-body-lg text-on-surface-variant max-w-[52ch]">{c.promise}</p>
        <ul className="mt-space-md space-y-2">
          {c.includes.map((i) => (
            <li key={i} className="flex gap-2.5 font-body-md text-body-md text-on-surface">
              <MaterialIcon name="check" className="text-[20px] text-primary shrink-0" />
              {i}
            </li>
          ))}
        </ul>
        <div className="mt-space-lg flex flex-wrap items-center gap-space-md">
          <span className="font-headline-md text-headline-md text-on-surface">{rupees(c.price)}</span>
          <Link
            to="/order?product=consultation"
            className="inline-flex items-center min-h-[48px] px-6 rounded-lg bg-primary text-on-primary hover:bg-primary-container font-label-lg text-label-lg font-semibold transition-colors"
          >
            Book a consultation
          </Link>
          <span className="font-body-sm text-body-sm text-text-muted">Included in the Complete plan</span>
        </div>
      </div>
    </div>
  );
}
