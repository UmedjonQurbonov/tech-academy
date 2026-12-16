import type { Post } from '@wta/shared';
import { Link } from 'react-router';
import { Badge } from '../../components/ui/badge.tsx';
import { text } from '../../i18n/index.ts';
import { countOf } from '../../lib/format.ts';
import { AuthorLine } from './author-line.tsx';

const t = text.community;

/** Where a post belongs: its board, or the book and the chapter of a note. */
export function PostPlace({ post }: { post: Post }) {
  if (post.topic) return <Badge>{t.topics[post.topic].name}</Badge>;
  return (
    <Badge tone="muted">
      {[post.book?.title, post.chapter && `${text.books.book.chapter} ${post.chapter}`]
        .filter(Boolean)
        .join(' • ')}
    </Badge>
  );
}

export const PostList = ({ posts }: { posts: Post[] }) => (
  <ul className="space-y-5">
    {posts.map((post) => (
      <li
        key={post.id}
        className="group relative rounded-card border border-line bg-white p-6 transition-colors hover:border-primary"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <AuthorLine author={{ ...post.author, id: null }} createdAt={post.createdAt} />
          <PostPlace post={post} />
        </div>
        <h3 className="mt-4 text-h4 wrap-anywhere group-hover:text-primary">
          <Link to={`/community/posts/${post.id}`} className="after:absolute after:inset-0">
            {post.title || post.body.slice(0, 80)}
          </Link>
        </h3>
        {post.title && (
          <p className="mt-2 line-clamp-3 whitespace-pre-line wrap-anywhere text-muted">
            {post.body}
          </p>
        )}
        <p className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
          <span>{countOf(post.commentCount, text.common.units.comment)}</span>
          <span>{countOf(post.likeCount, text.common.units.like)}</span>
          {post.tags.map((tag) => (
            <span key={tag} className="wrap-anywhere text-primary">
              #{tag}
            </span>
          ))}
        </p>
      </li>
    ))}
  </ul>
);
