import { zodResolver } from '@hookform/resolvers/zod';
import type { Post } from '@wta/shared';
import { POST_TOPICS, postInputSchema } from '@wta/shared';
import { useForm } from 'react-hook-form';
import { useLocation, useNavigate, useParams } from 'react-router';
import { z } from 'zod';
import { usePost } from '@/entities/post';
import { isNotFound } from '@/shared/api';
import { text } from '@/shared/i18n';
import { listError, showServerErrors, useUnsavedWarning } from '@/shared/lib';
import {
  Alert,
  Button,
  Card,
  NotFoundPage,
  PageHeader,
  PageMeta,
  QueryView,
  SelectField,
  TextAreaField,
  TextField,
  TextLink,
} from '@/shared/ui';
import { useSavePost } from '../api/queries.ts';

const t = text.community;
const boards = POST_TOPICS.map((value) => ({ value, label: t.topics[value].name }));

/** The tags are one text field. The API takes a list. */
const formSchema = postInputSchema.extend({
  tags: z
    .string()
    .transform((tags) => tags.split(','))
    .pipe(postInputSchema.shape.tags),
});

function PostForm({ post, topic }: { post?: Post; topic?: string | null }) {
  const navigate = useNavigate();
  const save = useSavePost(post?.id);
  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      topic: post?.topic ?? POST_TOPICS.find((value) => value === topic) ?? POST_TOPICS[0],
      title: post?.title ?? '',
      body: post?.body ?? '',
      tags: post?.tags.join(', ') ?? '',
    },
  });
  const { errors, isDirty, isSubmitting } = form.formState;
  const { warning, allowLeaving } = useUnsavedWarning(isDirty);
  return (
    <form
      noValidate
      className="space-y-6"
      onSubmit={form.handleSubmit(async (input) => {
        try {
          const { id } = await save.mutateAsync(input);
          allowLeaving();
          await navigate(`/community/posts/${id}`, { replace: true });
        } catch (error) {
          showServerErrors(form, error);
        }
      })}
    >
      <SelectField
        label={t.boards}
        options={boards}
        error={errors.topic?.message}
        {...form.register('topic')}
      />
      <TextField label={t.form.title} error={errors.title?.message} {...form.register('title')} />
      <TextAreaField
        label={t.form.body}
        hint={t.form.bodyHint}
        rows={9}
        error={errors.body?.message}
        {...form.register('body')}
      />
      <TextField
        label={t.form.tags}
        hint={t.form.tagsHint}
        autoComplete="off"
        error={listError(errors.tags)}
        {...form.register('tags')}
      />
      {errors.root?.message && <Alert tone="error">{errors.root.message}</Alert>}
      <Button type="submit" pending={isSubmitting}>
        {post ? t.form.save : t.form.publish}
      </Button>
      {warning}
    </form>
  );
}

export function NewPostPage() {
  const state = useLocation().state as { topic?: string | null } | null;
  return (
    <div className="container-page max-w-3xl py-12">
      <PageMeta title={t.form.newTitle} />
      <p className="mb-5 text-sm">
        <TextLink to="/community">{t.back}</TextLink>
      </p>
      <PageHeader title={t.form.newTitle}>{t.form.intro}</PageHeader>
      <Card>
        <PostForm topic={state?.topic} />
      </Card>
    </div>
  );
}

export function EditPostPage() {
  const { postId = '' } = useParams();
  const post = usePost(postId);
  if (isNotFound(post.error) || (post.data && !(post.data.isMine && post.data.topic))) {
    return <NotFoundPage />;
  }
  return (
    <div className="container-page max-w-3xl py-12">
      <PageMeta title={t.form.editTitle} />
      <p className="mb-5 text-sm">
        <TextLink to={`/community/posts/${postId}`}>{post.data?.title ?? t.back}</TextLink>
      </p>
      <PageHeader title={t.form.editTitle}>{t.form.intro}</PageHeader>
      <Card>
        <QueryView query={post} lines={8}>
          {(data) => <PostForm post={data} />}
        </QueryView>
      </Card>
    </div>
  );
}
