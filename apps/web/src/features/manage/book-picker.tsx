import type { ManagedBookListItem } from '@wta/shared';
import type { IconName } from '../../components/ui/icon.tsx';
import { Icon } from '../../components/ui/icon.tsx';
import { SelectField } from '../../components/ui/select.tsx';

interface BookPickerProps {
  books: ManagedBookListItem[];
  value: string[];
  onChange: (ids: string[]) => void;
}

/** The books of a reading list in their order, and a field to add one more. */
export function BookPicker({ books, value, onChange }: BookPickerProps) {
  const free = books.filter(({ id, status }) => status === 'PUBLISHED' && !value.includes(id));
  const move = (index: number, by: -1 | 1) => {
    const next = [...value];
    next.splice(index + by, 0, ...next.splice(index, 1));
    onChange(next);
  };
  return (
    <fieldset>
      <legend className="mb-3 text-sm font-semibold">Books in order</legend>
      <ol className="mb-4 divide-y divide-line border-y border-line">
        {value.map((id, index) => {
          const book = books.find((item) => item.id === id);
          const title = book?.title ?? 'Unknown book';
          const actions: [IconName, string, boolean, () => void][] = [
            ['arrow_upward', 'Move up', index === 0, () => move(index, -1)],
            ['arrow_downward', 'Move down', index === value.length - 1, () => move(index, 1)],
            ['delete', 'Remove', false, () => onChange(value.filter((item) => item !== id))],
          ];
          return (
            <li key={id} className="flex items-center gap-2 py-2">
              <span className="flex-1 font-medium">
                {title}
                {book?.status === 'ARCHIVED' && (
                  <span className="text-sm text-muted"> (archived, not shown)</span>
                )}
              </span>
              {actions.map(([icon, label, disabled, act]) => (
                <button
                  key={icon}
                  type="button"
                  aria-label={`${label}: ${title}`}
                  disabled={disabled}
                  onClick={act}
                  className="flex size-11 cursor-pointer items-center justify-center rounded-control text-muted hover:text-ink disabled:cursor-default disabled:opacity-40"
                >
                  <Icon name={icon} className="size-4" />
                </button>
              ))}
            </li>
          );
        })}
        {value.length === 0 && <li className="py-3 text-sm text-muted">No books yet.</li>}
      </ol>
      <SelectField
        label="Add a book"
        placeholder="Choose a book"
        options={free.map(({ id, title }) => ({ value: id, label: title }))}
        value=""
        onChange={(event) => {
          if (event.target.value) onChange([...value, event.target.value]);
        }}
      />
    </fieldset>
  );
}
