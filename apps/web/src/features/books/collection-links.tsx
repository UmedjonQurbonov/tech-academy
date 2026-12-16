import type { BookCollectionCard } from '@wta/shared';
import { Link } from 'react-router';
import { Icon } from '../../components/ui/icon.tsx';
import { text } from '../../i18n/index.ts';
import { plural } from '../../lib/format.ts';

export const collectionUrl = (slug: string) => `/reading-room?list=${slug}`;

export const CollectionLinks = ({ items }: { items: BookCollectionCard[] }) => (
  <ul className="divide-y divide-line border-y border-line">
    {items.map((list) => (
      <li key={list.id} className="group relative flex items-center justify-between gap-4 py-4">
        <div>
          <p className="font-semibold group-hover:text-primary">
            <Link to={collectionUrl(list.slug)} className="after:absolute after:inset-0">
              {list.title}
            </Link>
          </p>
          <p className="mt-0.5 text-sm text-muted">
            {plural(list.bookCount, text.books.lists.one, text.books.lists.many)}
          </p>
        </div>
        <Icon name="arrow_outward" className="size-4 text-primary" />
      </li>
    ))}
  </ul>
);
