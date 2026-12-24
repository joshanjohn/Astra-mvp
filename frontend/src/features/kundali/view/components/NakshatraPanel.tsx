import { PlanetPosition } from '../../../../types/kundaliTypes';
import { Reveal } from '../../../../components/motion/Reveal';

interface NakshatraPanelProps {
  planets: PlanetPosition[];
}

export function NakshatraPanel({ planets }: NakshatraPanelProps) {
  const moon = planets.find((p) => p.name === 'Moon');
  const traditional = planets.filter((p) => p.isTraditional);

  return (
    <div className="space-y-space-lg">
      {moon && (
        <section className="bg-surface-card rounded-xl p-space-lg shadow-sm border border-gold-hairline/50 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="font-label-sm text-label-sm uppercase tracking-wider text-primary font-bold">
                Janma Nakshatra (Birth Star)
              </span>
              <Reveal as="h3" variant="wipe" className="font-headline-md text-headline-md text-on-surface">
                {moon.nakshatra.name} — Pada {moon.nakshatra.pada}
              </Reveal>
            </div>
            <span className="px-3 py-1 rounded-full bg-primary-fixed text-on-primary-fixed font-label-md text-label-md font-semibold">
              Nakshatra #{moon.nakshatra.number} of 27 • Lord: {moon.nakshatra.lord}
            </span>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-body-sm">
            <div className="p-3 rounded-lg bg-surface-container-low">
              <span className="block font-label-sm text-label-sm text-text-muted uppercase">Deity</span>
              <span className="font-semibold text-on-surface">{moon.nakshatra.deity}</span>
            </div>
            <div className="p-3 rounded-lg bg-surface-container-low">
              <span className="block font-label-sm text-label-sm text-text-muted uppercase">Symbol &amp; Gana</span>
              <span className="font-semibold text-on-surface">
                {moon.nakshatra.symbol} ({moon.nakshatra.gana})
              </span>
            </div>
            <div className="p-3 rounded-lg bg-surface-container-low">
              <span className="block font-label-sm text-label-sm text-text-muted uppercase">Longitude Arc</span>
              <span className="font-mono font-semibold text-on-surface">
                {moon.nakshatra.startLongitude.toFixed(2)}° – {moon.nakshatra.endLongitude.toFixed(2)}°
              </span>
            </div>
            <div className="p-3 rounded-lg bg-surface-container-low">
              <span className="block font-label-sm text-label-sm text-text-muted uppercase">Navamsa Rashi</span>
              <span className="font-semibold text-on-surface">{moon.nakshatra.navamsaRashi}</span>
            </div>
          </div>

          <p className="font-body-md text-body-md text-text-muted">
            <strong>Traditional Characteristics:</strong> {moon.nakshatra.nature}. Moon exact
            sidereal longitude: <span className="font-mono">{moon.nakshatra.exactLongitude}°</span>.
          </p>
        </section>
      )}

      <div className="bg-surface-card rounded-xl p-space-lg shadow-sm border border-border-sand/60 overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[680px]">
          <caption className="text-left font-title-lg text-title-lg text-on-surface pb-3">
            27-Nakshatra Graha Distribution
          </caption>
          <thead>
            <tr className="border-b border-border-sand bg-surface-container-low font-label-sm text-label-sm uppercase text-secondary">
              <th scope="col" className="py-2 px-3">Graha</th>
              <th scope="col" className="py-2 px-3">Nakshatra (#)</th>
              <th scope="col" className="py-2 px-3">Pada</th>
              <th scope="col" className="py-2 px-3">Ruler</th>
              <th scope="col" className="py-2 px-3">Arc Span</th>
              <th scope="col" className="py-2 px-3">Deity &amp; Gana</th>
              <th scope="col" className="py-2 px-3">Pada Rashi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-surface-container font-body-sm text-body-sm">
            {traditional.map((p) => (
              <tr key={p.name}>
                <th scope="row" className="py-2 px-3 font-semibold">{p.name}</th>
                <td className="py-2 px-3">{p.nakshatra.name} (#{p.nakshatra.number})</td>
                <td className="py-2 px-3">Pada {p.nakshatra.pada}</td>
                <td className="py-2 px-3">{p.nakshatra.lord}</td>
                <td className="py-2 px-3 font-mono">
                  {p.nakshatra.startLongitude.toFixed(1)}° – {p.nakshatra.endLongitude.toFixed(1)}°
                </td>
                <td className="py-2 px-3">{p.nakshatra.deity} ({p.nakshatra.gana})</td>
                <td className="py-2 px-3">{p.nakshatra.navamsaRashi}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
