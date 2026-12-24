import { ShadbalaData } from '../../../../types/kundaliTypes';
import { Reveal } from '../../../../components/motion/Reveal';

interface ShadbalaPanelProps {
  shadbala: ShadbalaData;
}

export function ShadbalaPanel({ shadbala }: ShadbalaPanelProps) {
  return (
    <div className="bg-surface-card rounded-xl p-space-lg shadow-sm border border-border-sand/60 space-y-3 overflow-x-auto">
      <div>
        <Reveal as="h3" variant="wipe" className="font-headline-sm text-headline-sm text-on-surface">
          Shadbala (Six-Fold Planetary Strength) 
        </Reveal>
        <p className="font-body-sm text-body-sm text-text-muted">{shadbala.methodology}</p>
      </div>

      <table className="w-full text-left border-collapse min-w-[760px]">
        <thead>
          <tr className="border-b border-border-sand bg-surface-container-low font-label-sm text-label-sm uppercase text-secondary">
            <th scope="col" className="py-2 px-2.5">Planet</th>
            <th scope="col" className="py-2 px-2.5">Sthana</th>
            <th scope="col" className="py-2 px-2.5">Dig</th>
            <th scope="col" className="py-2 px-2.5">Kala</th>
            <th scope="col" className="py-2 px-2.5">Cheshta</th>
            <th scope="col" className="py-2 px-2.5">Naisargika</th>
            <th scope="col" className="py-2 px-2.5">Drik</th>
            <th scope="col" className="py-2 px-2.5">Total Virupas</th>
            <th scope="col" className="py-2 px-2.5">Rupas (Req)</th>
            <th scope="col" className="py-2 px-2.5">Strength Ratio</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-surface-container font-body-sm text-body-sm">
          {shadbala.planets.map((p) => (
            <tr key={p.planet}>
              <th scope="row" className="py-2 px-2.5 font-semibold">{p.planet}</th>
              <td className="py-2 px-2.5 font-mono">{p.sthanaBala.toFixed(1)}</td>
              <td className="py-2 px-2.5 font-mono">{p.digBala.toFixed(1)}</td>
              <td className="py-2 px-2.5 font-mono">{p.kalaBala.toFixed(1)}</td>
              <td className="py-2 px-2.5 font-mono">{p.cheshtaBala.toFixed(1)}</td>
              <td className="py-2 px-2.5 font-mono">{p.naisargikaBala.toFixed(1)}</td>
              <td className="py-2 px-2.5 font-mono">{p.drikBala.toFixed(1)}</td>
              <td className="py-2 px-2.5 font-mono font-bold">{p.totalVirupas.toFixed(1)}</td>
              <td className="py-2 px-2.5">
                <span
                  className={`px-2 py-0.5 rounded font-mono text-label-sm font-semibold ${
                    p.meetsThreshold
                      ? 'bg-status-success/15 text-status-success'
                      : 'bg-status-warning/15 text-status-warning'
                  }`}
                >
                  {p.totalRupas.toFixed(2)} ({p.requiredRupas})
                </span>
              </td>
              <td className="py-2 px-2.5 font-mono">
                {p.ratio.toFixed(2)}×
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
