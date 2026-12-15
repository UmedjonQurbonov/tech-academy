import { PageMeta } from '../../components/shared/page.tsx';
import { ButtonLink } from '../../components/ui/button.tsx';
import { useSession } from '../auth/session.ts';

const principles = [
  {
    title: 'Start from your strengths',
    text: 'We look at what you enjoy and how you like to work, and never tell you what you cannot do.',
  },
  {
    title: 'Technology is more than code',
    text: 'Design, analytics, product, communication and project work belong here as much as programming.',
  },
  {
    title: 'You choose the pace',
    text: 'Change direction, pause or go deeper. Suggestions come with reasons, and the decision is yours.',
  },
];

/** Nested doorways in the brand colours: several paths, one way forward. */
function PathsIllustration() {
  return (
    <svg viewBox="0 0 400 480" className="mx-auto w-full max-w-sm lg:max-w-none" aria-hidden>
      <path d="M0 480V200a200 200 0 0 1 400 0v280Z" className="fill-lavender" />
      <path d="M64 480V224a136 136 0 0 1 272 0v256Z" className="fill-rose" />
      <path d="M120 480V248a80 80 0 0 1 160 0v232Z" className="fill-violet" />
      <path d="M164 480V276a36 36 0 0 1 72 0v204Z" className="fill-plum" />
      <circle cx="200" cy="276" r="11" className="fill-cream" />
    </svg>
  );
}

export function HomePage() {
  const signedIn = Boolean(useSession().data?.user);
  return (
    <>
      <PageMeta
        title="Your Potential. Your Path. Your Future"
        description="An academy that helps women explore their strengths, choose a digital career path and learn at their own pace."
      />
      <section className="container-page grid items-center gap-12 py-14 lg:grid-cols-[1.35fr_1fr] lg:gap-20 lg:py-24">
        <div>
          <h1 className="text-5xl font-medium sm:text-6xl xl:text-7xl">
            <span className="block">Your Potential.</span>
            <span className="block">Your Path.</span>
            <span className="block text-violet italic">Your Future.</span>
          </h1>
          <p className="mt-8 max-w-xl text-lg text-muted">
            Women in Tech Academy helps you find your own place in the digital world: understand
            what suits you, learn the skills and take the next step with support.
          </p>
          <div className="mt-9">
            {signedIn ? (
              <ButtonLink to="/dashboard">Go to your dashboard</ButtonLink>
            ) : (
              <ButtonLink to="/register">Create your account</ButtonLink>
            )}
          </div>
        </div>
        <PathsIllustration />
      </section>

      <section className="border-t border-line bg-white">
        <div className="container-page grid gap-12 py-16 lg:grid-cols-[1fr_1.6fr] lg:gap-20 lg:py-24">
          <h2 className="text-3xl font-medium sm:text-4xl">
            A path that fits you, not a mould to fit into
          </h2>
          <dl className="divide-y divide-line">
            {principles.map(({ title, text }) => (
              <div key={title} className="py-6 first:pt-0 last:pb-0">
                <dt className="font-serif text-xl font-semibold">{title}</dt>
                <dd className="mt-2 max-w-xl text-muted">{text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="bg-lavender">
        <div className="container-page py-16">
          <h2 className="text-3xl font-medium">We are opening step by step</h2>
          <p className="mt-4 max-w-2xl">
            Accounts and profiles are open today. Courses come next, followed by the career
            assessment. Each part appears here once it is ready to use.
          </p>
        </div>
      </section>
    </>
  );
}
