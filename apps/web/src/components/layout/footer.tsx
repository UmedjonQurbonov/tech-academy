import { Link } from 'react-router';
import { Wordmark } from './wordmark.tsx';

const links = [
  ['/about', 'Academy'],
  ['/discover', 'Discover yourself'],
  ['/paths', 'Career paths'],
  ['/courses', 'Courses'],
  ['/events', 'Events'],
  ['/career-center', 'Career Center'],
  ['/privacy', 'Privacy Policy'],
  ['/terms', 'Terms of Service'],
] as const;

export function Footer() {
  return (
    <footer className="on-dark mt-auto border-t border-violet bg-plum text-lavender">
      <div className="container-page flex flex-col justify-between gap-x-16 gap-y-8 py-12 md:flex-row">
        <div className="shrink-0">
          <Wordmark />
          <p className="mt-5 text-sm">Your Potential. Your Path. Your Future.</p>
        </div>
        <nav aria-label="Footer">
          <ul className="flex flex-wrap gap-x-7 gap-y-1">
            {links.map(([to, label]) => (
              <li key={to}>
                <Link
                  to={to}
                  className="inline-flex min-h-11 items-center text-sm underline-offset-4 hover:underline"
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  );
}
