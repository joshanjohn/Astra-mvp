import { ThaliOllaCard } from '../../../../components/ui/ThaliOllaCard';

export function ShlokaStrip() {
  return (
    <section
      aria-label="Vedic invocation"
      className="px-gutter-mobile md:px-margin mb-space-lg max-w-[1280px] w-full mx-auto"
    >
      <ThaliOllaCard
        holePlacement="sides"
        className="px-space-lg py-space-md flex flex-col items-center justify-center text-center gap-1"
      >
        <p lang="sa" className="font-scripture text-body-sm md:text-body-md text-[#8B261D] px-4">
          ॥ ॐ असतो मा सद्गमय । तमसो मा ज्योतिर्गमय ॥
        </p>
        <p className="font-body-editorial text-label-sm md:text-body-sm italic text-[#5C4028]">
          — Brihadaranyaka Upanishad
        </p>
      </ThaliOllaCard>
    </section>
  );
}
