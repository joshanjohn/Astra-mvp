import { PlanetPosition } from '../../../../types/kundaliTypes';

interface PlanetaryTableProps {
  planets: PlanetPosition[];
}

export function PlanetaryTable({ planets }: PlanetaryTableProps) {
  return (
    <div
      tabIndex={0}
      role="region"
      aria-labelledby="planetary-table-caption"
      className="bg-surface-card rounded-xl p-space-lg shadow-sm border border-border-sand/60 overflow-x-auto"
    >
      <table className="w-full text-left border-collapse min-w-[760px]">
        <caption
          id="planetary-table-caption"
          className="text-left font-headline-sm text-headline-sm text-on-surface pb-3"
        >
          Sidereal Planetary Longitudes, Nakshatras &amp; Vedic Dignities
        </caption>
        <thead>
          <tr className="border-b border-border-sand bg-surface-container-low font-label-sm text-label-sm uppercase text-secondary">
            <th scope="col" className="py-2.5 px-3">Body</th>
            <th scope="col" className="py-2.5 px-3">Sidereal°</th>
            <th scope="col" className="py-2.5 px-3">Rashi (Sign)</th>
            <th scope="col" className="py-2.5 px-3">Degree</th>
            <th scope="col" className="py-2.5 px-3">House</th>
            <th scope="col" className="py-2.5 px-3">Nakshatra &amp; Pada</th>
            <th scope="col" className="py-2.5 px-3">Speed (°/d)</th>
            <th scope="col" className="py-2.5 px-3">Status &amp; Dignity</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-surface-container font-body-sm text-body-sm">
          {planets.map((p) => (
            <tr
              key={p.name}
              className={!p.isTraditional ? 'bg-surface-container-low/40 text-text-muted' : 'hover:bg-surface-container-low/60'}
            >
              <th scope="row" className="py-2.5 px-3 font-semibold text-on-surface whitespace-nowrap">
                {p.name}{' '}
                <span className="font-mono text-label-sm text-text-muted">({p.abbr})</span>
              </th>
              <td className="py-2.5 px-3 font-mono">{p.siderealLongitude.toFixed(4)}°</td>
              <td className="py-2.5 px-3 whitespace-nowrap">
                {p.signName} <span className="text-text-muted">({p.sanskritSign})</span>
              </td>
              <td className="py-2.5 px-3 font-mono whitespace-nowrap">{p.degreeFormatted}</td>
              <td className="py-2.5 px-3 font-semibold">House {p.house}</td>
              <td className="py-2.5 px-3 whitespace-nowrap">
                {p.nakshatra.name} (Pada {p.nakshatra.pada})
              </td>
              <td className="py-2.5 px-3 font-mono">
                {p.speed.toFixed(4)} {p.isRetrograde ? '(R)' : '(D)'}
              </td>
              <td className="py-2.5 px-3">
                <span className="inline-flex flex-wrap items-center gap-1.5">
                  <span className="px-2 py-0.5 rounded bg-surface-container text-label-sm font-medium">
                    {p.dignity}
                  </span>
                  {p.isCombust && (
                    <span className="px-2 py-0.5 rounded bg-status-warning/15 text-status-warning text-label-sm font-semibold">
                      Combust
                    </span>
                  )}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
