import { PUBLIC_PAGES } from '@wta/shared';
import { PageMeta } from '../../components/shared/page.tsx';
import { QueryView } from '../../components/shared/query-view.tsx';
import { ButtonLink } from '../../components/ui/button.tsx';
import { TextLink } from '../../components/ui/text-link.tsx';
import { useSession } from '../auth/session.ts';
import { JobList } from '../career/job-list.tsx';
import { useJobs } from '../career/queries.ts';
import { CourseGrid } from '../courses/course-card.tsx';
import { useCareerPaths, useCourses } from '../courses/queries.ts';
import { EventList } from '../events/event-list.tsx';
import { useEvents } from '../events/queries.ts';
import { PathList } from '../paths/path-list.tsx';

const latestThree = new URLSearchParams({ pageSize: '3' });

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
    text: 'Change direction, pause or go deeper. Your progress waits for you.',
  },
];

const compliments = [
  '“You noticed what everyone else missed.”',
  '“Now that you explained it, I understand.”',
  '“With you, everything is ready on time.”',
  '“What a clever solution!”',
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

/** A real question from the assessment. Choosing an answer is left to the assessment itself. */
function DiscoverPreview() {
  return (
    <section className="on-dark bg-violet text-white">
      <div className="container-page grid items-center gap-12 py-16 lg:grid-cols-[1fr_1.2fr] lg:gap-20 lg:py-24">
        <div>
          <h2 className="text-3xl font-medium sm:text-4xl">Not sure where to begin?</h2>
          <p className="mt-5 mb-8 max-w-lg">
            Fifteen everyday situations show what you enjoy and where it is useful. You get ideas
            with reasons, not a verdict. It takes about five minutes.
          </p>
          <ButtonLink to="/discover" variant="light">
            Discover yourself
          </ButtonLink>
        </div>
        <figure className="rounded-card bg-cream p-7 text-plum sm:p-9">
          <figcaption className="text-sm text-muted">One of the questions</figcaption>
          <p className="mt-3 font-serif text-2xl leading-tight font-medium">
            Which compliment would please you most?
          </p>
          <ul className="mt-6 divide-y divide-line border-y border-line">
            {compliments.map((text) => (
              <li key={text} className="py-3">
                {text}
              </li>
            ))}
          </ul>
        </figure>
      </div>
    </section>
  );
}

export function HomePage() {
  const signedIn = Boolean(useSession().data?.user);
  const paths = useCareerPaths();
  const courses = useCourses(latestThree);
  const events = useEvents(latestThree);
  const jobs = useJobs(latestThree);

  return (
    <>
      <PageMeta {...PUBLIC_PAGES['/']} />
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
          <div className="mt-9 flex flex-wrap gap-3">
            <ButtonLink to="/discover">Discover your strengths</ButtonLink>
            <ButtonLink to="/about" variant="secondary">
              Explore the academy
            </ButtonLink>
          </div>
        </div>
        <PathsIllustration />
      </section>

      <section className="border-t border-line bg-white">
        <div className="container-page grid gap-12 py-16 lg:grid-cols-[1fr_1.6fr] lg:gap-20 lg:py-24">
          <div>
            <h2 className="text-3xl font-medium sm:text-4xl">
              A path that fits you, not a mould to fit into
            </h2>
          </div>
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

      <DiscoverPreview />

      <section className="container-page py-16 lg:py-24">
        <h2 className="text-3xl font-medium sm:text-4xl">Which of these sounds like you?</h2>
        <p className="mt-4 mb-10 max-w-2xl text-muted">
          Some paths are technical, others are about people, words, images or order.
        </p>
        <QueryView query={paths} lines={8}>
          {(items) => <PathList paths={items} headingLevel="h3" />}
        </QueryView>
      </section>

      {/* Without published courses there is nothing to preview, so the section stays out. */}
      {!(courses.isSuccess && courses.data.total === 0) && (
        <section className="bg-lavender/60">
          <div className="container-page py-16 lg:py-24">
            <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
              <h2 className="text-3xl font-medium sm:text-4xl">Begin with a small step</h2>
              <TextLink to="/courses">See all courses</TextLink>
            </div>
            <QueryView query={courses} lines={6}>
              {(data) => <CourseGrid courses={data.items} />}
            </QueryView>
          </div>
        </section>
      )}

      {/* Extras that appear when there is something to show. A failure here should not spoil the page. */}
      {events.data && events.data.total > 0 && (
        <section className="container-page py-16 lg:py-24">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <h2 className="text-3xl font-medium sm:text-4xl">Meet us at an event</h2>
            <TextLink to="/events">See all events</TextLink>
          </div>
          <EventList events={events.data.items} />
        </section>
      )}
      {jobs.data && jobs.data.total > 0 && (
        <section className="border-t border-line bg-white">
          <div className="container-page grid gap-10 py-16 lg:grid-cols-[1fr_1.6fr] lg:gap-20 lg:py-24">
            <div>
              <h2 className="text-3xl font-medium sm:text-4xl">When you are ready to work</h2>
              <p className="mt-5 mb-8 max-w-lg text-muted">
                The Career Center has jobs, internships and guides to a resume, a portfolio and an
                interview.
              </p>
              <ButtonLink to="/career-center">Go to the Career Center</ButtonLink>
            </div>
            <JobList jobs={jobs.data.items} />
          </div>
        </section>
      )}

      <section className="on-dark bg-plum text-lavender">
        <div className="container-page py-16 text-center lg:py-24">
          <h2 className="text-3xl font-medium text-white sm:text-5xl">
            You do not need to have it all figured out
          </h2>
          <p className="mx-auto mt-5 mb-9 max-w-xl">
            Start with one lesson and see how it feels. The rest of the path shows itself on the
            way.
          </p>
          <ButtonLink to={signedIn ? '/dashboard' : '/register'} variant="light">
            {signedIn ? 'Go to your dashboard' : 'Create your account'}
          </ButtonLink>
        </div>
      </section>
    </>
  );
}
