import type { ComponentProps, ReactNode } from 'react';
import { Link } from 'react-router';
import { commonText } from '../../i18n/index.ts';

const style = 'font-semibold text-primary underline underline-offset-4 hover:text-ink';

export const TextLink = (props: ComponentProps<typeof Link>) => (
  <Link className={style} {...props} />
);

/** A link to another site. It opens in a new tab and does not tell that site where it came from. */
export const ExternalLink = ({ href, children }: { href: string; children: ReactNode }) => (
  <a href={href} target="_blank" rel="noreferrer" className={style}>
    {children}
    <span className="sr-only"> {commonText().newTab}</span>
  </a>
);
