const date = new Intl.DateTimeFormat('en', { dateStyle: 'long' });

export const formatDate = (iso: string) => date.format(new Date(iso));

export const formatRole = (value: string) => value.charAt(0) + value.slice(1).toLowerCase();
