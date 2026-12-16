import { zodResolver } from '@hookform/resolvers/zod';
import type { BookInput } from '@wta/shared';
import { BOOK_CATEGORIES, BOOK_COVERS, bookInputSchema } from '@wta/shared';
import { useForm, useWatch } from 'react-hook-form';
import { z } from 'zod';
import { Alert } from '../../components/ui/alert.tsx';
import { Button } from '../../components/ui/button.tsx';
import { TextAreaField, TextField } from '../../components/ui/field.tsx';
import { SelectField } from '../../components/ui/select.tsx';
import { text } from '../../i18n/index.ts';
import { listError } from '../../lib/form-errors.ts';
import { toOptions } from '../../lib/format.ts';
import { BookCover } from '../books/book-cover.tsx';
import type { SaveProps } from './use-save.ts';
import { useSave } from './use-save.ts';

/** Text fields for what the API takes as a list and a number. */
const formSchema = bookInputSchema.extend({
  topics: z
    .string()
    .transform((value) => value.split('\n').filter((line) => line.trim()))
    .pipe(bookInputSchema.shape.topics),
  chapters: z
    .string()
    .transform((value) => (value.trim() ? Number(value) : Number.NaN))
    .pipe(bookInputSchema.shape.chapters),
});

const categories = BOOK_CATEGORIES.map((value) => ({
  value,
  label: text.books.categories[value],
}));

export function BookForm<T>({
  book,
  submitLabel,
  ...handlers
}: SaveProps<BookInput, T> & { book?: BookInput }) {
  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: book?.title ?? '',
      author: book?.author ?? '',
      category: book?.category ?? 'FICTION',
      cover: book?.cover ?? 'INK',
      summary: book?.summary ?? '',
      description: book?.description ?? '',
      aboutAuthor: book?.aboutAuthor ?? '',
      topics: book?.topics.join('\n') ?? '',
      chapters: book?.chapters.toString() ?? '',
    },
  });
  const { errors, isSubmitting } = form.formState;
  const { save, saved, warning } = useSave(form, handlers);
  const [title, author, category, cover] = useWatch({
    control: form.control,
    name: ['title', 'author', 'category', 'cover'],
  });

  return (
    <form noValidate className="space-y-6" onSubmit={form.handleSubmit(save)}>
      <TextField label="Title" error={errors.title?.message} {...form.register('title')} />
      <TextField
        label="Author"
        autoComplete="off"
        error={errors.author?.message}
        {...form.register('author')}
      />
      <div className="flex gap-6 max-sm:flex-col">
        <BookCover size="medium" book={{ title, author, category, cover }} />
        <div className="flex-1 space-y-6">
          <SelectField
            label="Category"
            options={categories}
            error={errors.category?.message}
            {...form.register('category')}
          />
          <SelectField
            label="Cover colour"
            hint="The site draws the cover, because real ones are under copyright."
            options={toOptions(BOOK_COVERS)}
            error={errors.cover?.message}
            {...form.register('cover')}
          />
        </div>
      </div>
      <TextField
        label="Chapters"
        hint="If the book has no chapters, count its parts. Readers mark how far they are."
        type="number"
        min={1}
        error={errors.chapters?.message}
        {...form.register('chapters')}
      />
      <TextAreaField
        label="Summary"
        hint="One or two sentences for the library."
        rows={2}
        error={errors.summary?.message}
        {...form.register('summary')}
      />
      <TextAreaField
        label="About the book"
        hint="Markdown works here. Use your own words: the texts of a book are under copyright. Needed for publishing."
        rows={8}
        error={errors.description?.message}
        {...form.register('description')}
      />
      <TextAreaField
        label="About the author"
        rows={3}
        error={errors.aboutAuthor?.message}
        {...form.register('aboutAuthor')}
      />
      <TextAreaField
        label="Questions to talk about"
        hint="One per line."
        rows={4}
        error={listError(errors.topics)}
        {...form.register('topics')}
      />
      {errors.root?.message && <Alert tone="error">{errors.root.message}</Alert>}
      {saved && <Alert tone="success">The book is saved.</Alert>}
      <Button type="submit" pending={isSubmitting}>
        {submitLabel}
      </Button>
      {warning}
    </form>
  );
}
