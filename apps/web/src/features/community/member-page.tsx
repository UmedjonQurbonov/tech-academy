import { useState } from 'react';
import { useParams } from 'react-router';
import { NotFoundPage } from '../../app/not-found-page.tsx';
import { PageMeta } from '../../components/shared/page.tsx';
import { Pagination } from '../../components/shared/pagination.tsx';
import { QueryView } from '../../components/shared/query-view.tsx';
import { Avatar } from '../../components/ui/avatar.tsx';
import { Badge } from '../../components/ui/badge.tsx';
import { TextLink } from '../../components/ui/text-link.tsx';
import { text } from '../../i18n/index.ts';
import { isNotFound } from '../../lib/api.ts';
import { PostList } from './post-list.tsx';
import { useMember, useMemberPosts } from './queries.ts';

const t = text.community;
const month = new Intl.DateTimeFormat('en', { month: 'long', year: 'numeric' });

export function MemberPage() {
  const { memberId = '' } = useParams();
  const [page, setPage] = useState(1);
  const member = useMember(memberId);
  const posts = useMemberPosts(memberId, page);
  if (isNotFound(member.error)) return <NotFoundPage />;
  return (
    <div className="container-page max-w-4xl py-12">
      <QueryView query={member} lines={4}>
        {(data) => (
          <>
            <PageMeta title={data.name} />
            <p className="mb-5 text-sm">
              <TextLink to="/community">{t.back}</TextLink>
            </p>
            <header className="flex gap-5 rounded-card border border-line bg-white p-6 sm:p-8">
              <Avatar name={data.name} size="lg" />
              <div className="min-w-0">
                <h1 className="text-h3 wrap-anywhere">{data.name}</h1>
                <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-muted">
                  {t.member.since} {month.format(new Date(data.joinedAt))}
                  {t.roles[data.role] && <Badge>{t.roles[data.role]}</Badge>}
                </p>
                {data.about && (
                  <p className="mt-4 whitespace-pre-line wrap-anywhere">{data.about}</p>
                )}
                {!data.isPublic && (
                  <p className="mt-4 text-sm text-muted">
                    {t.member.private}{' '}
                    <TextLink to="/dashboard/community">{t.mine.profile}</TextLink>
                  </p>
                )}
              </div>
            </header>
            <section className="mt-12">
              <h2 className="mb-6 text-h3">{t.member.posts}</h2>
              <QueryView query={posts} lines={6}>
                {(list) =>
                  list.total > 0 ? (
                    <>
                      <PostList posts={list.items} />
                      <Pagination data={list} noun={t.onePost} onPage={setPage} />
                    </>
                  ) : (
                    <p className="text-muted">{t.member.none}</p>
                  )
                }
              </QueryView>
            </section>
          </>
        )}
      </QueryView>
    </div>
  );
}
