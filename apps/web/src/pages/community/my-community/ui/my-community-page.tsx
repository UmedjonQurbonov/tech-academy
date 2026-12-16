import { zodResolver } from '@hookform/resolvers/zod';
import type { CommunityProfileInput, SessionUser } from '@wta/shared';
import { communityProfileSchema } from '@wta/shared';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { PostList } from '@/entities/post';
import { useSession, useSessionMutation } from '@/entities/session';
import { text } from '@/shared/i18n';
import { showServerErrors } from '@/shared/lib';
import {
  Alert,
  Button,
  ButtonLink,
  Card,
  CheckboxField,
  EmptyState,
  PageHeader,
  PageMeta,
  Pagination,
  QueryView,
  TextAreaField,
  TextLink,
} from '@/shared/ui';
import { useMyPosts } from '../api/queries.ts';

const t = text.community.mine;

function ProfileForm({ user }: { user: SessionUser }) {
  const update = useSessionMutation<CommunityProfileInput>('PATCH', '/me/community-profile');
  const form = useForm({
    resolver: zodResolver(communityProfileSchema),
    defaultValues: { isPublic: user.isPublic, about: user.about },
  });
  const { errors, isDirty, isSubmitting } = form.formState;
  return (
    <form
      noValidate
      className="space-y-6"
      onSubmit={form.handleSubmit(async (values) => {
        try {
          await update.mutateAsync(values);
          form.reset(values);
        } catch (error) {
          showServerErrors(form, error);
        }
      })}
    >
      <CheckboxField label={t.isPublic} hint={t.isPublicHint} {...form.register('isPublic')} />
      <TextAreaField
        label={t.about}
        hint={t.aboutHint}
        rows={3}
        error={errors.about?.message}
        {...form.register('about')}
      />
      {errors.root?.message && <Alert tone="error">{errors.root.message}</Alert>}
      {update.isSuccess && !isDirty && <Alert tone="success">{t.saved}</Alert>}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <Button type="submit" pending={isSubmitting}>
          {t.save}
        </Button>
        <TextLink to={`/community/members/${user.id}`}>{t.view}</TextLink>
      </div>
    </form>
  );
}

export function MyCommunityPage() {
  const user = useSession().data?.user;
  const [page, setPage] = useState(1);
  const posts = useMyPosts(page);
  if (!user) return null;
  return (
    <div className="container-page py-12">
      <PageMeta title={t.title} />
      <PageHeader title={t.title}>{t.lead}</PageHeader>
      <div className="grid items-start gap-x-8 gap-y-12 lg:grid-cols-[800fr_384fr]">
        <section className="min-w-0">
          <h2 className="mb-6 text-h3">{t.posts}</h2>
          <QueryView query={posts} lines={6}>
            {(data) =>
              data.total > 0 ? (
                <>
                  <PostList posts={data.items} />
                  <Pagination data={data} noun={text.common.units.post} onPage={setPage} />
                </>
              ) : (
                <EmptyState title={t.none}>
                  <p>{t.noneBody}</p>
                  <div className="flex flex-wrap justify-center gap-3">
                    <ButtonLink to="/community">{t.open}</ButtonLink>
                    <ButtonLink to="/reading-room" variant="secondary">
                      {text.books.name}
                    </ButtonLink>
                  </div>
                </EmptyState>
              )
            }
          </QueryView>
        </section>
        <Card aria-labelledby="community-page-heading">
          <h2 id="community-page-heading" className="text-h4">
            {t.profile}
          </h2>
          <p className="mt-2 mb-6 text-sm text-muted">{t.profileBody}</p>
          <ProfileForm user={user} />
        </Card>
      </div>
    </div>
  );
}
