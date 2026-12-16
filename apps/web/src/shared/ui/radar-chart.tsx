const SIZE = 320;
const RADIUS = 100;
const RINGS = [25, 50, 75, 100];

interface RadarChartProps {
  /** What the chart shows. The values are added for those who cannot see it. */
  label: string;
  /** Clockwise from the top. `value` is 0 to 100. */
  axes: { label: string; value: number }[];
  showValues?: boolean;
  onDark?: boolean;
  className?: string;
}

export function RadarChart({
  label,
  axes,
  showValues = false,
  onDark = false,
  className = '',
}: RadarChartProps) {
  const pointAt = (index: number, value: number) => {
    const angle = (index / axes.length) * 2 * Math.PI - Math.PI / 2;
    const distance = (value / 100) * RADIUS;
    return {
      x: Math.round((SIZE / 2 + Math.cos(angle) * distance) * 10) / 10,
      y: Math.round((SIZE / 2 + Math.sin(angle) * distance) * 10) / 10,
    };
  };
  const polygon = (valueOf: (index: number) => number) =>
    axes
      .map((_, index) => pointAt(index, valueOf(index)))
      .map(({ x, y }) => `${x},${y}`)
      .join(' ');
  const grid = onDark ? 'stroke-line-dark-strong' : 'stroke-line-strong';

  return (
    <svg
      viewBox={`-30 25 ${SIZE + 60} ${SIZE - 60}`}
      role="img"
      aria-label={`${label}: ${axes.map((axis) => `${axis.label} ${axis.value}`).join(', ')}`}
      className={className}
    >
      {RINGS.map((ring) => (
        <polygon key={ring} points={polygon(() => ring)} className={`fill-none ${grid}`} />
      ))}
      {axes.map((axis, index) => {
        const end = pointAt(index, 100);
        return (
          <line
            key={axis.label}
            x1={SIZE / 2}
            y1={SIZE / 2}
            x2={end.x}
            y2={end.y}
            className={grid}
          />
        );
      })}
      <polygon
        points={polygon((index) => axes[index]?.value ?? 0)}
        className={`stroke-2 ${onDark ? 'fill-lilac/30 stroke-lilac' : 'fill-lilac/70 stroke-primary'}`}
      />
      {axes.map((axis, index) => {
        const dot = pointAt(index, axis.value);
        const place = pointAt(index, 114);
        const side = place.x - SIZE / 2;
        return (
          <g key={axis.label} className={onDark ? 'fill-white' : 'fill-ink'}>
            <circle cx={dot.x} cy={dot.y} r="4" />
            <text
              x={place.x}
              y={place.y}
              dominantBaseline="middle"
              textAnchor={Math.abs(side) < 1 ? 'middle' : side > 0 ? 'start' : 'end'}
              className="text-xs font-semibold"
            >
              {axis.label}
              {showValues && ` (${axis.value})`}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
