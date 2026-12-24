import { OrnamentBand } from '../../../../../components/sacred/OrnamentBand';
import { Reveal } from '../../../../../components/motion/Reveal';
import { TextReveal } from '../../../../../components/motion/TextReveal';
const STEPS = [
  {
    title: 'Share your birth details',
    text: 'Date, time and place of birth. The place can be any city or village.',
  },
  {
    title: 'We calculate your chart',
    text: 'Planets, divisional charts, dashas, yogas and doshas for your exact birth moment.',
  },
  {
    title: 'An astrologer reviews it',
    text: 'An astrologer reads the chart and checks the report before it is sent.',
  },
  {
    title: 'You receive the PDF',
    text: 'Your report arrives by email, and you can follow its progress in the meantime.',
  },
];

export function ProcessSection() {
  return (
    <section
      aria-labelledby="process-title"
      className="max-w-[1200px] mx-auto w-full px-gutter-mobile md:px-margin pb-space-2xl"
    >
      <OrnamentBand variant="beads" className="mb-space-2xl opacity-60" />
      <TextReveal as="h2" id="process-title" className="font-headline-lg text-headline-lg-mobile md:text-headline-lg text-secondary">
        How a report reaches you
      </TextReveal>
      <ol className="mt-space-xl grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-space-lg md:gap-gutter">
        {STEPS.map((s, i) => (
          <Reveal as="li" key={s.title} delay={i * 90} className="flex gap-space-md lg:flex-col lg:gap-space-sm">
            <span
              aria-hidden="true"
              className="shrink-0 w-10 h-10 rounded-[9999px] border border-gold-hairline flex items-center justify-center font-headline-sm text-headline-sm text-primary"
            >
              {i + 1}
            </span>
            <div>
              <h3 className="font-title-lg text-title-lg text-on-surface">{s.title}</h3>
              <p className="mt-1 font-body-md text-body-md text-on-surface-variant">{s.text}</p>
            </div>
          </Reveal>
        ))}
      </ol>
    </section>
  );
}
