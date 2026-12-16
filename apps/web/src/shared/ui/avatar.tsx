const sizes = {
  sm: 'size-8 text-xs',
  md: 'size-10 text-sm',
  lg: 'size-16 text-h5',
};

/** A circle with initials. Decorative: the name itself always stands next to it. */
export function Avatar({ name, size = 'md' }: { name: string; size?: keyof typeof sizes }) {
  const words = name.trim().split(/\s+/);
  const initials = [words[0], words.length > 1 ? words.at(-1) : '']
    .map((word) => [...(word ?? '')][0] ?? '')
    .join('');
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full border border-line bg-lilac font-semibold text-ink uppercase ${sizes[size]}`}
      aria-hidden
    >
      {initials}
    </span>
  );
}
