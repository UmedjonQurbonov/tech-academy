import type { BookmarkKind } from '@wta/shared';
import { Icon } from '../../components/ui/icon.tsx';
import { useLocation } from 'react-router';
import { Alert } from '../../components/ui/alert.tsx';
import { Button, ButtonLink } from '../../components/ui/button.tsx';
import { useSession } from '../auth/session.ts';
import { useBookmarkChange, useBookmarks } from './queries.ts';
import { text } from '../../i18n/index.ts';

/** Saves a page for later. Visitors without an account are asked to sign in and come back. */
export function SaveButton({ kind, id }: { kind: BookmarkKind; id: string }) {
  const user = useSession().data?.user;
  const { pathname } = useLocation();
  const bookmarks = useBookmarks(Boolean(user));
  const change = useBookmarkChange(kind, id);

  if (!user) {
    return (
      <ButtonLink to="/login" state={{ from: pathname }} variant="secondary" className="w-full">
        <Icon name="bookmark" className="size-4" />
        {text.saved.signIn}
      </ButtonLink>
    );
  }
  const saved = bookmarks.data?.[kind].some((item) => item.id === id) ?? false;
  return (
    <>
      <Button
        variant="secondary"
        className="w-full"
        aria-pressed={saved}
        disabled={!bookmarks.data}
        pending={change.isPending}
        onClick={() => change.mutate(!saved)}
      >
        {!change.isPending && (
          <Icon
            name={saved ? 'bookmark_fill' : 'bookmark'}
            className={`size-4 ${saved ? 'text-primary' : ''}`}
          />
        )}
        {saved ? text.saved.isSaved : text.saved.save}
      </Button>
      {change.isError && <Alert tone="error">{change.error.message}</Alert>}
    </>
  );
}
