import type { ComponentProps } from 'react';
import { Link } from 'react-router';
import type { IconName } from './icon.tsx';
import { Icon } from './icon.tsx';

interface ActionLinkProps extends ComponentProps<typeof Link> {
  icon?: IconName;
}

/** A link with an arrow that leads further into a topic. */
export function ActionLink({
  icon = 'arrow_forward',
  className = 'text-primary',
  children,
  ...props
}: ActionLinkProps) {
  return (
    <Link
      className={`inline-flex items-center gap-1.5 text-sm font-semibold tracking-[0.1px] underline-offset-4 hover:underline ${className}`}
      {...props}
    >
      {children}
      <Icon name={icon} className="size-4" />
    </Link>
  );
}
