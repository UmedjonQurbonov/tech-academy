import type { PostAuthor } from '@wta/shared';
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { Avatar } from '../../components/ui/avatar.tsx';
import { Badge } from '../../components/ui/badge.tsx';
import { text } from '../../i18n/index.ts';
import { formatDate } from '../../lib/format.ts';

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
