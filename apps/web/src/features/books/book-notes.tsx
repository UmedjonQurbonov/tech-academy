import { zodResolver } from '@hookform/resolvers/zod';
import type { BookDetail, Post } from '@wta/shared';
import { noteInputSchema } from '@wta/shared';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Pagination } from '../../components/shared/pagination.tsx';
import { QueryView } from '../../components/shared/query-view.tsx';
import { Alert } from '../../components/ui/alert.tsx';
import { Badge } from '../../components/ui/badge.tsx';
import { Button, ButtonLink } from '../../components/ui/button.tsx';
import { TextAreaField } from '../../components/ui/field.tsx';
import { Icon } from '../../components/ui/icon.tsx';
import { SelectField } from '../../components/ui/select.tsx';
import { text } from '../../i18n/index.ts';
import { showServerErrors } from '../../lib/form-errors.ts';
import { useSession } from '../auth/session.ts';
import { AuthorLine } from '../community/author-line.tsx';
import { Comments } from '../community/comments.tsx';
import { actionStyle, ContentActions } from '../community/content-actions.tsx';
import { useAddNote, useNotes } from '../community/queries.ts';
import { UserText } from '../community/user-text.tsx';

const t = text.books.book;

/** An empty choice means the whole book. */
const formSchema = z.object({
  body: noteInputSchema.shape.body,
  chapter: z.string().transform((value) => (value ? Number(value) : null)),
});

function NoteForm({ book, onAdded }: { book: BookDetail; onAdded: () => void }) {
  const add = useAddNote(book.id);
  const chapter = book.reading?.chapter ? String(book.reading.chapter) : '';
  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: { body: '', chapter },
  });
  const { errors, isSubmitting } = form.formState;
  const chapters = Array.from({ length: book.chapters }, (_, index) => ({
    value: String(index + 1),
    label: `${t.chapter} ${index + 1}`,
  }));
  return (
    <form
      noValidate
      className="space-y-5 rounded-card border border-line bg-white p-6"
      onSubmit={form.handleSubmit(async (input) => {
        try {
          await add.mutateAsync(input);
          form.reset({ body: '', chapter: form.getValues('chapter') });
          onAdded();
        } catch (error) {
          showServerErrors(form, error);
        }
      })}
    >
      <TextAreaField
        label={t.share}
        hint={t.shareHint}
        error={errors.body?.message}
        {...form.register('body')}
      />
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="w-52">
          <SelectField
            label={t.about_}
            placeholder={t.whole}
            options={chapters}
            error={errors.chapter?.message}
            {...form.register('chapter')}
          />
        </div>
        <Button type="submit" pending={isSubmitting}>
          {t.post}
        </Button>
      </div>
      {errors.root?.message && <Alert tone="error">{errors.root.message}</Alert>}
    </form>
  );
}

function Note({ note }: { note: Post }) {
  const [open, setOpen] = useState(false);
  const { reply, oneReply, manyReplies } = text.community;
  const count = note.commentCount;
  return (
    <li className="py-7">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <AuthorLine author={note.author} createdAt={note.createdAt} />
        {note.chapter && (
          <Badge>
            {t.chapter} {note.chapter}
          </Badge>
        )}
      </div>
      <div className="mt-4 mb-2">
        <UserText>{note.body}</UserText>
      </div>
      <ContentActions kind="posts" item={note}>
        <button
          type="button"
          className={actionStyle}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          <Icon name="forum" className="size-4" />
          {count === 0 ? reply : `${count} ${count === 1 ? oneReply : manyReplies}`}
        </button>
      </ContentActions>
      {open && (
        <div className="mt-5">
          <Comments postId={note.id} />
        </div>
      )}
    </li>
  );
}

function Notes({ book }: { book: BookDetail }) {
  const [page, setPage] = useState(1);
  const notes = useNotes(book.id, page);
  return (
    <>
      <NoteForm book={book} onAdded={() => setPage(1)} />
      <div className="mt-6">
        <QueryView query={notes} lines={5}>
          {(data) =>
            data.total > 0 ? (
              <>
                <ul className="divide-y divide-line">
                  {data.items.map((note) => (
                    <Note key={note.id} note={note} />
                  ))}
                </ul>
                {data.total > data.pageSize && (
                  <Pagination data={data} noun={t.one.toLowerCase()} onPage={setPage} />
                )}
              </>
            ) : (
              <p className="text-muted">
                {t.first}. {t.firstBody}
              </p>
            )
          }
        </QueryView>
      </div>
    </>
  );
}

export function BookNotes({ book }: { book: BookDetail }) {
  const session = useSession();
  const from = { from: `/reading-room/${book.slug}` };
  return (
    <section aria-labelledby="notes-heading" className="min-w-0">
      <div className="mb-6 flex flex-wrap items-baseline justify-between gap-3 border-b border-line pb-4">
        <h2 id="notes-heading" className="text-h3">
          {t.discussion}
        </h2>
        <p className="mono text-muted">
          {book.noteCount} {book.noteCount === 1 ? t.one : t.many}
        </p>
      </div>
      {session.data?.user ? (
        <Notes book={book} />
      ) : (
        session.isSuccess && (
          <div className="rounded-card border border-line bg-white p-6">
            <h3 className="text-h4">{t.membersOnly}</h3>
            <p className="mt-2 mb-5 text-muted">{t.membersOnlyBody}</p>
            <div className="flex flex-wrap gap-3">
              <ButtonLink to="/register" state={from}>
                {text.books.join}
              </ButtonLink>
              <ButtonLink to="/login" state={from} variant="secondary">
                {text.nav.signIn}
              </ButtonLink>
            </div>
          </div>
        )
      )}
    </section>
  );
}
