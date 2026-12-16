import type { CareerPathSummary } from '@wta/shared';
import { ActionLink } from '../../components/ui/action-link.tsx';
import { Icon } from '../../components/ui/icon.tsx';
import { text, translate } from '../../i18n/index.ts';
import { pathIcon } from './path-icons.ts';

interface PathListProps {
  paths: CareerPathSummary[];
  headingLevel: 'h2' | 'h3';
}

const COLUMNS = 4;
const spans = { 1: '', 2: 'lg:col-span-2', 3: 'lg:col-span-3', 4: 'lg:col-span-4' } as const;

/** A few cards stand out to give the grid a rhythm. */
const tones: Record<string, { card: string; body: string; link?: string }> = {
  'product-management': { card: 'border-line bg-lilac/40', body: 'text-ink', link: 'text-ink' },
  'ux-ui-design': { card: 'border-line bg-lilac/50', body: 'text-ink', link: 'text-ink' },
  'data-analytics': {
    card: 'on-dark border-ink bg-ink text-white',
    body: 'text-lilac-text',
    link: 'text-white',
  },
};
const plain = { card: 'border-line bg-white', body: 'text-muted', link: undefined };

/** The first card takes two columns, and the last one whatever is left of its row. */
function spanOf(index: number, count: number): keyof typeof spans {
  if (index === 0) return 2;
  if (index < count - 1) return 1;
  const rest = COLUMNS - (count % COLUMNS);
  return (rest === COLUMNS ? 4 : rest) as keyof typeof spans;
}

export function PathList({ paths, headingLevel: Heading }: PathListProps) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {paths.map(({ id, slug, title: englishTitle, summary }, index) => {
        const title = translate(englishTitle);
        const span = spanOf(index, paths.length);
        const wide = span > 1;
        const tone = tones[slug] ?? plain;
        return (
          <li
            key={id}
            className={`relative flex flex-col rounded-card border p-6 transition-colors hover:border-primary ${spans[span]} ${tone.card}`}
          >
            {wide ? (
              <span
                className={`flex size-11 items-center justify-center rounded-control text-ink ${tone.link ? 'bg-white' : 'bg-lilac'}`}
              >
                <Icon name={pathIcon(slug)} className="size-[1.375rem]" />
              </span>
            ) : (
              <Icon
                name={pathIcon(slug)}
                className={`size-[1.375rem] ${tone.link ?? 'text-primary'}`}
              />
            )}
            <Heading className={`mt-5 ${wide ? 'text-h4' : 'font-sans text-h5'}`}>{title}</Heading>
            <p className={`mt-2 mb-6 text-sm ${tone.body}`}>{translate(summary)}</p>
            <ActionLink
              to={`/paths/${slug}`}
              icon={wide ? 'arrow_forward' : 'arrow_outward'}
              aria-label={`${text.home.paths.explore}: ${title}`}
              className={`mt-auto after:absolute after:inset-0 ${tone.link ?? 'text-primary'}`}
            >
              {text.home.paths.explore}
            </ActionLink>
          </li>
        );
      })}
    </ul>
  );
}
