export function SacredVisualsGrid() {
  return (
    <section
      aria-label="Vedic archival craft"
      className="px-gutter-mobile md:px-margin mb-space-lg max-w-[1280px] w-full mx-auto"
    >
      <div className="grid grid-cols-2 gap-3 md:gap-gutter">
        <figure className="relative rounded-xl overflow-hidden shadow-sm bg-surface-card h-32 md:h-48">
          <img
            src="/images/vedic-palm-leaves.jpg"
            alt="Dried golden-tan talapatra palm leaves and sacred tulsi leaves on aged handmade paper"
            className="w-full h-full object-cover"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-inverse-surface/80 via-transparent to-transparent" />
          <figcaption className="absolute bottom-2 md:bottom-3 left-2.5 md:left-4 font-label-sm md:font-label-md text-label-sm md:text-label-md text-on-primary">
            Talapatra Leaves
          </figcaption>
        </figure>

        <figure className="relative rounded-xl overflow-hidden shadow-sm bg-surface-card h-32 md:h-48">
          <img
            src="/images/vedic-sacred-symbols.jpg"
            alt="Hindu Vedic sacred symbols including Sri Yantra, Surya mandala, Om, and lotus etched in vermilion and gold"
            className="w-full h-full object-cover"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-inverse-surface/80 via-transparent to-transparent" />
          <figcaption className="absolute bottom-2 md:bottom-3 left-2.5 md:left-4 font-label-sm md:font-label-md text-label-sm md:text-label-md text-on-primary">
            Vedic Seals
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
