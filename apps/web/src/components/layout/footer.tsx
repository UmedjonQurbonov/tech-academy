import { Link } from 'react-router';
import { text } from '../../i18n/index.ts';

// The layout also has contacts and social links. They wait for real addresses (docs/design.md).
const groups = [
  {
    title: text.footer.platform,
    links: [
      ['/paths', text.nav.paths],
      ['/courses', text.nav.courses],
      ['/discover', text.nav.discover],
      ['/mentor', text.footer.mentor],
    ],
  },
  {
    title: text.footer.community,
    links: [
      ['/reading-room', text.books.name],
      ['/community', text.footer.community],
      ['/events', text.footer.events],
      ['/career-center', text.footer.careerCenter],
      ['/about', text.footer.about],
    ],
  },
] as const;

const legal = [
  ['/privacy', text.footer.privacy],
  ['/terms', text.footer.terms],
] as const;

const link =
  'inline-flex min-h-11 items-center text-sm text-lilac-text underline-offset-4 hover:text-white hover:underline';

export function Footer() {
  return (
    <footer className="print:hidden on-dark bg-ink text-lilac-text">
      <div className="container-page pt-16">
        <div className="grid gap-12 pb-12 sm:grid-cols-2 lg:grid-cols-[minmax(0,2fr)_1fr_1fr]">
          <div className="sm:col-span-2 lg:col-span-1">
            <p className="flex flex-wrap items-baseline gap-x-4 text-white">
              <span className="font-serif text-h3 tracking-[-0.7px]">WIT.</span>
              <span className="eyebrow text-lilac-text">{text.footer.name}</span>
            </p>
            <p className="mt-5 max-w-md text-sm">{text.footer.mission}</p>
            <p className="mt-5 font-serif text-white italic">{text.footer.motto}</p>
          </div>
          {groups.map(({ title, links }) => (
            <nav key={title} aria-label={title}>
              <p className="eyebrow mb-3 text-white">{title}</p>
              <ul>
                {links.map(([to, label]) => (
                  <li key={to}>
                    <Link to={to} className={link}>
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="flex flex-col justify-between gap-x-8 gap-y-2 border-t border-line-dark py-6 sm:flex-row sm:items-center">
          <p className="text-sm">
            © {new Date().getFullYear()} {text.footer.rights}
          </p>
          <ul className="flex flex-wrap gap-x-6">
            {legal.map(([to, label]) => (
              <li key={to}>
                <Link to={to} className={link}>
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
