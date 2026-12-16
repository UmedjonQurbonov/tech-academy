import { zodResolver } from '@hookform/resolvers/zod';
import type { SessionUser, TeacherProfileInput, UpdateProfileInput } from '@wta/shared';
import { BIO_MAX, teacherProfileSchema, updateProfileSchema } from '@wta/shared';
import { useForm } from 'react-hook-form';
import { PageHeader, PageMeta } from '../../components/shared/page.tsx';
import { Alert } from '../../components/ui/alert.tsx';
import { Button } from '../../components/ui/button.tsx';
import { Card } from '../../components/ui/card.tsx';
import { TextAreaField, TextField } from '../../components/ui/field.tsx';
import { showServerErrors } from '../../lib/form-errors.ts';
import { useSession, useSessionMutation } from '../auth/session.ts';
import { text } from '../../i18n/index.ts';

const t = text.profile;

function ProfileForm({ user }: { user: SessionUser }) {
  const update = useSessionMutation<UpdateProfileInput>('PATCH', '/me/profile');
  const form = useForm({
    resolver: zodResolver(updateProfileSchema),
    defaultValues: { displayName: user.displayName, bio: user.bio },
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
      <TextField
        label={text.auth.name}
        autoComplete="name"
        error={errors.displayName?.message}
        {...form.register('displayName')}
      />
      <TextAreaField
        label={t.about}
        hint={t.aboutHint(BIO_MAX)}
        error={errors.bio?.message}
        {...form.register('bio')}
      />
      {errors.root?.message && <Alert tone="error">{errors.root.message}</Alert>}
      {update.isSuccess && !isDirty && <Alert tone="success">{t.saved}</Alert>}
      <Button type="submit" pending={isSubmitting}>
        {t.save}
      </Button>
    </form>
  );
}

function TeacherForm({ user }: { user: SessionUser }) {
  const update = useSessionMutation<TeacherProfileInput>('PATCH', '/me/teacher-profile');
  const form = useForm({
    resolver: zodResolver(teacherProfileSchema),
    defaultValues: { headline: user.headline, teacherBio: user.teacherBio },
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
      <TextField
        label={t.teacher.headline}
        hint={t.teacher.headlineHint}
        error={errors.headline?.message}
        {...form.register('headline')}
      />
      <TextAreaField
        label={t.teacher.bio}
        hint={t.teacher.bioHint(BIO_MAX)}
        error={errors.teacherBio?.message}
        {...form.register('teacherBio')}
      />
      {errors.root?.message && <Alert tone="error">{errors.root.message}</Alert>}
      {update.isSuccess && !isDirty && <Alert tone="success">{t.teacher.saved}</Alert>}
      <Button type="submit" pending={isSubmitting}>
        {t.teacher.save}
      </Button>
    </form>
  );
}

export function ProfilePage() {
  const user = useSession().data?.user;
  if (!user) return null;
  return (
    <div className="container-page py-12">
      <PageMeta title={t.tab} />
      <PageHeader title={t.title}>{t.lead}</PageHeader>
      <Card className="max-w-2xl">
        <ProfileForm user={user} />
      </Card>
      {(user.role === 'TEACHER' || user.role === 'ADMIN') && (
        <Card className="mt-8 max-w-2xl" aria-labelledby="teacher-heading">
          <h2 id="teacher-heading" className="text-h3">
            {t.teacher.title}
          </h2>
          <p className="mt-2 mb-6 text-sm text-muted">{t.teacher.lead}</p>
          <TeacherForm user={user} />
        </Card>
      )}
    </div>
  );
}
