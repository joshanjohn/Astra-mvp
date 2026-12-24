import { Link } from 'react-router-dom';

import { Plate } from '../../../../components/sacred/Plate';
import { MaterialIcon } from '../../../../components/ui/MaterialIcon';
import { CONSULTATION, rupees } from '../../../../data/offers';
import { Reveal } from '../../../../components/motion/Reveal';

export function ConsultationBand() {
  const c = CONSULTATION;
  return (
    <div className="grid grid-cols-1 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-space-lg md:gap-space-xl items-center ">
      <Plate name={c.art} alt={c.imageAlt} className="w-full aspect-[4/3]" />
      <div>
        <Reveal as="h3" variant="wipe" className="font-headline-md text-[28px] leading-9 md:text-[34px] md:leading-[42px] text-on-surface">Talk to an astrologer</Reveal>
        <p className="mt-space-sm font-body-lg text-[18px] leading-7 md:text-body-lg text-on-surface-variant max-w-[52ch]">{c.promise}</p>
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
