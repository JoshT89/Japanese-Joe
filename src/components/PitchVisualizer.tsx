import React from 'react';

interface PitchVisualizerProps {
  morae: string[];
  pitch: ('H' | 'L')[];
  activeIndex?: number | null;
  compact?: boolean;
}

export const PitchVisualizer: React.FC<PitchVisualizerProps> = ({
  morae,
  pitch,
  activeIndex = null,
  compact = false,
}) => {
  const len = Math.min(morae.length, pitch.length);
  if (len === 0) return null;

  const stepW = compact ? 30 : 38;
  const height = compact ? 34 : 44;
  const highY = compact ? 8 : 10;
  const lowY = compact ? 24 : 30;
  const totalW = len * stepW;

  const points = Array.from({ length: len }, (_, i) => {
    const x = i * stepW + stepW / 2;
    const y = pitch[i] === 'H' ? highY : lowY;
    return { x, y, level: pitch[i], char: morae[i] };
  });

  const pathD = points
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x} ${p.y}`)
    .join(' ');

  return (
    <div className="overflow-x-auto no-scrollbar py-1">
      <div className="inline-flex flex-col items-start min-w-max">
        <svg
          width={totalW}
          height={height}
          viewBox={`0 0 ${totalW} ${height}`}
          className="overflow-visible"
          aria-label="Pitch accent contour"
        >
          <path
            d={pathD}
            fill="none"
            stroke="currentColor"
            strokeWidth={compact ? 2 : 2.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="text-[#D94126] dark:text-[#F05A3F] opacity-80"
          />
          {points.map((p, idx) => {
            const isActive = activeIndex === idx;
            const isPause = p.char === 'っ';
            return (
              <g key={idx}>
                {isActive && (
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r={compact ? 9 : 11}
                    className="fill-[#D94126]/20 dark:fill-[#F05A3F]/25"
                  />
                )}
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={isActive ? (compact ? 5.5 : 6.5) : (compact ? 3.5 : 4.5)}
                  className={
                    isPause
                      ? 'fill-[var(--bg-card)] stroke-[#D94126] dark:stroke-[#F05A3F]'
                      : isActive
                      ? 'fill-[#D94126] dark:fill-[#F05A3F]'
                      : p.level === 'H'
                      ? 'fill-[#D94126] dark:fill-[#F05A3F]'
                      : 'fill-[#2B4C7E] dark:fill-[#6A9BE0]'
                  }
                  strokeWidth={isPause ? 2 : 0}
                />
              </g>
            );
          })}
        </svg>
        <div className="flex items-center">
          {points.map((p, idx) => {
            const isActive = activeIndex === idx;
            return (
              <div
                key={idx}
                style={{ width: stepW }}
                className={`text-center font-jp font-bold transition-transform duration-150 ${
                  compact ? 'text-xs' : 'text-sm'
                } ${
                  isActive
                    ? 'text-[#D94126] dark:text-[#F05A3F] scale-125'
                    : p.level === 'H'
                    ? 'text-[var(--ink-primary)]'
                    : 'text-[var(--ink-secondary)]'
                }`}
              >
                {p.char}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
