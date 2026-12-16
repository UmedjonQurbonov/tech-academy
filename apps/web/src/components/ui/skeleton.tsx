import { commonText } from '../../i18n/index.ts';

/** Placeholder lines, announced once as "Loading" to screen readers. */
export function Skeleton({ lines = 3 }: { lines?: number }) {
  return (
    <div role="status" className="space-y-4">
      <span className="sr-only">{commonText().loading}</span>
      {Array.from({ length: lines }, (_, i) => (
        <div key={i} className="h-5 animate-pulse rounded bg-lilac/70" />
      ))}
    </div>
  );
}
