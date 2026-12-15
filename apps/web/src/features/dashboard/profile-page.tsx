import { zodResolver } from '@hookform/resolvers/zod';
import type { SessionUser, UpdateProfileInput } from '@wta/shared';
import { BIO_MAX, updateProfileSchema } from '@wta/shared';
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
      {errors.root?.message && <Alert tone="error">{errors.root.message}</Alert>}
      {update.isSuccess && !isDirty && <Alert tone="success">Your profile is saved.</Alert>}
      <TextField
        label="Your name"
        autoComplete="name"
        error={errors.displayName?.message}
        {...form.register('displayName')}
      />
      <TextAreaField
        label="About you"
        hint={`Optional, up to ${BIO_MAX} characters. Only you can see it for now.`}
        error={errors.bio?.message}
        {...form.register('bio')}
      />
      <Button type="submit" pending={isSubmitting}>
        Save profile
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
    </div>
  );
}
