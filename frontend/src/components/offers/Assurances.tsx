import { ASSURANCES } from '../../data/offers';
import { MaterialIcon } from '../ui/MaterialIcon';
import { Reveal } from '../../components/motion/Reveal';

export function Assurances({ compact = false }: { compact?: boolean }) {
  return (
    <ul className={`grid gap-space-md ${compact ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 lg:gap-gutter'}`}>
      {ASSURANCES.map((a, i) => (
        <Reveal as="li" key={a.title} delay={i * 80} className="flex gap-3">
          <span className="w-10 h-10 shrink-0 rounded-[50%] bg-primary-fixed/50 flex items-center justify-center">
            <MaterialIcon name={a.icon} className="text-[20px] text-primary" />
          </span>
          <div>
            <p className="font-label-lg text-label-lg text-on-surface">{a.title}</p>
            <p className="font-body-sm text-body-sm text-text-muted">{a.text}</p>
          </div>
        </Reveal>
      ))}
    </ul>
  );
}
