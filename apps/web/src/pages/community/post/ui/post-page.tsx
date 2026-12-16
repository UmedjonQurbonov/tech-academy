import { Link, useNavigate, useParams } from 'react-router';
import { AuthorLine, PostPlace, usePost, UserText } from '@/entities/post';
import { actionStyle, ContentActions } from '@/features/content-actions';
import { isNotFound } from '@/shared/api';
import { text } from '@/shared/i18n';
import { Icon, NotFoundPage, PageMeta, QueryView, TextLink } from '@/shared/ui';
import { Comments } from '@/widgets/comments';

const t = text.community;

export function PostPage() {
  const { postId = '' } = useParams();
  const navigate = useNavigate();
  const post = usePost(postId);
  if (isNotFound(post.error)) return <NotFoundPage />;
  return (
    <div className="container-page max-w-4xl py-12">
      <QueryView query={post} lines={8}>
        {(data) => {
          const back = data.book
            ? { to: `/reading-room/${data.book.slug}`, label: data.book.title }
            : { to: '/community', label: t.back };
          const title = data.title || text.books.book.note;
          return (
            <>
              <PageMeta title={title} />
              <p className="mb-5 text-sm">
                <TextLink to={back.to}>{back.label}</TextLink>
              </p>
              <article className="rounded-card border border-line bg-white p-6 sm:p-8">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <AuthorLine author={data.author} createdAt={data.createdAt}>
                    {data.editedAt && `, ${t.edited}`}
                  </AuthorLine>
                  <PostPlace post={data} />
                </div>
                <h1 className="mt-6 mb-5 text-h2 wrap-anywhere">{title}</h1>
                <UserText>{data.body}</UserText>
                {data.tags.length > 0 && (
                  <ul className="mt-5 flex flex-wrap gap-x-4 gap-y-1 text-sm">
                    {data.tags.map((tag) => (
                      <li key={tag}>
                        <TextLink to={`/community?tag=${encodeURIComponent(tag)}`}>#{tag}</TextLink>
                      </li>
                    ))}
                  </ul>
                )}
                <div className="mt-5">
                  <ContentActions
                    kind="posts"
                    item={data}
                    onRemoved={() => void navigate(back.to, { replace: true })}
                  >
                    {data.isMine && data.topic && (
                      <Link to={`/community/posts/${data.id}/edit`} className={actionStyle}>
                        <Icon name="edit" className="size-4" />
                        {t.edit}
                      </Link>
                    )}
                  </ContentActions>
                </div>
              </article>
              <section className="mt-12">
                <h2 className="mb-6 text-h3">
                  {t.comments} <span className="mono text-muted">{data.commentCount}</span>
                </h2>
                <Comments postId={data.id} />
              </section>
            </>
          );
        }}
      </QueryView>
    </div>
  );
}
