import { Fragment } from 'react';
import { text } from '../../i18n/index.ts';

const LINK = /(https:\/\/[^\s<>"]+[^\s<>".,;:!?)\]])/;

/**
 * Plain text written by members. React escapes it, and only https links become clickable.
 * Search engines are told that the academy does not vouch for them.
 */
export const UserText = ({ children }: { children: string }) => (
  <p className="whitespace-pre-line wrap-anywhere">
    {children.split(LINK).map((part, index) =>
      index % 2 === 1 ? (
        <a
          // The parts of a text never change places.
          key={index}
          href={part}
          target="_blank"
          rel="noreferrer nofollow ugc"
          className="font-medium text-primary underline underline-offset-4 hover:text-ink"
        >
          {part}
          <span className="sr-only"> {text.common.newTab}</span>
        </a>
      ) : (
        <Fragment key={index}>{part}</Fragment>
      ),
    )}
  </p>
);
