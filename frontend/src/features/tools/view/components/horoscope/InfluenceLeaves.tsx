import { MaterialIcon } from '../../../../../components/ui/MaterialIcon';
import { HoroscopeTone } from '../../../../../types/vedicTypes';
import { TONE_META, toneOf } from './horoscopeMeta';
import { Reveal } from '../../../../../components/motion/Reveal';

/**
 * Slower planetary influences written on palm-leaf slips strung on one cord,
 * after bound palm-leaf manuscripts.
 */
export function InfluenceLeaves({ items }: { items: { text: string; tone: HoroscopeTone }[] }) {
  if (!items.length) return null;
  return (
    <section aria-labelledby="influences-title" className="flex flex-col gap-space-md">
      <Reveal as="h2" variant="wipe" id="influences-title" className="font-headline-md text-headline-sm md:text-headline-md text-secondary">
        Longer-term influences
      </Reveal>
      <ol className="relative flex flex-col gap-3">
        {/* the cord threading every leaf */}
        <span aria-hidden="true" className="absolute z-10 left-[28px] -translate-x-1/2 top-2 bottom-2 w-[2px] bg-sandstone rounded" />
        {items.map((it, i) => {
          const tone = TONE_META[toneOf(it.tone)];
          return (
            <Reveal as="li" key={it.text} delay={i * 70} className="relative thali-olla rounded-[18px] pl-14 pr-space-md py-3.5 flex items-start gap-2">
              <span aria-hidden="true" className="thali-olla-hole absolute left-[22px] top-1/2 -translate-y-1/2" />
              <MaterialIcon name={tone.icon} className="text-[18px] text-on-primary-fixed-variant mt-0.5 shrink-0" />
              <p className="font-body-editorial text-body-md md:text-body-lg text-on-primary-fixed">
                <span className="visually-hidden">{tone.label}: </span>
                {it.text}
              </p>
            </Reveal>
          );
        })}
      </ol>
    </section>
  );
}
