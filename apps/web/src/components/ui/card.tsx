import type { ComponentProps } from 'react';

export function Card({ className = '', ...props }: ComponentProps<'section'>) {
  return (
    <section
      className={`rounded-card border border-line bg-white p-6 sm:p-8 ${className}`}
      {...props}
    />
  );
}
