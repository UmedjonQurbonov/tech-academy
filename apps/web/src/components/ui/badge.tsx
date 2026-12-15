import type { ReactNode } from 'react';

const tones = {
  neutral: 'bg-lavender text-plum',
  danger: 'bg-danger-soft text-danger',
  success: 'bg-success-soft text-success',
};

export function Badge({
  tone = 'neutral',
  children,
}: {
  tone?: keyof typeof tones;
  children: ReactNode;
}) {
  return (
    <span
      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${tones[tone]}`}
    >
      {children}
    </span>
  );
}
