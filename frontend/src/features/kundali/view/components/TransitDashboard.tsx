import { useState } from 'react';

import { MaterialIcon } from '../../../../components/ui/MaterialIcon';
import { getTransitsApi } from '../../../../services/kundaliApiService';
import { TransitData } from '../../../../types/kundaliTypes';
import { Reveal } from '../../../../components/motion/Reveal';

interface TransitDashboardProps {
  kundaliId: string;
  initialTransits: TransitData;
}

export function TransitDashboard({ kundaliId, initialTransits }: TransitDashboardProps) {
  const [transits, setTransits] = useState<TransitData>(initialTransits);
  const [selectedDate, setSelectedDate] = useState<string>(initialTransits.transitDate);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleRecalculateTransit = async (dateStr: string) => {
    setSelectedDate(dateStr);
    if (!dateStr) return;
    setIsLoading(true);
    setError(null);
    try {
      const updated = await getTransitsApi(kundaliId, dateStr);
      setTransits(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to recalculate transits');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-space-lg">
      {/* Date Picker & Sade Sati Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <div className="lg:col-span-5 bg-surface-card rounded-xl p-space-lg shadow-sm border border-border-sand/60 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <Reveal as="h3" variant="wipe" className="font-title-lg text-title-lg text-on-surface">
              Gochar (Transit) Date Selector
            </Reveal>
            {transits.ayanamsaDeg ? (
              <span className="font-mono text-label-sm text-text-muted">
                Ayanamsa: {transits.ayanamsaDeg.toFixed(4)}°
              </span>
            ) : null}
          </div>

          <div className="flex items-end gap-2">
            <div className="flex-1 flex flex-col gap-1">
              <label htmlFor="transit-date-input" className="font-label-sm text-label-sm text-secondary">
                Select Transit Date
              </label>
              <input
                id="transit-date-input"
                type="date"
                value={selectedDate}
                onChange={(e) => handleRecalculateTransit(e.target.value)}
                className="h-11 px-3 rounded-lg bg-surface-container-low border border-border-sand font-body-sm"
              />
            </div>

            <button
              type="button"
              onClick={() => handleRecalculateTransit(new Date().toISOString().slice(0, 10))}
              className="h-11 px-4 rounded-lg bg-secondary text-on-secondary font-label-md text-label-md font-semibold"
            >
              Today
            </button>
          </div>

          {isLoading && (
            <p className="text-label-sm text-primary flex items-center gap-1.5">
              <MaterialIcon name="sync" className="animate-spin text-[16px]" />
              <span>Recalculating sidereal Gochar positions...</span>
            </p>
          )}
          {error && <p className="text-label-sm text-error">{error}</p>}
        </div>

        <div className="lg:col-span-7 bg-surface-card rounded-xl p-space-lg shadow-sm border border-gold-hairline/60 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <Reveal as="h3" variant="wipe" className="font-title-lg text-title-lg text-on-surface">
              Sade Sati &amp; Slow-Moving Transit Synthesis
            </Reveal>
            <span
              className={`px-3 py-0.5 rounded-full text-label-sm font-semibold ${
                transits.sadeSati.active
                  ? 'bg-status-warning/15 text-status-warning'
                  : 'bg-status-success/15 text-status-success'
              }`}
            >
              {transits.sadeSati.phase}
            </span>
          </div>
          <p className="font-body-sm text-body-sm text-on-surface-variant">
            {transits.sadeSati.description}
          </p>
          <ul className="space-y-1 text-body-sm text-text-muted pt-1">
            <li>• {transits.keyHighlights.saturn}</li>
            <li>• {transits.keyHighlights.jupiter}</li>
            <li>• {transits.keyHighlights.rahuKetu}</li>
          </ul>
        </div>
      </div>

      {/* Transit Table */}
      <div className="bg-surface-card rounded-xl p-space-lg shadow-sm border border-border-sand/60 overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[700px]">
          <caption className="text-left font-title-lg text-title-lg text-on-surface pb-3">
            Planetary Transits for {transits.transitDate}
          </caption>
          <thead>
            <tr className="border-b border-border-sand bg-surface-container-low font-label-sm text-label-sm uppercase text-secondary">
              <th scope="col" className="py-2 px-3">Planet</th>
              <th scope="col" className="py-2 px-3">Transit Sign</th>
              <th scope="col" className="py-2 px-3">Degree</th>
              <th scope="col" className="py-2 px-3">From Lagna</th>
              <th scope="col" className="py-2 px-3">From Moon</th>
              <th scope="col" className="py-2 px-3">Nakshatra</th>
              <th scope="col" className="py-2 px-3">Natal Relationship</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-surface-container font-body-sm text-body-sm">
            {transits.planets.map((tp) => (
              <tr key={tp.name} className={!tp.isTraditional ? 'text-text-muted' : ''}>
                <th scope="row" className="py-2 px-3 font-semibold">
                  {tp.name} {tp.isRetrograde ? '(R)' : ''}
                </th>
                <td className="py-2 px-3">{tp.signName}</td>
                <td className="py-2 px-3 font-mono">{tp.degreeFormatted}</td>
                <td className="py-2 px-3 font-semibold">House {tp.houseFromLagna}</td>
                <td className="py-2 px-3">House {tp.houseFromMoon}</td>
                <td className="py-2 px-3">
                  {tp.nakshatraName} (P{tp.nakshatraPada})
                </td>
                <td className="py-2 px-3 text-secondary font-medium">{tp.relationToNatal}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
