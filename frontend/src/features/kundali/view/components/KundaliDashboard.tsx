import { useState } from 'react';

import {
  ChartStyleChoice,
  KundaliResponse,
} from '../../../../types/kundaliTypes';
import { AshtakavargaChart } from './AshtakavargaChart';
import { DashaTimeline } from './DashaTimeline';
import { DoshaAnalysis } from './DoshaAnalysis';
import { InterpretationsPanel } from './InterpretationsPanel';
import { KundaliChartRenderer } from './KundaliChartRenderer';
import { NakshatraPanel } from './NakshatraPanel';
import { PDFDownloadButton } from './PDFDownloadButton';
import { PlanetaryTable } from './PlanetaryTable';
import { ShadbalaPanel } from './ShadbalaPanel';
import { TransitDashboard } from './TransitDashboard';
import { YogaAnalysis } from './YogaAnalysis';

interface KundaliDashboardProps {
  kundali: KundaliResponse;
  onEditClick: () => void;
}

type DashboardTabId =
  | 'overview'
  | 'vargas'
  | 'planets'
  | 'nakshatra'
  | 'dasha'
  | 'yogas'
  | 'strength'
  | 'transits'
  | 'interpretations';

const DASHBOARD_TABS: Array<{ id: DashboardTabId; label: string }> = [
  { id: 'overview', label: 'Overview & D1' },
  { id: 'vargas', label: 'Divisional Charts (14)' },
  { id: 'planets', label: 'Planets & Houses' },
  { id: 'nakshatra', label: 'Nakshatras' },
  { id: 'dasha', label: 'Vimshottari Dasha' },
  { id: 'yogas', label: 'Yogas & Doshas' },
  { id: 'strength', label: 'Shadbala & Ashtakavarga' },
  { id: 'transits', label: 'Transits (Gochar)' },
  { id: 'interpretations', label: 'Interpretations' },
];

const VARGA_CODES = [
  'D1',
  'D2',
  'D3',
  'D4',
  'D7',
  'D9',
  'D10',
  'D12',
  'D16',
  'D20',
  'D24',
  'D27',
  'D30',
  'D60',
];

