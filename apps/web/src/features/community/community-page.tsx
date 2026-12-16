import { POST_TOPICS } from '@wta/shared';
import { useLocation } from 'react-router';
import { EmptyState } from '../../components/shared/empty-state.tsx';
import { Lines } from '../../components/shared/lines.tsx';
import { PageMeta } from '../../components/shared/page.tsx';
import { Pagination } from '../../components/shared/pagination.tsx';
import { QueryView } from '../../components/shared/query-view.tsx';
import { Button, ButtonLink } from '../../components/ui/button.tsx';
import { FilterChips } from '../../components/ui/chips.tsx';
import { TextField } from '../../components/ui/field.tsx';
import { Icon } from '../../components/ui/icon.tsx';
import { SelectField } from '../../components/ui/select.tsx';
import { Skeleton } from '../../components/ui/skeleton.tsx';
import { text } from '../../i18n/index.ts';
import { countOf } from '../../lib/format.ts';
import { useFilters } from '../../lib/use-filters.ts';
import { useSession } from '../auth/session.ts';
import { PostList } from './post-list.tsx';
import { usePosts, useTopics } from './queries.ts';
import { publicPage } from '../../i18n/pages.ts';

const t = text.community;
const boards = POST_TOPICS.map((value) => ({ value, label: t.topics[value].name }));
const orders = [
  { value: 'active', label: t.active },
  { value: 'newest', label: t.newest },
];

const Rules = () => (
  <section className="rounded-card bg-lilac/45 p-6">
    <h2 className="text-h4">{t.rulesTitle}</h2>
    <ul className="mt-4 list-disc space-y-2 pl-5 text-sm marker:text-pink">
      {t.rules.map((rule) => (
        <li key={rule}>{rule}</li>
      ))}
    </ul>
  </section>
);

/** Visitors learn what is here. What members write stays among members. */
function Boards() {
  const counts = new Map(useTopics().data?.map(({ topic, postCount }) => [topic, postCount]));
  const { pathname } = useLocation();
  return (
    <div className="grid items-start gap-x-8 gap-y-10 lg:grid-cols-[800fr_384fr]">
      <ul className="grid gap-5 sm:grid-cols-2">
        {POST_TOPICS.map((topic) => {
          const count = counts.get(topic) ?? 0;
          return (
            <li key={topic} className="rounded-card border border-line bg-white p-6">
              <h2 className="text-h4">{t.topics[topic].name}</h2>
              <p className="mt-2 text-sm text-muted">{t.topics[topic].body}</p>
              {count > 0 && (
                <p className="mono mt-4 text-primary">{countOf(count, text.common.units.post)}</p>
              )}
            </li>
          );
        })}
      </ul>
      <div className="space-y-6">
        <section className="on-dark rounded-card bg-ink p-6 text-white">
          <h2 className="text-h4">{t.guestTitle}</h2>
          <p className="mt-3 mb-6 text-sm text-lilac-text">{t.guestBody}</p>
          <div className="flex flex-wrap gap-3">
            <ButtonLink to="/register" state={{ from: pathname }} variant="light">
              {t.join}
            </ButtonLink>
            <ButtonLink to="/login" state={{ from: pathname }} variant="outline">
              {t.signIn}
            </ButtonLink>
          </div>
        </section>
        <Rules />
      </div>
    </div>
  );
}

function Feed() {
  const filters = useFilters();
  const posts = usePosts(filters.params.toString());
  const tag = filters.params.get('tag');
  const { key, ...form } = filters.form('search');
  return (
    <>
      <div className="mb-8">
        <FilterChips
          label={t.boards}
          all={t.allBoards}
          options={boards}
          value={filters.params.get('topic') ?? ''}
          onChange={(value) => filters.set('topic', value)}
        />
      </div>
      <div className="grid items-start gap-x-8 gap-y-10 lg:grid-cols-[800fr_384fr]">
        <div className="min-w-0">
          <h2 className="sr-only">{t.postsTitle}</h2>
          {tag && (
            <p className="mb-5 flex flex-wrap items-center gap-3">
              {t.tag} <strong className="wrap-anywhere">#{tag}</strong>
              <Button variant="secondary" size="small" onClick={() => filters.set('tag', '')}>
                {t.clear}
              </Button>
            </p>
          )}
          <QueryView query={posts} lines={8}>
            {(data) =>
              data.items.length > 0 ? (
                <>
                  <PostList posts={data.items} />
                  <Pagination
                    data={data}
                    noun={text.common.units.post}
                    onPage={(page) => filters.set('page', String(page))}
                  />
                </>
              ) : (
                <EmptyState title={t.empty}>
                  <p>{filters.params.has('search') || tag ? t.nothingFound : t.emptyBody}</p>
                </EmptyState>
              )
            }
          </QueryView>
        </div>
        <div className="space-y-6 max-lg:-order-1">
          <ButtonLink
            to="/community/new"
            state={{ topic: filters.params.get('topic') }}
            className="w-full"
          >
            <Icon name="edit" className="size-4" />
            {t.newPost}
          </ButtonLink>
          <search className="space-y-4 rounded-card border border-line bg-white p-6">
            <form key={key} {...form} className="space-y-3">
              <TextField
                label={t.search}
                name="search"
                type="search"
                maxLength={100}
                defaultValue={filters.params.get('search') ?? ''}
              />
              <Button type="submit" variant="secondary" size="small">
                {t.searchButton}
              </Button>
            </form>
            <SelectField label={t.sort} options={orders} {...filters.select('sort', 'active')} />
          </search>
          <div className="max-lg:hidden">
            <Rules />
          </div>
        </div>
      </div>
      <div className="mt-10 lg:hidden">
        <Rules />
      </div>
    </>
  );
}

export function CommunityPage() {
  const session = useSession();
  return (
    <div className="container-page py-12">
      <PageMeta {...publicPage('/community')} />
      <header className="mb-10">
        <p className="eyebrow mb-4">{t.eyebrow}</p>
        <h1 className="text-h1">
          <Lines>{t.title}</Lines>
        </h1>
        <p className="mt-5 max-w-2xl text-lg text-muted">{t.lead}</p>
      </header>
      {session.isPending ? <Skeleton lines={8} /> : session.data?.user ? <Feed /> : <Boards />}
    </div>
  );
}
