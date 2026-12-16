import ReactMarkdown from 'react-markdown';
import { commonText } from '../../i18n/index.ts';

const newTab = { target: '_blank', rel: 'noopener noreferrer' };

/**
 * Text written by teachers. react-markdown ignores raw HTML and unsafe links, so a lesson cannot
 * run code in a student's browser. Headings start at level 3, below the page's own.
 */
export function Markdown({ children }: { children: string }) {
  return (
    <div className="prose-academy">
      <ReactMarkdown
        components={{
          h1: 'h3',
          h2: 'h3',
          h3: 'h4',
          h4: 'h5',
          a: ({ href, children: text }) => (
            <a href={href} {...newTab}>
              {text}
              <span className="sr-only"> {commonText().newTab}</span>
            </a>
          ),
          // Images would load from other sites, which the Content-Security-Policy forbids.
          img: ({ alt }) => <em>{alt}</em>,
          // Wide code scrolls, so it must be reachable by keyboard.
          // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
          pre: ({ children: code }) => <pre tabIndex={0}>{code}</pre>,
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}
