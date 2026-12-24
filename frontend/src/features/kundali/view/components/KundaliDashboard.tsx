import { useState } from 'react';

import { ApiNotice } from '../../../../components/vedic/ApiNotice';
import { downloadVisualChartApi } from '../../../../services/vedicApiService';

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
import { DailyForecastPanel } from './insights/DailyForecastPanel';
import { DashaInsightsPanel } from './insights/DashaInsightsPanel';
import { GocharTimelinePanel } from './insights/GocharTimelinePanel';
import { KpSystemPanel } from './insights/KpSystemPanel';
import { Reveal } from '../../../../components/motion/Reveal';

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
  | 'dashaInsights'
  | 'daily'
  | 'kp'
  | 'yogas'
  | 'strength'
  | 'transits'
  | 'interpretations';

const VARGA_ORDER = [1, 2, 3, 4, 5, 7, 9, 10, 12, 16, 20, 24, 27, 30, 40, 45, 60];

function vargaCodes(charts: KundaliResponse['divisionalCharts']): string[] {
  return Object.keys(charts).sort(
    (a, b) => VARGA_ORDER.indexOf(Number(a.slice(1))) - VARGA_ORDER.indexOf(Number(b.slice(1))),
  );
}

function dashboardTabs(vargaCount: number): Array<{ id: DashboardTabId; label: string }> {
  return [
    { id: 'overview', label: 'Overview & D1' },
    { id: 'daily', label: 'Today for You' },
    { id: 'vargas', label: `Divisional Charts (${vargaCount})` },
    { id: 'planets', label: 'Planets & Houses' },
    { id: 'nakshatra', label: 'Nakshatras' },
    { id: 'dasha', label: 'Vimshottari Dasha' },
    { id: 'dashaInsights', label: 'Dasha Insights' },
    { id: 'yogas', label: 'Yogas & Doshas' },
    { id: 'strength', label: 'Shadbala & Ashtakavarga' },
    { id: 'transits', label: 'Transits (Gochar)' },
    { id: 'kp', label: 'KP System' },
    { id: 'interpretations', label: 'Interpretations' },
  ];
}

