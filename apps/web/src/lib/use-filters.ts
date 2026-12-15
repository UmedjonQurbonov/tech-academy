import { useSearchParams } from 'react-router';

/** List filters kept in the address, so a filtered list can be shared. */
export function useFilters() {
  const [params, setParams] = useSearchParams();

  /** Any change but the page itself goes back to the first page. */
  function set(name: string, value: string) {
    const next = new URLSearchParams(params);
    if (value) next.set(name, value);
    else next.delete(name);
    if (name !== 'page') next.delete('page');
    setParams(next, { preventScrollReset: name !== 'page' });
  }

  return {
    params,
    set,
    clear: () => setParams({}),
    /** Props that connect a select field to a filter. */
    select: (name: string, fallback = '') => ({
      value: params.get(name) ?? fallback,
      onChange: (event: { target: { value: string } }) => set(name, event.target.value),
    }),
    /** Props for a form with text fields. They apply when it is submitted. */
    form: (...names: string[]) => ({
      // Resets the fields when the address changes, for example with the Back button.
      key: names.map((name) => params.get(name)).join('|'),
      onSubmit: (event: React.SubmitEvent<HTMLFormElement>) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        const next = new URLSearchParams(params);
        next.delete('page');
        for (const name of names) {
          const value = data.get(name);
          if (typeof value === 'string' && value.trim()) next.set(name, value.trim());
          else next.delete(name);
        }
        setParams(next, { preventScrollReset: true });
      },
    }),
  };
}

export type Filters = ReturnType<typeof useFilters>;
