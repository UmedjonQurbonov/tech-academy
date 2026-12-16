/** An empty part, such as a schedule that nobody entered, leaves no gap. */
const join =
  (separator: string) =>
  (...parts: string[]) =>
    parts.filter(Boolean).join(separator);

export const paragraphs = join('\n\n');
export const lines = join('\n');