export function KundaliDashboard({ kundali, onEditClick }: KundaliDashboardProps) {
  const [activeTab, setActiveTab] = useState<DashboardTabId>('overview');
  const [chartStyle, setChartStyle] = useState<ChartStyleChoice>(
    kundali.birthDetails.chartStyle ?? 'north',
  );
  const [selectedVarga, setSelectedVarga] = useState<string>('D9');
  const [vargaView, setVargaView] = useState<'all' | 'single'>('all');
  const [svgError, setSvgError] = useState<unknown>(null);
  const [svgBusy, setSvgBusy] = useState(false);

  const varga = vargaCodes(kundali.divisionalCharts);
  const tabs = dashboardTabs(varga.length);
  const activeVarga = kundali.divisionalCharts[selectedVarga] ? selectedVarga : 'D1';
  const bp = kundali.birthPanchang;

  const downloadSvg = async () => {
    setSvgBusy(true);
    setSvgError(null);
    try {
      await downloadVisualChartApi(kundali.metadata.id, activeVarga, chartStyle, kundali.birthDetails.fullName);
    } catch (err) {
      setSvgError(err);
    } finally {
      setSvgBusy(false);
    }
  };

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
              {astro.ayanamsaLabel}
              {astro.ayanamsaDegrees ? ` (${astro.ayanamsaDegrees.toFixed(4)}°)` : ''}
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-surface-container text-text-muted font-label-sm text-label-sm">
              {astro.houseSystem} • {astro.nodeType} nodes
            </span>
          </div>

          <Reveal as="h2" variant="wipe" className="font-headline-lg-mobile md:font-headline-md text-headline-lg-mobile md:text-headline-md text-on-surface">
            {kundali.birthDetails.fullName} — Vedic Janma Patrika
          </Reveal>

          <p className="font-body-sm text-body-sm text-text-muted">
            Born {kundali.birthDetails.birthDate} at {kundali.birthDetails.birthTime} (
            {tz.timezoneName}, {tz.utcOffsetLabel}) • UTC: <code className="font-mono">{tz.utcIso}</code>{' '}
            • {kundali.birthDetails.city}, {kundali.birthDetails.country} (
            {(kundali.birthDetails.latitude ?? 0).toFixed(4)}°, {(kundali.birthDetails.longitude ?? 0).toFixed(4)}°)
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
        {tabs.map((tab) => {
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
                  <Reveal as="h3" variant="wipe" className="font-title-lg text-title-lg text-on-surface">
                    Cardinal Angles &amp; Sidereal Coordinates
                  </Reveal>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      kundali.angles.ascendant,
                      kundali.angles.descendant,
                      kundali.angles.midheaven,
                      kundali.angles.imumCoeli,
                    ]
                      .filter((ang): ang is NonNullable<typeof ang> => Boolean(ang))
                      .map((ang) => (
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

                {bp && (
                  <div className="bg-surface-card rounded-xl p-space-lg shadow-sm border border-border-sand/60 space-y-3">
                    <Reveal as="h3" variant="wipe" className="font-title-lg text-title-lg text-on-surface">Panchang at Birth</Reveal>
                    <dl className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {[
                        ['Vara', bp.weekday],
                        ['Tithi', `${bp.paksha} ${bp.tithi}`],
                        ['Nakshatra', bp.nakshatra],
                        ['Yoga', bp.yoga],
                        ['Karana', bp.karana],
                        ['Lunar month', bp.vikramSamvat ? `${bp.lunarMonth} (VS ${bp.vikramSamvat})` : bp.lunarMonth],
                        ['Sunrise', bp.sunrise],
                        ['Sunset', bp.sunset],
                        ['Rahu Kalam', bp.rahuKalam],
                      ]
                        .filter(([, v]) => v && String(v).trim())
                        .map(([k, v]) => (
                          <div key={k} className="p-2.5 rounded-lg bg-surface-container-low">
                            <dt className="font-label-sm text-label-sm uppercase text-text-muted">{k}</dt>
                            <dd className="font-label-lg text-label-lg text-on-surface font-semibold">{v}</dd>
                          </div>
                        ))}
                    </dl>
                  </div>
                )}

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
              <div role="group" aria-label="Divisional chart view" className="inline-flex rounded-lg bg-surface-container-low p-0.5">
                {(
                  [
                    ['all', `All charts (${varga.length})`],
                    ['single', 'One chart'],
                  ] as const
                ).map(([view, label]) => (
                  <button
                    key={view}
                    type="button"
                    aria-pressed={vargaView === view}
                    onClick={() => setVargaView(view)}
                    className={`px-3 py-1 rounded text-label-sm font-semibold ${
                      vargaView === view ? 'bg-secondary text-on-secondary' : 'text-text-muted'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {vargaView === 'single' && (
              <div className="flex flex-wrap gap-1.5">
                {varga.map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setSelectedVarga(code)}
                    className={`px-3 py-1.5 rounded-lg font-label-sm text-label-sm font-bold ${
                      activeVarga === code
                        ? 'bg-primary text-on-primary'
                        : 'bg-surface-container-low text-on-surface hover:bg-surface-container'
                    }`}
                  >
                    {code}
                  </button>
                ))}
              </div>
              )}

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
                {vargaView === 'single' && (
                <button
                  type="button"
                  onClick={downloadSvg}
                  disabled={svgBusy}
                  className="ml-1 px-3 py-1 rounded-lg bg-primary text-on-primary text-label-sm font-semibold inline-flex items-center gap-1 disabled:opacity-60"
                >
                  {svgBusy ? 'Preparing…' : `Download ${activeVarga} chart (SVG)`}
                </button>
                )}
              </div>
            </div>

            {svgError ? <ApiNotice error={svgError} /> : null}

            {vargaView === 'all' && (
              <ul className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-space-md">
                {varga.map((code) => (
                  <li key={code} className="space-y-2">
                    <KundaliChartRenderer chart={kundali.divisionalCharts[code]} chartStyle={chartStyle} compact />
                    <p className="font-body-sm text-body-sm text-text-muted px-1">{kundali.divisionalCharts[code].focus}</p>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedVarga(code);
                        setVargaView('single');
                      }}
                      className="px-1 font-label-md text-label-md font-semibold text-primary hover:underline"
                    >
                      {code} placements and details →
                    </button>
                  </li>
                ))}
              </ul>
            )}

            {vargaView === 'single' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-start">
              <div className="lg:col-span-6">
                <KundaliChartRenderer
                  chart={kundali.divisionalCharts[activeVarga]}
                  chartStyle={chartStyle}
                  onStyleChange={setChartStyle}
                />
              </div>

              <div className="lg:col-span-6 bg-surface-card rounded-xl p-space-lg shadow-sm border border-border-sand/60 overflow-x-auto">
                <Reveal as="h3" variant="wipe" className="font-title-lg text-title-lg text-on-surface pb-3">
                  {activeVarga} — {kundali.divisionalCharts[activeVarga].name} Placements
                </Reveal>
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-border-sand bg-surface-container-low font-label-sm text-label-sm uppercase text-secondary">
                      <th scope="col" className="py-2 px-2.5">Graha</th>
                      <th scope="col" className="py-2 px-2.5">Varga Sign</th>
                      <th scope="col" className="py-2 px-2.5">House</th>
                      <th scope="col" className="py-2 px-2.5">Varga Deg</th>
                      <th scope="col" className="py-2 px-2.5">
                        {activeVarga === 'D9' ? 'D1–D9 Relation' : 'Dignity'}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-surface-container font-body-sm text-body-sm">
                    {kundali.divisionalCharts[activeVarga].placements.map((pl) => (
                      <tr key={pl.name}>
                        <th scope="row" className="py-2 px-2.5 font-semibold">
                          {pl.name} {pl.isRetrograde ? '(R)' : ''}
                        </th>
                        <td className="py-2 px-2.5">{pl.signName}</td>
                        <td className="py-2 px-2.5">H{pl.house}</td>
                        <td className="py-2 px-2.5 font-mono">{pl.degreeFormatted}</td>
                        <td className="py-2 px-2.5">
                          {activeVarga === 'D9' ? pl.d1ToD9Relation : pl.dignity}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            )}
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

        {activeTab === 'dashaInsights' && <DashaInsightsPanel kundaliId={kundali.metadata.id} />}

        {activeTab === 'daily' && <DailyForecastPanel kundaliId={kundali.metadata.id} />}

        {activeTab === 'kp' && <KpSystemPanel kundaliId={kundali.metadata.id} />}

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
          <div className="space-y-space-lg">
            <TransitDashboard
              kundaliId={kundali.metadata.id}
              initialTransits={kundali.transits}
            />
            <GocharTimelinePanel kundaliId={kundali.metadata.id} />
          </div>
        )}

        {activeTab === 'interpretations' && (
          <InterpretationsPanel interpretations={kundali.interpretations} />
        )}
      </div>
    </section>
  );
}
