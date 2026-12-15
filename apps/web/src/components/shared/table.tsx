import type { ReactNode } from 'react';

interface TableProps {
  label: string;
  columns: string[];
  children: ReactNode;
}

export function Table({ label, columns, children }: TableProps) {
  return (
    // Scrolls on narrow screens, so it must be reachable by keyboard.
    <div
      role="region"
      aria-label={label}
      // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className="overflow-x-auto rounded-card border border-line bg-white"
    >
      <table className="w-full min-w-3xl text-left text-sm [&_td]:px-5 [&_td]:py-3.5 [&_th]:px-5 [&_th]:py-3.5 [&_th]:font-semibold">
        <thead className="border-b border-line text-muted">
          <tr>
            {columns.map((column) => (
              <th key={column} scope="col">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">{children}</tbody>
      </table>
    </div>
  );
}
