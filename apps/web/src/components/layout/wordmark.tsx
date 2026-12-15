import { Link } from 'react-router';

export function Wordmark() {
  return (
    <Link to="/" className="flex flex-col leading-none">
      <span className="font-serif text-xl font-semibold">Women in Tech</span>
      <span className="mt-1 text-[0.6875rem] font-semibold tracking-[0.28em] uppercase">
        Academy
      </span>
    </Link>
  );
}
