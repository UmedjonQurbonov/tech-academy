import { zodResolver } from '@hookform/resolvers/zod';
import { commentInputSchema } from '@wta/shared';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Pagination } from '../../components/shared/pagination.tsx';
import { QueryView } from '../../components/shared/query-view.tsx';
import { Alert } from '../../components/ui/alert.tsx';
import { Button } from '../../components/ui/button.tsx';
import { TextAreaField } from '../../components/ui/field.tsx';
import { text } from '../../i18n/index.ts';
import { showServerErrors } from '../../lib/form-errors.ts';
import { AuthorLine } from './author-line.tsx';
import { ContentActions } from './content-actions.tsx';
import { COMMENTS_PER_PAGE, useAddComment, useComments } from './queries.ts';
import { UserText } from './user-text.tsx';

const t = text.community;

function CommentForm({ postId, onAdded }: { postId: string; onAdded: () => void }) {
  const add = useAddComment(postId);
  const form = useForm({
    resolver: zodResolver(commentInputSchema),
    defaultValues: { body: '' },
  });
  const { errors, isSubmitting } = form.formState;
  return (
    <form
      noValidate
      className="space-y-4"
      onSubmit={form.handleSubmit(async (input) => {
        try {
          await add.mutateAsync(input);
          form.reset();
          onAdded();
        } catch (error) {
          showServerErrors(form, error);
        }
      })}
    >
      <TextAreaField
        label={t.comment}
        rows={3}
        error={errors.body?.message}
        {...form.register('body')}
      />
      {errors.root?.message && <Alert tone="error">{errors.root.message}</Alert>}
      <Button type="submit" pending={isSubmitting}>
        {t.send}
      </Button>
    </form>
  );
}

/** The comments below a post or a note, the oldest first, with the form after them. */
export function Comments({ postId }: { postId: string }) {
  const [page, setPage] = useState(1);
  const comments = useComments(postId, page);
  const total = comments.data?.total ?? 0;
  return (
    <div className="space-y-8">
      <QueryView query={comments} lines={3}>
        {(data) =>
          data.total === 0 ? (
            <p className="text-muted">{t.noComments}</p>
          ) : (
            <div>
              <ul className="space-y-6">
                {data.items.map((comment) => (
                  <li key={comment.id} className="border-l-2 border-primary bg-cream py-4 pl-5">
                    <AuthorLine author={comment.author} createdAt={comment.createdAt} />
                    <div className="mt-3 mb-1 pr-4">
                      <UserText>{comment.body}</UserText>
                    </div>
                    <ContentActions kind="comments" item={comment} />
                  </li>
                ))}
              </ul>
              {data.total > data.pageSize && (
                <Pagination data={data} noun={text.common.units.comment} onPage={setPage} />
              )}
            </div>
          )
        }
      </QueryView>
      <CommentForm
        postId={postId}
        // The new comment is the last one.
        onAdded={() => setPage(Math.ceil((total + 1) / COMMENTS_PER_PAGE))}
      />
    </div>
  );
}
