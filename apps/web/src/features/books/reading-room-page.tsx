import type { BookPick, ReadingRoom } from '@wta/shared';
import { BOOK_CATEGORIES, PUBLIC_PAGES } from '@wta/shared';
import { useState } from 'react';
import { EmptyState } from '../../components/shared/empty-state.tsx';
import { Lines } from '../../components/shared/lines.tsx';
import { PageMeta } from '../../components/shared/page.tsx';
import { Pagination } from '../../components/shared/pagination.tsx';
import { QueryView } from '../../components/shared/query-view.tsx';
import { SectionHeading } from '../../components/shared/section-heading.tsx';
import { ActionLink } from '../../components/ui/action-link.tsx';
import { Badge } from '../../components/ui/badge.tsx';
import { Button, ButtonLink } from '../../components/ui/button.tsx';
import { FilterChips } from '../../components/ui/chips.tsx';
import { Icon } from '../../components/ui/icon.tsx';
import { text } from '../../i18n/index.ts';
import { plural } from '../../lib/format.ts';
import { useFilters } from '../../lib/use-filters.ts';
import { useSession } from '../auth/session.ts';
import { CirclesArt } from '../home/art.tsx';
import { BookCover } from './book-cover.tsx';
import { BookGrid } from './book-grid.tsx';
import { collectionUrl } from './collection-links.tsx';
import { useBooks, useMyReading, useReadingRoom } from './queries.ts';
import { ReadingList } from './reading-list.tsx';
import { SalonCard } from './salon-card.tsx';

const t = text.books;
const LIBRARY = 'library';
const OPEN_SHOWN = 3;

const thisMonth = new Intl.DateTimeFormat('en', { month: 'long', year: 'numeric' });

function Hero() {
  const session = useSession();
  return (
    <section className="border-b border-line">
      <div className="container-page section-y grid items-center gap-12 lg:grid-cols-2">
        <div>
          <p className="eyebrow mb-6 text-berry">
            {t.name} • {thisMonth.format(new Date())}
          </p>
          <h1 className="text-display">
            <Lines>{t.title}</Lines>
          </h1>
          <p className="mt-6 max-w-xl text-lg text-muted">{t.lead}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            {session.isSuccess && !session.data.user && (
              <ButtonLink to="/register" state={{ from: '/reading-room' }}>
                {t.join}
              </ButtonLink>
            )}
            <ButtonLink
              to={{ hash: LIBRARY }}
              variant={session.data?.user ? 'primary' : 'secondary'}
            >
              {t.browse}
            </ButtonLink>
          </div>
        </div>
        <figure className="rounded-card border border-line bg-white p-2">
          <CirclesArt className="aspect-4/3 w-full rounded-control bg-sand" />
          <figcaption className="px-2 pt-3 pb-1 font-serif text-muted italic">
            {t.caption}
          </figcaption>
        </figure>
      </div>
    </section>
  );
}

const PickCard = ({ pick: { book } }: { pick: BookPick }) => (
  <section
    aria-labelledby="pick-heading"
    className="on-dark flex h-full flex-col gap-8 rounded-panel bg-ink p-6 text-white sm:flex-row sm:p-8"
  >
    <BookCover
      book={{ ...book, cover: book.cover === 'INK' ? 'SAND' : book.cover }}
      size="medium"
    />
    <div className="flex flex-col items-start">
      <Badge tone="onDark">{t.monthBadge}</Badge>
      <h2 id="pick-heading" className="mt-4 text-h3">
        {book.title}
      </h2>
      <p className="mt-1 text-sm text-lilac-text">{book.author}</p>
      <p className="mt-4 mb-6 text-lilac-text">{book.summary}</p>
      <ButtonLink to={`/reading-room/${book.slug}`} variant="light" className="mt-auto">
        {t.openBook}
        <Icon name="arrow_forward" className="size-4" />
      </ButtonLink>
    </div>
  </section>
);

function YourReading() {
  const session = useSession();
  const user = session.data?.user;
  const reading = useMyReading(Boolean(user));
  const [year] = useState(() => new Date().getFullYear());
  if (!user) {
    return (
      <section className="rounded-panel border border-line bg-white p-6">
        <h2 className="text-h4">{t.guestTitle}</h2>
        <p className="mt-2 text-sm text-muted">{t.guestBody}</p>
      </section>
    );
  }
  return (
    <section className="rounded-panel border border-line bg-white p-6">
      <h2 className="eyebrow mb-4 font-sans">{t.yourReading}</h2>
      <QueryView query={reading} lines={3}>
        {(items) => {
          const open = items.filter((item) => !item.finishedAt);
          const finished = items.filter(
            (item) => item.finishedAt && new Date(item.finishedAt).getFullYear() === year,
          ).length;
          return (
            <>
              {open.length > 0 ? (
                <ReadingList items={open.slice(0, OPEN_SHOWN)} />
              ) : (
                <>
                  <p className="font-semibold">{t.nothingOpen}</p>
                  <p className="mt-1 text-sm text-muted">{t.nothingOpenBody}</p>
                </>
              )}
              {finished > 0 && (
                <p className="mt-5 flex justify-between border-t border-line pt-4 text-sm">
                  <span>{t.finishedThisYear}</span> <span className="mono">{finished}</span>
                </p>
              )}
            </>
          );
        }}
      </QueryView>
    </section>
  );
}

