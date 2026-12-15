/** Midnight UTC, which is how PostgreSQL dates arrive here. */
export const today = () => new Date(new Date().toISOString().slice(0, 10));

/** "2026-03-29" */
export const toDay = (date: Date) => date.toISOString().slice(0, 10);
