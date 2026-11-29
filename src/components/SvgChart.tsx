import { useState } from 'react';

export interface ChartPoint {
  label: string;
  value: number;
}

export function SvgAreaChart({
  questionTitle,
  unit = '%',
  points,
  isSimulated,
  maxValue = 100,
  strokeColor = 'var(--brand-primary)',
}: {
  questionTitle: string;
  unit?: string;
  points: ChartPoint[];
  isSimulated: boolean;
  maxValue?: number;
  strokeColor?: string;
}) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const width = 560;
  const height = 180;
  const padLeft = 38;
  const padRight = 16;
  const padTop = 14;
  const padBottom = 28;
  const innerW = width - padLeft - padRight;
  const innerH = height - padTop - padBottom;

  const safePoints = points.length > 0 ? points : [{ label: 'Now', value: 0 }];
  const coords = safePoints.map((pt, idx) => {
    const x =
      safePoints.length === 1
        ? padLeft + innerW / 2
        : padLeft + (idx / (safePoints.length - 1)) * innerW;
    const clamped = Math.max(0, Math.min(maxValue, pt.value));
    const y = padTop + innerH - (clamped / maxValue) * innerH;
    return { x, y, ...pt };
  });

  const linePath = coords.map((c, idx) => `${idx === 0 ? 'M' : 'L'} ${c.x} ${c.y}`).join(' ');
  const areaPath =
    coords.length > 1
      ? `${linePath} L ${coords[coords.length - 1].x} ${padTop + innerH} L ${coords[0].x} ${padTop + innerH} Z`
      : '';

  const activePoint = hoveredIdx !== null ? coords[hoveredIdx] : coords[coords.length - 1];

  return (
    <div className="ic-surface p-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
          {questionTitle}
        </h3>
        <div className="flex items-center gap-2">
          <span
            className="text-xs font-medium px-2 py-0.5"
            style={{
              backgroundColor: isSimulated ? 'var(--status-warning-bg)' : 'var(--status-success-bg)',
              color: isSimulated ? 'var(--status-warning-text)' : 'var(--status-success-text)',
              border: `1px solid ${isSimulated ? 'var(--status-warning-border)' : 'var(--status-success-border)'}`,
              borderRadius: 'var(--radius-sm)',
            }}
          >
            {isSimulated ? 'Simulated Data' : 'Live Agent Telemetry'}
          </span>
          <span className="font-mono text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
            {activePoint.value}
            {unit}
          </span>
        </div>
      </div>

      <div className="w-full overflow-hidden">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto block"
          role="img"
          aria-label={`${questionTitle}. Latest value ${activePoint.value}${unit}.`}
        >
          {[0, 0.5, 1].map((ratio) => {
            const y = padTop + innerH * (1 - ratio);
            const tickVal = Math.round(maxValue * ratio);
            return (
              <g key={ratio}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={width - padRight}
                  y2={y}
                  stroke="var(--border-subtle)"
                  strokeDasharray="3 3"
                />
                <text
                  x={padLeft - 8}
                  y={y + 4}
                  textAnchor="end"
                  fontSize="11"
                  fill="var(--text-secondary)"
                >
                  {tickVal}
                </text>
              </g>
            );
          })}

          {areaPath && (
            <path d={areaPath} fill={strokeColor} fillOpacity="0.1" />
          )}

          {coords.length > 1 && (
            <path d={linePath} fill="none" stroke={strokeColor} strokeWidth="2.2" />
          )}

          {coords.map((c, idx) => (
            <g key={`${c.label}-${idx}`}>
              <circle
                cx={c.x}
                cy={c.y}
                r={hoveredIdx === idx ? 5 : 3}
                fill={strokeColor}
              />
              <rect
                x={c.x - 10}
                y={padTop}
                width={20}
                height={innerH}
                fill="transparent"
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
              />
            </g>
          ))}

          {coords.length > 0 && (
            <>
              <text x={padLeft} y={height - 6} fontSize="11" fill="var(--text-secondary)">
                {coords[0].label}
              </text>
              <text x={width - padRight} y={height - 6} textAnchor="end" fontSize="11" fill="var(--text-secondary)">
                {coords[coords.length - 1].label}
              </text>
            </>
          )}
        </svg>
      </div>
    </div>
  );
}
