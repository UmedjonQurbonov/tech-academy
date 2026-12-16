import type { PostAuthor } from '@wta/shared';
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { text } from '@/shared/i18n';
import { formatDate } from '@/shared/lib';
import { Avatar, Badge } from '@/shared/ui';

interface AuthorLineProps {
  author: PostAuthor;
  createdAt: string;
  /** Further facts after the date. */
  children?: ReactNode;
}

export function AuthorLine({ author, createdAt, children }: AuthorLineProps) {
  const role = text.community.roles[author.role];
  return (
    <div className="flex items-center gap-3">
      <Avatar name={author.name} />
      <div className="min-w-0 text-sm">
        <p className="flex flex-wrap items-center gap-x-2 font-semibold wrap-anywhere">
          {author.id ? (
            <Link
              to={`/community/members/${author.id}`}
              className="underline-offset-4 hover:text-primary hover:underline"
            >
              {author.name}
            </Link>
          ) : (
            author.name
          )}
          {role && <Badge>{role}</Badge>}
        </p>
        <p className="text-muted">
          <time dateTime={createdAt}>{formatDate(createdAt)}</time>
          {children}
        </p>
      </div>
    </div>
  );
}
