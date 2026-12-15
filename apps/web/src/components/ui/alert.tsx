import { Icon } from './icon.tsx';
import type { ReactNode } from 'react';

const tones = {
  error: { icon: 'error', role: 'alert', className: 'bg-danger-soft text-danger' },
  success: { icon: 'check_circle', role: 'status', className: 'bg-success-soft text-success' },
} as const;

export function Alert({ tone, children }: { tone: keyof typeof tones; children: ReactNode }) {
  const { icon, role, className } = tones[tone];
  return (
    <div role={role} className={`flex gap-3 rounded-control px-4 py-3 text-sm ${className}`}>
      <Icon name={icon} className="mt-px size-5" />
      <div className="font-medium">{children}</div>
    </div>
  );
}
