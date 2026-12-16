import { Table } from './table.tsx';

/** In fixed order. Checked for colour blindness and contrast on white. */
const colors = ['bg-chart-1', 'bg-chart-2'];
const STEPS = 4;

interface ColumnChartProps {
  title: string;
  /** What stands below the columns, such as "Month". */
  axis: string;
  series: [string, string];
  groups: { label: string; values: [number, number] }[];
}

/** A round number of things between two lines of the grid: 1, 2, 5, 10, 20… */
function chooseStep(highest: number): number {
  let step = 1;
  for (let power = 1; step * STEPS < highest; power *= 10) {
    step = [1, 2, 5, 10].map((n) => n * power).find((n) => n * STEPS >= highest) ?? step;
  }
  return step;
}

/** Counts of two kinds side by side. The same numbers are in a table below. */
export function ColumnChart({ title, axis, series, groups }: ColumnChartProps) {
  const step = chooseStep(Math.max(...groups.flatMap(({ values }) => values)));
  const top = step * STEPS;
  const ticks = Array.from({ length: STEPS + 1 }, (_, index) => index * step);
  return (
    <div>
      <ul className="mb-6 flex flex-wrap gap-x-6 gap-y-2 text-sm">
        {series.map((name, index) => (
          <li key={name} className="flex items-center gap-2">
            <span aria-hidden className={`size-3 rounded-sm ${colors[index]}`} />
            {name}
          </li>
        ))}
      </ul>
      <div aria-hidden className="flex gap-3 text-xs text-muted">
        <div className="relative w-8 shrink-0">
          {ticks.map((tick) => (
            <span
              key={tick}
              className="absolute right-0 translate-y-1/2"
              style={{ bottom: `${(tick / top) * 100}%` }}
            >
              {tick}
            </span>
          ))}
        </div>
        <div className="relative h-52 flex-1">
          {ticks.map((tick) => (
            <span
              key={tick}
              className={`absolute inset-x-0 border-t ${tick ? 'border-line' : 'border-field'}`}
              style={{ bottom: `${(tick / top) * 100}%` }}
            />
          ))}
          <div className="absolute inset-0 flex">
            {groups.map(({ label, values }) => (
              <div
                key={label}
                className="group relative flex flex-1 items-end justify-center gap-0.5 rounded-t-control hover:bg-lilac/30"
              >
                {values.map((value, index) => (
                  <span
                    key={series[index]}
                    className={`w-1/3 max-w-5 rounded-t-sm ${colors[index]}`}
                    style={{ height: `${(value / top) * 100}%` }}
                  />
                ))}
                <div className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1 hidden w-max -translate-x-1/2 rounded-control bg-ink px-3 py-2 text-white group-hover:block">
                  <p className="font-semibold">{label}</p>
                  {values.map((value, index) => (
                    <p key={series[index]}>
                      {series[index]}: {value}
                    </p>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div aria-hidden className="mt-2 flex pl-11 text-xs text-muted">
        {groups.map(({ label }) => (
          <span key={label} className="flex-1 text-center">
            {label}
          </span>
        ))}
      </div>
      <details className="mt-6 text-sm">
        <summary className="w-fit cursor-pointer py-2 font-semibold text-primary">
          Show as a table
        </summary>
        <div className="mt-3">
          <Table narrow label={title} columns={[axis, ...series]}>
            {groups.map(({ label, values }) => (
              <tr key={label}>
                <th scope="row">{label}</th>
                {values.map((value, index) => (
                  <td key={series[index]}>{value}</td>
                ))}
              </tr>
            ))}
          </Table>
        </div>
      </details>
    </div>
  );
}
