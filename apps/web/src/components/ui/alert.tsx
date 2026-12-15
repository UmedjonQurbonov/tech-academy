import { CircleAlert, CircleCheck } from 'lucide-react';
import type { ReactNode } from 'react';

const tones = {
  error: { icon: CircleAlert, role: 'alert', className: 'bg-danger-soft text-danger' },
  success: { icon: CircleCheck, role: 'status', className: 'bg-success-soft text-success' },
};

export function Alert({ tone, children }: { tone: keyof typeof tones; children: ReactNode }) {
  const { icon: Icon, role, className } = tones[tone];
  return (
    <div role={role} className={`flex gap-3 rounded-control px-4 py-3 text-sm ${className}`}>
      <Icon className="mt-0.5 size-4 shrink-0" aria-hidden />
      <div className="font-medium">{children}</div>
    </div>
  );
}
