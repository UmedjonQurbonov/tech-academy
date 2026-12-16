import { commonText } from '../../i18n/index.ts';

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
  label = commonText().courseProgress,
  text = commonText().lessonsDone(done, total),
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
        className="h-2 overflow-hidden rounded-full bg-sand"
      >
        <div
          className="h-full rounded-full bg-primary transition-[width]"
          style={{ width: `${total ? (done / total) * 100 : 0}%` }}
        />
      </div>
      <p className="mt-2 text-sm text-muted">{text}</p>
    </div>
  );
}
