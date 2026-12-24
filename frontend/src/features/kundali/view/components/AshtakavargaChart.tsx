import { AshtakavargaData } from '../../../../types/kundaliTypes';
import { Reveal } from '../../../../components/motion/Reveal';

interface AshtakavargaChartProps {
  ashtakavarga: AshtakavargaData;
}

const PLANET_COLUMNS = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'];

export function AshtakavargaChart({ ashtakavarga }: AshtakavargaChartProps) {
  return (
    <div className="space-y-space-lg">
      {/* Visual Sarvashtakavarga House Bindu Bar Chart */}
      <div className="bg-surface-card rounded-xl p-space-lg shadow-sm border border-border-sand/60 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <Reveal as="h3" variant="wipe" className="font-headline-sm text-headline-sm text-on-surface">
              Sarvashtakavarga Bindu Distribution
            </Reveal>
            <p className="font-body-sm text-body-sm text-text-muted">
              Signs with 30+ Bindus indicate strong natal support; total across 12 signs ={' '}
              {ashtakavarga.totalSarvashtakavargaBindus} Bindus.
            </p>
          </div>
          <span className="px-3 py-1 rounded-full bg-secondary text-on-secondary font-mono text-label-sm font-bold">
            Total: {ashtakavarga.totalSarvashtakavargaBindus}
          </span>
        </div>

        <div className="grid grid-cols-6 sm:grid-cols-12 gap-2 items-end h-44 pt-4">
          {ashtakavarga.houseOverview.map((item) => {
            const heightPct = Math.min(100, Math.round((item.sarvashtakavarga / 45) * 100));
            const isStrong = item.sarvashtakavarga >= 30;
            return (
              <div key={item.houseNumber} className="flex flex-col items-center gap-1 h-full justify-end">
                <span className="font-mono text-label-sm font-bold text-on-surface">
                  {item.sarvashtakavarga}
                </span>
                <div className="w-full bg-surface-container-low rounded-t-md h-28 flex items-end overflow-hidden">
                  <div
                    style={{ height: `${heightPct}%` }}
                    className={`w-full rounded-t-md transition-all ${
                      isStrong ? 'bg-primary' : 'bg-secondary/75'
                    }`}
                    title={`House ${item.houseNumber} (${item.signName}): ${item.sarvashtakavarga} Bindus`}
                  />
                </div>
                <span className="font-mono text-[11px] font-semibold text-secondary">
                  H{item.houseNumber}
                </span>
                <span className="text-[10px] text-text-muted">{item.signAbbr}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bhinnashtakavarga & Sarvashtakavarga Table */}
      <div className="bg-surface-card rounded-xl p-space-lg shadow-sm border border-border-sand/60 overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[700px]">
          <caption className="text-left font-title-lg text-title-lg text-on-surface pb-3">
            Bhinnashtakavarga (Individual Grahas) &amp; Sarvashtakavarga Table
          </caption>
          <thead>
            <tr className="border-b border-border-sand bg-surface-container-low font-label-sm text-label-sm uppercase text-secondary">
              <th scope="col" className="py-2 px-2.5">Sign</th>
              <th scope="col" className="py-2 px-2.5">House</th>
              {PLANET_COLUMNS.map((pl) => (
                <th key={pl} scope="col" className="py-2 px-2 text-center">{pl.slice(0, 2)}</th>
              ))}
              <th scope="col" className="py-2 px-2.5 text-center">SAV</th>
              <th scope="col" className="py-2 px-2.5">Strength</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-surface-container font-body-sm text-body-sm">
            {ashtakavarga.signSummary.map((row) => (
              <tr key={row.signNumber}>
                <th scope="row" className="py-2 px-2.5 font-semibold">{row.signName}</th>
                <td className="py-2 px-2.5">House {row.houseNumber}</td>
                {PLANET_COLUMNS.map((pl) => (
                  <td key={pl} className="py-2 px-2 text-center font-mono">
                    {ashtakavarga.bhinnashtakavarga[pl][row.signNumber - 1]}
                  </td>
                ))}
                <td className="py-2 px-2.5 text-center font-mono font-bold text-primary">
                  {row.sarvashtakavarga}
                </td>
                <td className="py-2 px-2.5 text-label-sm">{row.strengthLabel}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
