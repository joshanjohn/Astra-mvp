import { useRef, useState } from 'react';

import { MaterialIcon } from '../../../../components/ui/MaterialIcon';
import {
  ChartStyleChoice,
  DivisionalChartData,
  VargaChartHouse,
  VargaChartPlanet,
} from '../../../../types/kundaliTypes';

interface KundaliChartRendererProps {
  chart: DivisionalChartData;
  chartStyle: ChartStyleChoice;
  onStyleChange?: (style: ChartStyleChoice) => void;
  compact?: boolean;
}

const NORTH_CENTERS: Record<number, { x: number; y: number }> = {
  1: { x: 200, y: 95 },
  2: { x: 100, y: 48 },
  3: { x: 48, y: 100 },
  4: { x: 95, y: 200 },
  5: { x: 48, y: 300 },
  6: { x: 100, y: 352 },
  7: { x: 200, y: 305 },
  8: { x: 300, y: 352 },
  9: { x: 352, y: 300 },
  10: { x: 305, y: 200 },
  11: { x: 352, y: 100 },
  12: { x: 300, y: 48 },
};

const SOUTH_BOXES: Record<number, { col: number; row: number }> = {
  12: { col: 0, row: 0 },
  1: { col: 1, row: 0 },
  2: { col: 2, row: 0 },
  3: { col: 3, row: 0 },
  4: { col: 3, row: 1 },
  5: { col: 3, row: 2 },
  6: { col: 3, row: 3 },
  7: { col: 2, row: 3 },
  8: { col: 1, row: 3 },
  9: { col: 0, row: 3 },
  10: { col: 0, row: 2 },
  11: { col: 0, row: 1 },
};

const EAST_COORDS: Record<number, { x: number; y: number }> = {
  1: { x: 200, y: 72 },
  2: { x: 96, y: 44 },
  3: { x: 44, y: 96 },
  4: { x: 72, y: 200 },
  5: { x: 44, y: 304 },
  6: { x: 96, y: 356 },
  7: { x: 200, y: 328 },
  8: { x: 304, y: 356 },
  9: { x: 356, y: 304 },
  10: { x: 328, y: 200 },
  11: { x: 356, y: 96 },
  12: { x: 304, y: 44 },
};

