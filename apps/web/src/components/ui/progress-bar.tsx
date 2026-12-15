import { plural } from '../../lib/format.ts';

export function ProgressBar({ done, total }: { done: number; total: number }) {
  const text = `${done} of ${plural(total, 'lesson')} completed`;
  return (
    <div>
      <div
        role="progressbar"
        aria-label="Course progress"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={done}
        aria-valuetext={text}
        className="h-2 overflow-hidden rounded-full bg-lavender"
      >
        <div
          className="h-full rounded-full bg-violet transition-[width]"
          style={{ width: `${total ? (done / total) * 100 : 0}%` }}
        />
      </div>
      <p className="mt-2 text-sm text-muted">{text}</p>
    </div>
  );
}
