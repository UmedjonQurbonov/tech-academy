import { iconPaths } from './icon-paths.ts';

export type IconName = keyof typeof iconPaths;

/** Decorative: whatever it stands next to or inside of must have words of its own. */
export function Icon({ name, className = 'size-5' }: { name: IconName; className?: string }) {
  return (
    <svg
      viewBox="0 -960 960 960"
      fill="currentColor"
      className={`shrink-0 ${className}`}
      aria-hidden
    >
      <path d={iconPaths[name]} />
    </svg>
  );
}
