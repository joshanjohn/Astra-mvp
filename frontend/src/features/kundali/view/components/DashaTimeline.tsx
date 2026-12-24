import { useState } from 'react';

import { VimshottariDashaData } from '../../../../types/kundaliTypes';
import { Reveal } from '../../../../components/motion/Reveal';

interface DashaTimelineProps {
  dasha: VimshottariDashaData;
}

export function DashaTimeline({ dasha }: DashaTimelineProps) {
  const defaultMahaIdx = Math.max(
    0,
    dasha.mahadashas.findIndex((m) => m.isCurrent),
  );
  const [selectedMahaIdx, setSelectedMahaIdx] = useState<number>(defaultMahaIdx);
  const activeMaha = dasha.mahadashas[selectedMahaIdx] ?? dasha.mahadashas[0];

  const defaultAntarIdx = Math.max(
    0,
    activeMaha.antardashas.findIndex((a) => a.isCurrent),
  );
  const [selectedAntarIdx, setSelectedAntarIdx] = useState<number>(defaultAntarIdx);
  const activeAntar = activeMaha.antardashas[selectedAntarIdx] ?? activeMaha.antardashas[0];

  return (
    <div className="space-y-space-lg">
      {/* Birth Balance & Active Running Dasha Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
        <div className="bg-surface-card rounded-xl p-4 shadow-sm border border-border-sand/60">
          <span className="font-label-sm text-label-sm uppercase text-text-muted">Birth Mahadasha Balance</span>
          <p className="font-title-lg text-title-lg text-primary font-bold mt-1">
            {dasha.birthMahadashaLord}: {dasha.birthBalanceFormatted}
          </p>
          <p className="font-label-sm text-label-sm text-text-muted mt-0.5">
            {dasha.birthNakshatra} (Pada {dasha.birthNakshatraPada})
          </p>
        </div>

        <div className="bg-surface-card rounded-xl p-4 shadow-sm border border-border-sand/60">
          <span className="font-label-sm text-label-sm uppercase text-text-muted">Running Mahadasha</span>
          <p className="font-title-lg text-title-lg text-on-surface font-bold mt-1">
            {dasha.currentMahadasha.lord}
          </p>
          <p className="font-mono text-label-sm text-text-muted mt-0.5">
            {dasha.currentMahadasha.startDate} → {dasha.currentMahadasha.endDate}
          </p>
        </div>

        <div className="bg-surface-card rounded-xl p-4 shadow-sm border border-border-sand/60">
          <span className="font-label-sm text-label-sm uppercase text-text-muted">Running Antardasha</span>
          <p className="font-title-lg text-title-lg text-secondary font-bold mt-1">
            {dasha.currentAntardasha.lord}
          </p>
          <p className="font-mono text-label-sm text-text-muted mt-0.5">
            {dasha.currentAntardasha.startDate} → {dasha.currentAntardasha.endDate}
          </p>
        </div>

        <div className="bg-surface-card rounded-xl p-4 shadow-sm border border-border-sand/60">
          <span className="font-label-sm text-label-sm uppercase text-text-muted">Running Pratyantardasha</span>
          <p className="font-title-lg text-title-lg text-primary font-bold mt-1">
            {dasha.currentPratyantardasha.lord}
          </p>
          <p className="font-mono text-label-sm text-text-muted mt-0.5">
            {dasha.currentPratyantardasha.startDate} → {dasha.currentPratyantardasha.endDate}
          </p>
        </div>
      </div>

      {/* Interactive Mahadasha Timeline */}
      <div className="bg-surface-card rounded-xl p-space-lg shadow-sm border border-border-sand/60 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <Reveal as="h3" variant="wipe" className="font-title-lg text-title-lg text-on-surface">
              120-Year Vimshottari Mahadasha Sequence
            </Reveal>
            <p className="font-label-sm text-label-sm text-text-muted">{dasha.convention}</p>
          </div>
          <span className="font-label-sm text-label-sm text-primary">
            Click any Mahadasha to inspect Antardasha &amp; Pratyantardasha
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-9 gap-2">
          {dasha.mahadashas.map((m, idx) => {
            const isSelected = idx === selectedMahaIdx;
            return (
              <button
                key={`${m.lord}-${m.startDate}`}
                type="button"
                aria-pressed={isSelected}
                onClick={() => {
                  setSelectedMahaIdx(idx);
                  setSelectedAntarIdx(0);
                }}
                className={`p-3 rounded-lg text-left transition-all border ${
                  isSelected
                    ? 'bg-secondary text-on-secondary border-secondary shadow-sm'
                    : m.isCurrent
                    ? 'bg-primary-fixed/40 text-on-surface border-primary'
                    : 'bg-surface-container-low text-on-surface border-border-sand/60 hover:bg-surface-container'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="font-label-lg text-label-lg font-bold">{m.lord}</span>
                  {m.isCurrent && (
                    <span className="px-1.5 py-0.5 rounded bg-primary text-on-primary text-[9px] uppercase font-bold">
                      Now
                    </span>
                  )}
                </div>
                <p className="font-mono text-[11px] opacity-85 mt-1">{m.years.toFixed(1)} yrs</p>
                <p className="font-mono text-[10px] opacity-75">{m.startDate}</p>
                <p className="font-mono text-[10px] opacity-75">→ {m.endDate}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Antardasha & Pratyantardasha Drilldown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg">
        <div className="lg:col-span-6 bg-surface-card rounded-xl p-space-lg shadow-sm border border-border-sand/60 space-y-3">
          <h4 className="font-title-lg text-title-lg text-on-surface">
            Antardashas in {activeMaha.lord} Mahadasha
          </h4>
          <div className="space-y-1.5">
            {activeMaha.antardashas.map((a, idx) => {
              const isSel = idx === selectedAntarIdx;
              return (
                <button
                  key={`${a.lord}-${a.startDate}`}
                  type="button"
                  onClick={() => setSelectedAntarIdx(idx)}
                  className={`w-full px-3 py-2.5 rounded-lg flex items-center justify-between text-left border transition-colors ${
                    isSel
                      ? 'bg-primary text-on-primary border-primary'
                      : a.isCurrent
                      ? 'bg-primary-fixed/30 border-primary/50 text-on-surface'
                      : 'bg-surface-container-low border-transparent hover:bg-surface-container text-on-surface'
                  }`}
                >
                  <span className="font-label-lg text-label-lg font-semibold">
                    {activeMaha.lord} / {a.lord}
                    {a.isCurrent ? ' (Active)' : ''}
                  </span>
                  <span className="font-mono text-label-sm">
                    {a.startDate} → {a.endDate} ({a.years.toFixed(2)}y)
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-6 bg-surface-card rounded-xl p-space-lg shadow-sm border border-border-sand/60 space-y-3">
          <h4 className="font-title-lg text-title-lg text-on-surface">
            Pratyantardashas in {activeMaha.lord} / {activeAntar?.lord}
          </h4>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-border-sand bg-surface-container-low font-label-sm text-label-sm uppercase text-secondary">
                  <th scope="col" className="py-2 px-2.5">Sub-Lord</th>
                  <th scope="col" className="py-2 px-2.5">Days</th>
                  <th scope="col" className="py-2 px-2.5">Start Date</th>
                  <th scope="col" className="py-2 px-2.5">End Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-container font-body-sm text-body-sm">
                {activeAntar?.pratyantardashas.map((p) => (
                  <tr
                    key={`${p.lord}-${p.startDate}`}
                    className={p.isCurrent ? 'bg-primary-fixed/30 font-semibold' : ''}
                  >
                    <th scope="row" className="py-2 px-2.5">
                      {p.lord} {p.isCurrent ? '• Active' : ''}
                    </th>
                    <td className="py-2 px-2.5 font-mono">{p.days.toFixed(1)} d</td>
                    <td className="py-2 px-2.5 font-mono">{p.startDate}</td>
                    <td className="py-2 px-2.5 font-mono">{p.endDate}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Upcoming Transitions */}
      {dasha.upcomingTransitions.length > 0 && (
        <div className="bg-surface-container-low rounded-xl p-4 border border-border-sand/60">
          <h4 className="font-title-md text-title-md text-on-surface mb-2">
            Upcoming Antardasha Transitions
          </h4>
          <div className="flex flex-wrap gap-2">
            {dasha.upcomingTransitions.map((tr) => (
              <span
                key={`${tr.period}-${tr.startsOn}`}
                className="px-3 py-1.5 rounded-lg bg-surface-card border border-border-sand text-label-sm"
              >
                <strong>{tr.period}</strong>: {tr.startsOn} → {tr.endsOn}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