function Library({ room }: { room: ReadingRoom | undefined }) {
  const filters = useFilters();
  const books = useBooks(filters.params.toString());
  const list = room?.collections.find(({ slug }) => slug === filters.params.get('list'));
  const categories = BOOK_CATEGORIES.map((value) => ({ value, label: t.categories[value] }));
  return (
    <section id={LIBRARY} className="border-b border-line">
      <div className="container-page section-y">
        <SectionHeading
          eyebrow={list ? t.lists.list : t.library.eyebrow}
          title={list?.title ?? t.library.title}
        >
          {books.data && (
            <p className="mono text-muted" aria-live="polite">
              {t.library.showing} {plural(books.data.total, t.library.one, t.library.many)}
            </p>
          )}
        </SectionHeading>
        {list && (
          <div className="-mt-6 mb-8 flex flex-wrap items-center gap-x-8 gap-y-4">
            <p className="max-w-2xl text-muted">{list.summary}</p>
            <Button variant="secondary" size="small" onClick={filters.clear}>
              {t.library.showAll}
            </Button>
          </div>
        )}
        <div className="mb-10">
          <FilterChips
            label={t.library.categories}
            all={t.library.all}
            options={categories}
            value={filters.params.get('category') ?? ''}
            onChange={(value) => filters.set('category', value)}
          />
        </div>
        <QueryView query={books} lines={8}>
          {(data) =>
            data.items.length > 0 ? (
              <>
                <BookGrid books={data.items} />
                {data.total > data.pageSize && (
                  <Pagination
                    data={data}
                    noun={t.library.one}
                    onPage={(page) => filters.set('page', String(page))}
                  />
                )}
              </>
            ) : (
              <EmptyState title={t.library.empty}>
                <p>{t.library.emptyBody}</p>
                {filters.params.size > 0 && (
                  <Button variant="secondary" onClick={filters.clear}>
                    {t.library.showAll}
                  </Button>
                )}
              </EmptyState>
            )
          }
        </QueryView>
      </div>
    </section>
  );
}

export function ReadingRoomPage() {
  const room = useReadingRoom();
  return (
    <>
      <PageMeta {...PUBLIC_PAGES['/reading-room']} />
      <Hero />
      <div className="border-b border-line">
        <div className="container-page py-12">
          <QueryView query={room} lines={6}>
            {({ pick, salon }) => (
              <div
                className={`grid gap-6 ${pick ? 'lg:grid-cols-[699fr_493fr]' : 'lg:grid-cols-2'}`}
              >
                {pick && <PickCard pick={pick} />}
                <div className={pick ? 'flex flex-col gap-6' : 'contents'}>
                  <YourReading />
                  <SalonCard event={salon} />
                </div>
              </div>
            )}
          </QueryView>
        </div>
      </div>
      <Library room={room.data} />
      {room.data && room.data.collections.length > 0 && (
        <section className="border-b border-line">
          <div className="container-page section-y">
            <SectionHeading eyebrow={t.lists.eyebrow} title={t.lists.title} />
            <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {room.data.collections.map((list) => (
                <li
                  key={list.id}
                  className="flex flex-col items-start rounded-card border border-line bg-white p-6"
                >
                  <p className="mono text-primary">
                    {plural(list.bookCount, t.lists.one, t.lists.many)}
                  </p>
                  <h3 className="mt-3 text-h4">{list.title}</h3>
                  <p className="mt-2 mb-5 text-sm text-muted">{list.summary}</p>
                  <ActionLink
                    to={`${collectionUrl(list.slug)}#${LIBRARY}`}
                    className="mt-auto text-primary"
                    aria-label={`${t.library.read}: ${list.title}`}
                  >
                    {t.library.read}
                  </ActionLink>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
      <section>
        <div className="container-page section-y">
          <div className="grid gap-10 rounded-panel border border-line bg-white p-6 sm:p-10 lg:grid-cols-2">
            <div>
              <p className="eyebrow mb-4">{t.membership.eyebrow}</p>
              <h2 className="text-h3">{t.membership.title}</h2>
              <p className="mt-4 text-muted">{t.membership.body}</p>
            </div>
            <dl className="grid content-center gap-6 sm:grid-cols-2">
              {t.membership.points.map(({ title, body }) => (
                <div key={title} className="border-t border-line-strong pt-4">
                  <dt className="font-semibold">{title}</dt>
                  <dd className="mt-1 text-sm text-muted">{body}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>
    </>
  );
}
