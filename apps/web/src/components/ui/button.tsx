import { Icon } from './icon.tsx';
import type { ComponentProps } from 'react';
import { Link } from 'react-router';

const base =
  'inline-flex cursor-pointer items-center justify-center gap-2 rounded-control text-center ' +
  'text-sm font-semibold tracking-[0.1px] transition-colors disabled:cursor-not-allowed disabled:opacity-60';

const variants = {
  primary: 'bg-primary text-white hover:bg-primary-mid',
  secondary: 'border border-field bg-white text-ink hover:bg-lilac/50',
  dark: 'bg-ink text-white hover:bg-primary-deep',
  outline: 'border border-lilac-text text-white hover:bg-ink-raised',
  light: 'bg-lilac text-ink hover:bg-white',
  danger: 'bg-danger text-white hover:bg-ink',
};

const sizes = {
  regular: 'min-h-12 px-6 py-3',
  small: 'min-h-11 px-4 py-2 sm:min-h-10',
};

interface Look {
  variant?: keyof typeof variants;
  size?: keyof typeof sizes;
}

interface ButtonProps extends ComponentProps<'button'>, Look {
  pending?: boolean;
}

export function Button({
  variant = 'primary',
  size = 'regular',
  pending = false,
  type = 'button',
  className = '',
  disabled,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`${base} ${sizes[size]} ${variants[variant]} ${className}`}
      disabled={disabled || pending}
      aria-busy={pending || undefined}
      {...props}
    >
      {pending && <Icon name="progress_activity" className="size-4 animate-spin" />}
      {children}
    </button>
  );
}

export function ButtonLink({
  variant = 'primary',
  size = 'regular',
  className = '',
  ...props
}: ComponentProps<typeof Link> & Look) {
  return <Link className={`${base} ${sizes[size]} ${variants[variant]} ${className}`} {...props} />;
}
