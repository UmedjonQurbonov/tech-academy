/** Brand artwork in place of photos. The same course always gets the same picture. */
const palettes = [
  ['fill-lavender', 'fill-rose', 'fill-plum'],
  ['fill-plum', 'fill-violet', 'fill-lavender'],
  ['fill-violet', 'fill-lavender', 'fill-plum'],
  ['fill-rose', 'fill-lavender', 'fill-violet'],
] as const;

const shapes = [
  // Doorway
  (a: string, b: string) => (
    <>
      <path d="M100 180V100a60 60 0 0 1 120 0v80Z" className={a} />
      <path d="M134 180v-72a26 26 0 0 1 52 0v72Z" className={b} />
    </>
  ),
  // Steps
  (a: string, b: string) => (
    <>
      <path d="M50 180v-44h60V98h60V60h100v120Z" className={a} />
      <circle cx="80" cy="66" r="24" className={b} />
    </>
  ),
  // Horizon
  (a: string, b: string) => (
    <>
      <circle cx="160" cy="112" r="62" className={a} />
      <path d="M0 180v-58h320v58Z" className={b} />
    </>
  ),
  // Meeting circles
  (a: string, b: string) => (
    <>
      <circle cx="124" cy="90" r="52" className={a} />
      <circle cx="202" cy="90" r="52" className={b} />
    </>
  ),
];

export function CourseCover({ seed, className = '' }: { seed: string; className?: string }) {
  let hash = 7;
  for (const char of seed) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  const [background, a, b] = palettes[hash % 4] ?? palettes[0];
  const shape = shapes[(hash >>> 4) % 4] ?? shapes[0];
  return (
    <svg
      viewBox="0 0 320 180"
      preserveAspectRatio="xMidYMid slice"
      className={className}
      aria-hidden
    >
      <rect width="320" height="180" className={background} />
      {shape?.(a, b)}
    </svg>
  );
}