export function KundaliChartRenderer({
  chart,
  chartStyle,
  onStyleChange,
  compact = false,
}: KundaliChartRendererProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const [selectedHouse, setSelectedHouse] = useState<VargaChartHouse | null>(chart.houses[0]);
  const [hoveredPlanet, setHoveredPlanet] = useState<VargaChartPlanet | null>(null);
  const [zoomScale, setZoomScale] = useState<number>(1);

  const exportSvg = () => {
    if (!svgRef.current) return;
    const serializer = new XMLSerializer();
    const source = serializer.serializeToString(svgRef.current);
    const blob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Astra-${chart.code}-${chartStyle}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportPng = () => {
    if (!svgRef.current) return;
    const serializer = new XMLSerializer();
    const source = serializer.serializeToString(svgRef.current);
    const img = new Image();
    const svgBlob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 800;
      canvas.height = 800;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#fcf9f4';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, 800, 800);
        canvas.toBlob((pngBlob) => {
          if (!pngBlob) return;
          const pngUrl = URL.createObjectURL(pngBlob);
          const a = document.createElement('a');
          a.href = pngUrl;
          a.download = `Astra-${chart.code}-${chartStyle}.png`;
          a.click();
          URL.revokeObjectURL(pngUrl);
        }, 'image/png');
      }
      URL.revokeObjectURL(url);
    };
    img.src = url;
  };

  const renderSvgContent = (includeRef: boolean, scale = 1) => {
    const housesBySign = Object.fromEntries(chart.houses.map((h) => [h.signNumber, h]));
    const ascSign = chart.ascendant.signNumber;

    return (
      <svg
        ref={includeRef ? svgRef : undefined}
        role="img"
        aria-label={`${chart.code} ${chart.name} (${chartStyle} Indian style)`}
        viewBox="0 0 400 400"
        style={{ transform: `scale(${scale})`, transformOrigin: 'center' }}
        className="w-full h-full transition-transform duration-200 select-none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {chartStyle === 'north' && (
          <>
            <rect
              x="10"
              y="10"
              width="380"
              height="380"
              fill="#fcf9f4"
              stroke="#4a607a"
              strokeWidth="2.2"
            />
            <polygon
              points="200,10 390,200 200,390 10,200"
              fill="#ffffff"
              stroke="#4a607a"
              strokeWidth="2"
            />
            <line x1="10" y1="10" x2="390" y2="390" stroke="#4a607a" strokeWidth="1.5" />
            <line x1="10" y1="390" x2="390" y2="10" stroke="#4a607a" strokeWidth="1.5" />
            <text
              x="200"
              y="52"
              textAnchor="middle"
              fontSize="10"
              fontWeight="bold"
              fill="#944600"
            >
              ASC • {chart.ascendant.signAbbr}
            </text>

            {chart.houses.map((house) => {
              const pt = NORTH_CENTERS[house.houseNumber];
              const isSelected = selectedHouse?.houseNumber === house.houseNumber;
              return (
                <g
                  key={house.houseNumber}
                  onClick={() => setSelectedHouse(house)}
                  className="cursor-pointer"
                >
                  <circle
                    cx={pt.x}
                    cy={pt.y - 17}
                    r="11"
                    fill={isSelected ? '#ffdbc7' : 'transparent'}
                  />
                  <text
                    x={pt.x}
                    y={pt.y - 13}
                    textAnchor="middle"
                    fontSize="10"
                    fontFamily="monospace"
                    fill={house.houseNumber === 1 ? '#944600' : '#4a607a'}
                    fontWeight={house.houseNumber === 1 ? 'bold' : 'normal'}
                  >
                    {house.signNumber}
                  </text>
                  {house.planets.map((p, idx) => {
                    const colOffset = house.planets.length > 3 ? (idx % 2 === 0 ? -18 : 18) : 0;
                    const rowStep = house.planets.length > 3 ? Math.floor(idx / 2) * 14 : idx * 14;
                    return (
                      <text
                        key={p.name}
                        x={pt.x + colOffset}
                        y={pt.y + 4 + rowStep}
                        textAnchor="middle"
                        fontSize="11.5"
                        fontWeight="bold"
                        fill={p.isRetrograde ? '#b95a00' : '#1c1c19'}
                        onMouseEnter={() => setHoveredPlanet(p)}
                        onMouseLeave={() => setHoveredPlanet(null)}
                      >
                        {p.abbr}
                        {p.isRetrograde ? '*' : ''}
                      </text>
                    );
                  })}
                </g>
              );
            })}
          </>
        )}

        {chartStyle === 'south' && (
          <>
            <rect
              x="10"
              y="10"
              width="380"
              height="380"
              fill="#fcf9f4"
              stroke="#4a607a"
              strokeWidth="2.2"
            />
            <rect
              x="105"
              y="105"
              width="190"
              height="190"
              fill="#f6f3ee"
              stroke="#4a607a"
              strokeWidth="1.5"
            />
            <text
              x="200"
              y="192"
              textAnchor="middle"
              fontSize="14"
              fontWeight="bold"
              fill="#944600"
            >
              {chart.code} • {chart.sanskrit}
            </text>
            <text x="200" y="214" textAnchor="middle" fontSize="11" fill="#4a607a">
              Lagna: {chart.ascendant.signName}
            </text>
            {Object.entries(SOUTH_BOXES).map(([sNumStr, box]) => {
              const sNum = Number(sNumStr);
              const house = housesBySign[sNum];
              const x = 10 + box.col * 95;
              const y = 10 + box.row * 95;
              const isAsc = sNum === ascSign;
              const isSel = selectedHouse?.signNumber === sNum;
              return (
                <g
                  key={sNum}
                  onClick={() => setSelectedHouse(house)}
                  className="cursor-pointer"
                >
                  <rect
                    x={x}
                    y={y}
                    width="95"
                    height="95"
                    fill={isSel ? '#ffdbc7' : isAsc ? '#fff3eb' : '#ffffff'}
                    stroke="#4a607a"
                    strokeWidth="1.2"
                  />
                  <text
                    x={x + 7}
                    y={y + 15}
                    fontSize="9.5"
                    fontWeight="bold"
                    fill={isAsc ? '#944600' : '#4a607a'}
                  >
                    {house.signAbbr}
                    {isAsc ? ' (Asc)' : ''}
                  </text>
                  {house.planets.map((p, idx) => (
                    <text
                      key={p.name}
                      x={x + 10 + (idx % 2) * 42}
                      y={y + 34 + Math.floor(idx / 2) * 16}
                      fontSize="11"
                      fontWeight="bold"
                      fill={p.isRetrograde ? '#b95a00' : '#1c1c19'}
                      onMouseEnter={() => setHoveredPlanet(p)}
                      onMouseLeave={() => setHoveredPlanet(null)}
                    >
                      {p.abbr}
                      {p.isRetrograde ? '*' : ''}
                    </text>
                  ))}
                </g>
              );
            })}
          </>
        )}

        {chartStyle === 'east' && (
          <>
            <rect
              x="10"
              y="10"
              width="380"
              height="380"
              fill="#ffffff"
              stroke="#4a607a"
              strokeWidth="2.2"
            />
            <line x1="136.6" y1="10" x2="136.6" y2="390" stroke="#4a607a" strokeWidth="1.5" />
            <line x1="263.3" y1="10" x2="263.3" y2="390" stroke="#4a607a" strokeWidth="1.5" />
            <line x1="10" y1="136.6" x2="390" y2="136.6" stroke="#4a607a" strokeWidth="1.5" />
            <line x1="10" y1="263.3" x2="390" y2="263.3" stroke="#4a607a" strokeWidth="1.5" />
            <line x1="10" y1="10" x2="136.6" y2="136.6" stroke="#4a607a" strokeWidth="1.2" />
            <line x1="390" y1="10" x2="263.3" y2="136.6" stroke="#4a607a" strokeWidth="1.2" />
            <line x1="10" y1="390" x2="136.6" y2="263.3" stroke="#4a607a" strokeWidth="1.2" />
            <line x1="390" y1="390" x2="263.3" y2="263.3" stroke="#4a607a" strokeWidth="1.2" />
            <text
              x="200"
              y="194"
              textAnchor="middle"
              fontSize="14"
              fontWeight="bold"
              fill="#944600"
            >
              {chart.code} • East Indian
            </text>
            <text x="200" y="214" textAnchor="middle" fontSize="10.5" fill="#4a607a">
              Asc: {chart.ascendant.signName}
            </text>
            {Object.entries(EAST_COORDS).map(([sNumStr, pt]) => {
              const sNum = Number(sNumStr);
              const house = housesBySign[sNum];
              const isAsc = sNum === ascSign;
              return (
                <g
                  key={sNum}
                  onClick={() => setSelectedHouse(house)}
                  className="cursor-pointer"
                >
                  <text
                    x={pt.x}
                    y={pt.y - 12}
                    textAnchor="middle"
                    fontSize="9.5"
                    fontWeight="bold"
                    fill={isAsc ? '#944600' : '#4a607a'}
                  >
                    {house.signAbbr}
                    {isAsc ? '*' : ''}
                  </text>
                  {house.planets.map((p, idx) => (
                    <text
                      key={p.name}
                      x={pt.x + (idx % 2 === 0 ? -14 : 14)}
                      y={pt.y + 4 + Math.floor(idx / 2) * 13}
                      textAnchor="middle"
                      fontSize="10.5"
                      fontWeight="bold"
                      fill={p.isRetrograde ? '#b95a00' : '#1c1c19'}
                      onMouseEnter={() => setHoveredPlanet(p)}
                      onMouseLeave={() => setHoveredPlanet(null)}
                    >
                      {p.abbr}
                      {p.isRetrograde ? '*' : ''}
                    </text>
                  ))}
                </g>
              );
            })}
          </>
        )}
      </svg>
    );
  };

  return (
    <div className="bg-surface-card rounded-xl p-space-md md:p-space-lg shadow-sm border border-border-sand/60 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="font-label-sm text-label-sm uppercase tracking-wider text-primary font-bold">
            {chart.code} • {chart.sanskrit}
          </span>
          <h3 className="font-title-lg text-title-lg text-on-surface">{chart.name}</h3>
          {!compact && <p className="font-body-sm text-body-sm text-text-muted">{chart.focus}</p>}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {onStyleChange && (
            <div className="inline-flex rounded-lg bg-surface-container-low p-0.5">
              {(['north', 'south', 'east'] as ChartStyleChoice[]).map((style) => (
                <button
                  key={style}
                  type="button"
                  onClick={() => onStyleChange(style)}
                  className={`px-2.5 py-1 rounded text-label-sm font-semibold capitalize ${
                    chartStyle === style
                      ? 'bg-secondary text-on-secondary'
                      : 'text-text-muted hover:text-on-surface'
                  }`}
                >
                  {style}
                </button>
              ))}
            </div>
          )}

          <button
            type="button"
            onClick={exportSvg}
            title="Export chart as SVG"
            className="px-2.5 py-1 rounded-lg bg-surface-container hover:bg-surface-container-high text-label-sm font-semibold text-on-surface"
          >
            SVG
          </button>
          <button
            type="button"
            onClick={exportPng}
            title="Export chart as PNG"
            className="px-2.5 py-1 rounded-lg bg-surface-container hover:bg-surface-container-high text-label-sm font-semibold text-on-surface"
          >
            PNG
          </button>
          <button
            type="button"
            aria-label={`Inspect ${chart.code} fullscreen`}
            onClick={() => {
              setZoomScale(1);
              dialogRef.current?.showModal();
            }}
            className="p-1.5 rounded-lg bg-surface-container hover:bg-surface-container-high text-on-surface"
          >
            <MaterialIcon name="zoom_out_map" className="text-[18px]" />
          </button>
        </div>
      </div>

      {/* Live SVG Chart Container */}
      <div className="relative bg-surface-container-low rounded-xl p-3 flex items-center justify-center">
        <div className={compact ? 'w-full max-w-[260px] aspect-square' : 'w-full max-w-[360px] aspect-square'}>
          {renderSvgContent(true, 1)}
        </div>

        {hoveredPlanet && (
          <div className="absolute bottom-2 left-2 right-2 bg-inverse-surface text-inverse-on-surface px-3 py-1.5 rounded-lg text-label-sm flex items-center justify-between shadow-md">
            <span>
              <strong>{hoveredPlanet.name}</strong> ({hoveredPlanet.degreeFormatted})
            </span>
            <span>
              {hoveredPlanet.dignity}
              {hoveredPlanet.isRetrograde ? ' • Retrograde' : ''}
            </span>
          </div>
        )}
      </div>

      {/* Selected House Interactive Inspector */}
      {selectedHouse && !compact && (
        <div className="rounded-lg bg-surface-container-low p-3 text-body-sm flex flex-col gap-1 border border-border-sand/60">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-on-surface">
              House {selectedHouse.houseNumber} — {selectedHouse.signName} ({selectedHouse.sanskritName})
            </span>
            <span className="font-label-sm text-label-sm text-primary font-semibold">
              Lord: {selectedHouse.houseLord}
            </span>
          </div>
          {selectedHouse.planets.length === 0 ? (
            <p className="text-text-muted">No traditional Grahas occupying this house.</p>
          ) : (
            <div className="flex flex-wrap gap-2 pt-1">
              {selectedHouse.planets.map((p) => (
                <span
                  key={p.name}
                  className="px-2.5 py-1 rounded bg-surface-card border border-border-sand text-label-sm"
                >
                  <strong>{p.name}</strong> {p.degreeFormatted} • {p.dignity}
                  {p.isRetrograde ? ' (R)' : ''}
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Fullscreen Zoom Modal (<dialog>) */}
      <dialog
        ref={dialogRef}
        closedby="any"
        aria-labelledby={`dialog-title-${chart.code}`}
        className="rounded-2xl bg-surface p-6 max-w-2xl w-[94vw] shadow-2xl border border-border-sand backdrop:bg-black/60"
      >
        <div className="flex items-center justify-between pb-3 border-b border-border-sand mb-4">
          <h1 id={`dialog-title-${chart.code}`} className="font-headline-md text-headline-md text-on-surface">
            {chart.code} — {chart.name}
          </h1>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setZoomScale((s) => Math.max(0.8, Number((s - 0.15).toFixed(2))))}
              className="px-2.5 py-1 rounded bg-surface-container text-label-md font-bold"
            >
              -
            </button>
            <span className="font-mono text-label-sm">{Math.round(zoomScale * 100)}%</span>
            <button
              type="button"
              onClick={() => setZoomScale((s) => Math.min(1.6, Number((s + 0.15).toFixed(2))))}
              className="px-2.5 py-1 rounded bg-surface-container text-label-md font-bold"
            >
              +
            </button>
            <form method="dialog">
              <button
                type="submit"
                autoFocus
                className="px-3 py-1 rounded bg-primary text-on-primary text-label-sm font-semibold"
              >
                Close
              </button>
            </form>
          </div>
        </div>

        <div className="overflow-auto max-h-[70vh] flex items-center justify-center p-4 bg-surface-container-low rounded-xl">
          <div className="w-[460px] max-w-full aspect-square">
            {renderSvgContent(false, zoomScale)}
          </div>
        </div>
      </dialog>
    </div>
  );
}
