import { plural } from '../../lib/format.ts';

interface ProgressBarProps {
  done: number;
  total: number;
  label?: string;
  text?: string;
}

/** Progress through the lessons of a course, unless told otherwise. */
export function ProgressBar({
  done,
  total,
  label = 'Course progress',
  text = `${done} of ${plural(total, 'lesson')} completed`,
}: ProgressBarProps) {
  return (
    <div>
      <div
        role="progressbar"
        aria-label={label}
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
