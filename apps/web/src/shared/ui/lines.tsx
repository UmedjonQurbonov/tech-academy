import { Fragment } from 'react';

/** Breaks a title where the text has a line break, on wide screens only. */
export const Lines = ({ children }: { children: string }) =>
  children.split('\n').map((line, index) => (
    <Fragment key={line}>
      {index > 0 && (
        <>
          {' '}
          <br className="hidden lg:block" />
        </>
      )}
      {line}
    </Fragment>
  ));