export function KundaliDashboard({ kundali, onEditClick }: KundaliDashboardProps) {
  const [activeTab, setActiveTab] = useState<DashboardTabId>('overview');
  const [chartStyle, setChartStyle] = useState<ChartStyleChoice>(
    kundali.birthDetails.chartStyle ?? 'north',
  );
  const [selectedVarga, setSelectedVarga] = useState<string>('D9');

  const ov = kundali.interpretations.overview;
  const tz = kundali.timezoneConversion;
  const astro = kundali.astronomicalContext;

  return (
    <section aria-label="Generated Kundali Dashboard" className="space-y-space-lg">
      {/* Top Executive Summary Bar */}
      <div className="bg-surface-card rounded-xl p-space-lg shadow-sm border border-gold-hairline/60 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-primary-fixed text-on-primary-fixed font-label-sm text-label-sm font-bold uppercase">
              {astro.ayanamsaLabel} ({astro.ayanamsaDegrees.toFixed(4)}°)
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-surface-container text-secondary font-label-sm text-label-sm font-mono">
              JD (UT): {astro.julianDayUt.toFixed(5)}
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-surface-container text-text-muted font-label-sm text-label-sm">
              {astro.houseSystem} • {astro.nodeType} nodes
            </span>
          </div>

          <h2 className="font-headline-lg-mobile md:font-headline-md text-headline-lg-mobile md:text-headline-md text-on-surface">
            {kundali.birthDetails.fullName} — Vedic Janma Patrika
          </h2>

          <p className="font-body-sm text-body-sm text-text-muted">
            Born {kundali.birthDetails.birthDate} at {kundali.birthDetails.birthTime} (
            {tz.timezoneName}, {tz.utcOffsetLabel}) • UTC: <code className="font-mono">{tz.utcIso}</code>{' '}
            • {kundali.birthDetails.city}, {kundali.birthDetails.country} (
            {kundali.birthDetails.latitude.toFixed(4)}°, {kundali.birthDetails.longitude.toFixed(4)}°)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onEditClick}
            className="h-12 px-4 rounded-lg bg-surface-container hover:bg-surface-container-high text-on-surface font-label-lg text-label-lg"
          >
            Edit Details
          </button>
          <PDFDownloadButton
            kundaliId={kundali.metadata.id}
            fullName={kundali.birthDetails.fullName}
          />
        </div>
      </div>

      {/* Overview KPI Strip */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { label: 'Lagna (Ascendant)', value: ov.lagna },
          { label: 'Chandra Rashi', value: ov.moonSign },
          { label: 'Surya Rashi', value: ov.sunSign },
          { label: 'Birth Nakshatra', value: ov.birthNakshatra },
          { label: 'Current Mahadasha', value: ov.currentMahadasha },
          { label: 'Current Antardasha', value: ov.currentAntardasha },
        ].map((item) => (
          <div
            key={item.label}
            className="bg-surface-card rounded-xl p-3.5 shadow-sm border border-border-sand/50"
          >
            <span className="font-label-sm text-label-sm uppercase text-text-muted block">
              {item.label}
            </span>
            <span className="font-title-md text-title-md text-on-surface font-semibold mt-0.5 block">
              {item.value}
            </span>
          </div>
        ))}
      </div>

      {/* Single-Row Scrollable Accessible Tablist */}
      <div
        role="tablist"
        aria-label="Kundali analytical sections"
        className="flex overflow-x-auto gap-1 bg-surface-card p-1.5 rounded-xl shadow-sm border border-border-sand/60"
      >
        {DASHBOARD_TABS.map((tab) => {
          const isSelected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              id={`tab-${tab.id}`}
              aria-selected={isSelected}
              onClick={() => setActiveTab(tab.id)}
              className={`relative flex-none px-4 py-2.5 rounded-lg font-label-md text-label-md whitespace-nowrap transition-colors ${
                isSelected
                  ? 'bg-secondary text-on-secondary font-bold'
                  : 'text-text-muted hover:text-on-surface hover:bg-surface-container-low'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab Panels */}
      <div role="tabpanel" aria-labelledby={`tab-${activeTab}`}>
        {activeTab === 'overview' && (
          <div className="space-y-space-lg">
            {/* D1 Primary Focus + D9 + D10 */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-start">
              <div className="lg:col-span-6">
                <KundaliChartRenderer
                  chart={kundali.divisionalCharts.D1}
                  chartStyle={chartStyle}
                  onStyleChange={setChartStyle}
                />
              </div>

              <div className="lg:col-span-6 space-y-space-lg">
                {/* Cardinal Angles */}
                <div className="bg-surface-card rounded-xl p-space-lg shadow-sm border border-border-sand/60 space-y-3">
                  <h3 className="font-title-lg text-title-lg text-on-surface">
                    Cardinal Angles &amp; Sidereal Coordinates
                  </h3>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      kundali.angles.ascendant,
                      kundali.angles.descendant,
                      kundali.angles.midheaven,
                      kundali.angles.imumCoeli,
                    ].map((ang) => (
                      <div key={ang.label} className="p-3 rounded-lg bg-surface-container-low">
                        <span className="font-label-sm text-label-sm uppercase text-text-muted block">
                          {ang.label}
                        </span>
                        <span className="font-title-md text-title-md text-on-surface font-bold">
                          {ang.signName} ({ang.degreeFormatted})
                        </span>
                        <span className="font-label-sm text-label-sm text-primary block mt-0.5">
                          {ang.nakshatra.name} P{ang.nakshatra.pada} • Lord: {ang.signLord}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* D9 Navamsha Preview */}
                <KundaliChartRenderer
                  chart={kundali.divisionalCharts.D9}
                  chartStyle={chartStyle}
                  compact
                />
              </div>
            </div>

            <PlanetaryTable planets={kundali.planets} />
          </div>
        )}

        {activeTab === 'vargas' && (
          <div className="space-y-space-lg">
            {/* Varga Selector & Style Switcher */}
            <div className="bg-surface-card rounded-xl p-space-md shadow-sm border border-border-sand/60 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-1.5">
                {VARGA_CODES.map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setSelectedVarga(code)}
                    className={`px-3 py-1.5 rounded-lg font-label-sm text-label-sm font-bold ${
                      selectedVarga === code
                        ? 'bg-primary text-on-primary'
                        : 'bg-surface-container-low text-on-surface hover:bg-surface-container'
                    }`}
                  >
                    {code}
                  </button>
                ))}
              </div>

              <div className="inline-flex rounded-lg bg-surface-container-low p-0.5">
                {(['north', 'south', 'east'] as ChartStyleChoice[]).map((style) => (
                  <button
                    key={style}
                    type="button"
                    onClick={() => setChartStyle(style)}
                    className={`px-3 py-1 rounded text-label-sm font-semibold capitalize ${
                      chartStyle === style
                        ? 'bg-secondary text-on-secondary'
                        : 'text-text-muted'
                    }`}
                  >
                    {style}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-start">
              <div className="lg:col-span-6">
                <KundaliChartRenderer
                  chart={kundali.divisionalCharts[selectedVarga]}
                  chartStyle={chartStyle}
                  onStyleChange={setChartStyle}
                />
              </div>

              <div className="lg:col-span-6 bg-surface-card rounded-xl p-space-lg shadow-sm border border-border-sand/60 overflow-x-auto">
                <h3 className="font-title-lg text-title-lg text-on-surface pb-3">
                  {selectedVarga} — {kundali.divisionalCharts[selectedVarga].name} Placements
                </h3>
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-border-sand bg-surface-container-low font-label-sm text-label-sm uppercase text-secondary">
                      <th scope="col" className="py-2 px-2.5">Graha</th>
                      <th scope="col" className="py-2 px-2.5">Varga Sign</th>
                      <th scope="col" className="py-2 px-2.5">House</th>
                      <th scope="col" className="py-2 px-2.5">Varga Deg</th>
                      <th scope="col" className="py-2 px-2.5">
                        {selectedVarga === 'D9' ? 'D1–D9 Relation' : 'Dignity'}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-surface-container font-body-sm text-body-sm">
                    {kundali.divisionalCharts[selectedVarga].placements.map((pl) => (
                      <tr key={pl.name}>
                        <th scope="row" className="py-2 px-2.5 font-semibold">
                          {pl.name} {pl.isRetrograde ? '(R)' : ''}
                        </th>
                        <td className="py-2 px-2.5">{pl.signName}</td>
                        <td className="py-2 px-2.5">H{pl.house}</td>
                        <td className="py-2 px-2.5 font-mono">{pl.degreeFormatted}</td>
                        <td className="py-2 px-2.5">
                          {selectedVarga === 'D9' ? pl.d1ToD9Relation : pl.dignity}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'planets' && (
          <div className="space-y-space-lg">
            <PlanetaryTable planets={kundali.planets} />

            <div className="bg-surface-card rounded-xl p-space-lg shadow-sm border border-border-sand/60 overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[640px]">
                <caption className="text-left font-title-lg text-title-lg text-on-surface pb-3">
                  12 Houses, Cusps &amp; House-Lordship Overview
                </caption>
                <thead>
                  <tr className="border-b border-border-sand bg-surface-container-low font-label-sm text-label-sm uppercase text-secondary">
                    <th scope="col" className="py-2 px-3">House</th>
                    <th scope="col" className="py-2 px-3">Sign</th>
                    <th scope="col" className="py-2 px-3">Cusp Degree</th>
                    <th scope="col" className="py-2 px-3">House Lord</th>
                    <th scope="col" className="py-2 px-3">Occupying Grahas</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-container font-body-sm text-body-sm">
                  {kundali.houses.map((h) => (
                    <tr key={h.houseNumber}>
                      <th scope="row" className="py-2 px-3 font-semibold">House {h.houseNumber}</th>
                      <td className="py-2 px-3">
                        {h.signName} ({h.sanskritName})
                      </td>
                      <td className="py-2 px-3 font-mono">{h.cuspDegreeFormatted}</td>
                      <td className="py-2 px-3 font-semibold text-primary">{h.houseLord}</td>
                      <td className="py-2 px-3">
                        {h.planets.length > 0 ? h.planets.join(', ') : 'Unoccupied'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'nakshatra' && <NakshatraPanel planets={kundali.planets} />}

        {activeTab === 'dasha' && <DashaTimeline dasha={kundali.vimshottariDasha} />}

        {activeTab === 'yogas' && (
          <div className="space-y-space-xl">
            <YogaAnalysis yogas={kundali.yogas} />
            <DoshaAnalysis doshas={kundali.doshas} />
          </div>
        )}

        {activeTab === 'strength' && (
          <div className="space-y-space-xl">
            <ShadbalaPanel shadbala={kundali.shadbala} />
            <AshtakavargaChart ashtakavarga={kundali.ashtakavarga} />
          </div>
        )}

        {activeTab === 'transits' && (
          <TransitDashboard
            kundaliId={kundali.metadata.id}
            initialTransits={kundali.transits}
          />
        )}

        {activeTab === 'interpretations' && (
          <InterpretationsPanel interpretations={kundali.interpretations} />
        )}
      </div>
    </section>
  );
}
