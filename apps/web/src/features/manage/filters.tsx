import type { ReactNode } from 'react';
import { Button } from '../../components/ui/button.tsx';
import { TextField } from '../../components/ui/field.tsx';
import type { Filters } from '../../lib/use-filters.ts';

interface FilterBarProps {
  filters: Filters;
  searchLabel: string;
  children: ReactNode;
}

export function FilterBar({ filters, searchLabel, children }: FilterBarProps) {
  const { key, ...form } = filters.form('search');
  return (
    <search className="mb-6 flex flex-wrap items-end gap-4">
      <form key={key} {...form} className="flex min-w-64 flex-1 items-end gap-3">
        <div className="flex-1">
          <TextField
            label={searchLabel}
            name="search"
            type="search"
            maxLength={100}
            defaultValue={filters.params.get('search') ?? ''}
          />
        </div>
        <Button type="submit" variant="secondary" className="min-h-12">
          Search
        </Button>
      </form>
      {children}
    </search>
  );
}
