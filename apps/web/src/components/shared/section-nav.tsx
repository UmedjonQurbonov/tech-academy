import { NavLink } from 'react-router';

interface SectionNavProps {
  label: string;
  links: { to: string; label: string; end?: boolean }[];
}

/** Tabs below the header. On narrow screens the row scrolls sideways. */
export function SectionNav({ label, links }: SectionNavProps) {
  return (
    <nav aria-label={label} className="overflow-x-auto border-b border-line bg-cream print:hidden">
      <div className="container-page">
        <ul className="flex w-max gap-8 pr-5">
          {links.map(({ to, label: text, end }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={end}
                className="inline-flex min-h-11 items-center border-b-2 border-transparent text-sm font-semibold whitespace-nowrap -outline-offset-2! hover:border-pink aria-[current=page]:border-primary"
              >
                {text}
              </NavLink>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
