import type { ReactNode } from 'react';
import { useSearchParams } from 'react-router';
import { Button } from '../../components/ui/button.tsx';
import { TextField } from '../../components/ui/field.tsx';

/** List filters kept in the address. Any change goes back to the first page. */
export function useFilters() {
  const [params, setParams] = useSearchParams();
  return {
    params,
    set(name: string, value: string) {
      const next = new URLSearchParams(params);
      if (value) next.set(name, value);
      else next.delete(name);
      if (name !== 'page') next.delete('page');
      setParams(next);
    },
  };
}

interface FilterBarProps {
  filters: ReturnType<typeof useFilters>;
  searchLabel: string;
  children: ReactNode;
}

export function FilterBar({ filters, searchLabel, children }: FilterBarProps) {
  const search = filters.params.get('search') ?? '';
  return (
    <search className="mb-6 flex flex-wrap items-end gap-4">
      <form
        key={search}
        className="flex min-w-64 flex-1 items-end gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          const value = new FormData(event.currentTarget).get('search');
          filters.set('search', typeof value === 'string' ? value.trim() : '');
        }}
      >
        <div className="flex-1">
          <TextField
            label={searchLabel}
            name="search"
            type="search"
            maxLength={100}
            defaultValue={search}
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
