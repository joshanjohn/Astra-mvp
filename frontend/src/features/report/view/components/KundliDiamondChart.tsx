import { ChartHousePlacement } from '../../../../types/astraTypes';

interface KundliDiamondChartProps {
  houses: ChartHousePlacement[];
  chartTitle: string;
}

/**
 * North Indian Diamond Vedic Kundli SVG chart renderer.
 */
export function KundliDiamondChart({ houses, chartTitle }: KundliDiamondChartProps) {
  return (
    <div className="bg-surface-container-low rounded-xl p-space-md flex flex-col items-center justify-center">
      <div className="relative w-full max-w-[340px] aspect-square">
        <svg
          role="img"
          aria-label={chartTitle}
          className="w-full h-full stroke-secondary"
          fill="none"
          strokeWidth="1.75"
          viewBox="0 0 400 400"
        >
          <rect className="fill-surface-container" height="380" strokeWidth="2" width="380" x="10" y="10" />
          <line x1="10" x2="390" y1="10" y2="390" />
          <line x1="10" x2="390" y1="390" y2="10" />
          <polygon
            className="fill-surface-card"
            points="200,10 390,200 200,390 10,200"
            strokeWidth="2"
          />
          <line x1="10" x2="200" y1="10" y2="200" />
          <line x1="390" x2="200" y1="10" y2="200" />
          <line x1="10" x2="200" y1="390" y2="200" />
          <line x1="390" x2="200" y1="390" y2="200" />

          {houses.map((house) => (
            <g key={house.houseNumber} className="stroke-none">
              <text
                className="fill-text-muted text-[10px] font-mono"
                textAnchor="middle"
                x={house.x}
                y={house.y}
              >
                {house.signLabel}
              </text>
              {house.planets.map((planet) => (
                <text
                  key={planet.text}
                  className={planet.toneClass}
                  textAnchor="middle"
                  x={house.x}
                  y={planet.offsetY}
                >
                  {planet.text}
                </text>
              ))}
              {house.subLabel && (
                <text
                  className={house.subLabel.toneClass}
                  textAnchor="middle"
                  x={house.x}
                  y={house.subLabel.offsetY}
                >
                  {house.subLabel.text}
                </text>
              )}
            </g>
          ))}
        </svg>
      </div>

      <div className="flex items-center justify-between w-full pt-space-xs px-2 text-text-muted font-label-sm text-label-sm">
        <span className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-primary" />
          Kendra Houses Highlighted
        </span>
        <span className="text-status-warning font-mono">(R) Retrograde</span>
      </div>
    </div>
  );
}
