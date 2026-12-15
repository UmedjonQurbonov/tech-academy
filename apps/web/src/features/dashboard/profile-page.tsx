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
        label="Your name"
        autoComplete="name"
        error={errors.displayName?.message}
        {...form.register('displayName')}
      />
      <TextAreaField
        label="About you"
        hint={`Optional, up to ${BIO_MAX} characters. Only you can see it.`}
        error={errors.bio?.message}
        {...form.register('bio')}
      />
      {errors.root?.message && <Alert tone="error">{errors.root.message}</Alert>}
      {update.isSuccess && !isDirty && <Alert tone="success">Your profile is saved.</Alert>}
      <Button type="submit" pending={isSubmitting}>
        Save profile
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
        label="What you do"
        hint="For example: Product designer, 8 years in education."
        error={errors.headline?.message}
        {...form.register('headline')}
      />
      <TextAreaField
        label="A few words to your students"
        hint={`Up to ${BIO_MAX} characters.`}
        error={errors.teacherBio?.message}
        {...form.register('teacherBio')}
      />
      {errors.root?.message && <Alert tone="error">{errors.root.message}</Alert>}
      {update.isSuccess && !isDirty && <Alert tone="success">Students can see it now.</Alert>}
      <Button type="submit" pending={isSubmitting}>
        Save for students
      </Button>
    </form>
  );
}

export function ProfilePage() {
  const user = useSession().data?.user;
  if (!user) return null;
  return (
    <div className="container-page py-12">
      <PageMeta title="Profile" />
      <PageHeader title="Your profile">Tell us what to call you and what interests you.</PageHeader>
      <Card className="max-w-2xl">
        <ProfileForm user={user} />
      </Card>
      {(user.role === 'TEACHER' || user.role === 'ADMIN') && (
        <Card className="mt-8 max-w-2xl" aria-labelledby="teacher-heading">
          <h2 id="teacher-heading" className="text-h3">
            On the pages of your courses
          </h2>
          <p className="mt-2 mb-6 text-sm text-muted">
            Your name and these lines are public. Both are optional.
          </p>
          <TeacherForm user={user} />
        </Card>
      )}
    </div>
  );
}
