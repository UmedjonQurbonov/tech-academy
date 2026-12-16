import { useState } from 'react';
import { useParams } from 'react-router';
import { PostList } from '@/entities/post';
import { isNotFound } from '@/shared/api';
import { text } from '@/shared/i18n';
import { formatMonthOfYear } from '@/shared/lib';
import {
  Avatar,
  Badge,
  NotFoundPage,
  PageMeta,
  Pagination,
  QueryView,
  TextLink,
} from '@/shared/ui';
import { useMember, useMemberPosts } from '../api/queries.ts';

const t = text.community;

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
                  {t.member.since} {formatMonthOfYear(new Date(data.joinedAt))}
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
                      <Pagination data={list} noun={text.common.units.post} onPage={setPage} />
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
