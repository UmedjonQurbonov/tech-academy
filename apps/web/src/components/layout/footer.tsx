import { Wordmark } from './wordmark.tsx';

export function Footer() {
  return (
    <footer className="on-dark mt-auto bg-plum text-lavender">
      <div className="container-page flex flex-col justify-between gap-6 py-10 sm:flex-row sm:items-end">
        <Wordmark />
        <p className="text-sm">Your Potential. Your Path. Your Future.</p>
      </div>
    </footer>
  );
}
