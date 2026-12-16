import { Link } from 'react-router';
import { Lines } from '../../components/shared/lines.tsx';
import { PageMeta } from '../../components/shared/page.tsx';
import { QueryView } from '../../components/shared/query-view.tsx';
import { SectionHeading } from '../../components/shared/section-heading.tsx';
import { Accordion } from '../../components/ui/accordion.tsx';
import { ActionLink } from '../../components/ui/action-link.tsx';
import { Badge } from '../../components/ui/badge.tsx';
import { ButtonLink } from '../../components/ui/button.tsx';
import { Icon } from '../../components/ui/icon.tsx';
import { text } from '../../i18n/index.ts';
import { BookCover } from '../books/book-cover.tsx';
import { useBooks, useReadingRoom } from '../books/queries.ts';
import { CourseGrid } from '../courses/course-card.tsx';
import { useCareerPaths, useCourses } from '../courses/queries.ts';
import { EventStart } from '../events/event-time.tsx';
import { EventList } from '../events/event-list.tsx';
import { useEvents } from '../events/queries.ts';
import { PathList } from '../paths/path-list.tsx';
import { CirclesArt, DoorwaysArt } from './art.tsx';
import { publicPage } from '../../i18n/pages.ts';

const latestCourses = new URLSearchParams({ pageSize: '6' });
const nextEvents = new URLSearchParams({ pageSize: '3' });

// Student stories join this page when there are real ones (docs/design.md).

function Hero() {
  const { hero } = text.home;
  const paths = useCareerPaths().data?.length;
  const courses = useCourses(latestCourses).data?.total;
  const events = useEvents(nextEvents).data?.total;
  const facts = [
    [paths, hero.tracks],
    [courses, hero.courses],
    [events, hero.events],
  ] as const;
  return (
    <section className="border-b border-line">
      <div className="container-page section-y grid items-center gap-12 lg:grid-cols-[689fr_479fr]">
        <div>
          <p className="eyebrow mb-6">{hero.eyebrow}</p>
          <h1 className="text-display">
            <Lines>{hero.title}</Lines>
          </h1>
          <p className="mt-6 max-w-xl text-lg text-muted">{hero.lead}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink to="/discover">
              {hero.discover}
              <Icon name="arrow_forward" className="size-4" />
            </ButtonLink>
            <ButtonLink to="/courses" variant="secondary">
              {hero.programs}
            </ButtonLink>
          </div>
          {/* Real numbers only, so a number that is missing or zero stays out. */}
          <dl className="mt-12 flex min-h-24 flex-wrap gap-x-12 gap-y-6 border-t border-line pt-6">
            {facts.map(
              ([count, label]) =>
                Boolean(count) && (
                  <div key={label} className="flex flex-col-reverse justify-end">
                    <dt className="text-sm text-muted">{label}</dt>
                    <dd className="font-serif text-h3">{count}</dd>
                  </div>
                ),
            )}
          </dl>
        </div>
        <figure className="mx-auto w-full max-w-md rounded-card border border-line bg-white p-2 lg:max-w-none">
          <DoorwaysArt className="aspect-3/4 w-full rounded-control bg-sand" />
          <figcaption className="flex flex-wrap justify-between gap-2 px-2 pt-3 pb-1 text-sm text-muted">
            <span>{hero.motto}</span>
            <span className="mono">WIT • {new Date().getFullYear()}</span>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}

function Philosophy() {
  const { philosophy } = text.home;
  return (
    <section className="border-b border-line">
      <div className="container-page section-y grid gap-x-8 gap-y-12 lg:grid-cols-[488fr_696fr]">
        <div>
          <p className="eyebrow mb-4 text-berry">{philosophy.eyebrow}</p>
          <h2 className="text-h1">
            <Lines>{philosophy.title}</Lines>
          </h2>
          <p className="mt-6 max-w-md text-muted">{philosophy.body}</p>
          <p className="mt-6 font-serif text-h4 italic">{philosophy.quote}</p>
        </div>
        <div>
          <CirclesArt className="aspect-video w-full rounded-card bg-lilac" />
          <dl className="mt-8 grid gap-x-8 gap-y-6 sm:grid-cols-2">
            {philosophy.points.map(({ title, body }) => (
              <div key={title} className="border-t border-line-strong pt-4">
                <dt className="font-semibold">{title}</dt>
                <dd className="mt-1 text-sm text-muted">{body}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}

/** A real question from the assessment. Choosing an answer is left to the assessment itself. */
function Assessment() {
  const { assessment } = text.home;
  return (
    <section className="on-dark bg-ink text-white">
      <div className="container-page section-y grid items-center gap-12 lg:grid-cols-[479fr_689fr]">
        <div>
          <Badge tone="onDark">{assessment.badge}</Badge>
          <h2 className="mt-6 text-h1">
            <Lines>{assessment.title}</Lines>
          </h2>
          <p className="mt-6 text-lg text-lilac-text">{assessment.lead}</p>
          <p className="mt-4 mb-8 text-sm text-lilac-text">{assessment.body}</p>
          <ButtonLink to="/discover" variant="light">
            {assessment.action}
            <Icon name="arrow_forward" className="size-4" />
          </ButtonLink>
        </div>
        <figure className="rounded-panel bg-white p-6 text-ink sm:p-8">
          <figcaption className="eyebrow">{assessment.preview}</figcaption>
          <p className="mt-4 font-serif text-h4">{assessment.question}</p>
          <ul className="mt-6 space-y-3">
            {assessment.answers.map((answer) => (
              <li
                key={answer}
                className="rounded-card border border-line bg-cream px-5 py-4 text-sm font-medium"
              >
                {answer}
              </li>
            ))}
          </ul>
        </figure>
      </div>
    </section>
  );
}

/** The conversation is an example and is marked as one. The real one is a click away. */
function Mentor() {
  const { mentor } = text.home;
  return (
    <section className="border-b border-line">
      <div className="container-page section-y grid items-center gap-12 lg:grid-cols-[689fr_479fr]">
        <figure className="overflow-hidden rounded-panel border border-line bg-white max-lg:order-last">
          <figcaption className="flex items-center gap-3 bg-sand px-5 py-4">
            <span
              aria-hidden
              className="flex size-8 shrink-0 items-center justify-center rounded-full bg-ink text-white"
            >
              <Icon name="wand_stars" className="size-4" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-semibold">{mentor.name}</span>
              <span className="block text-xs text-muted">{mentor.role}</span>
            </span>
            <Badge>{mentor.example}</Badge>
          </figcaption>
          <div className="space-y-5 p-5 sm:p-8">
            <div className="ml-auto w-fit max-w-[85%]">
              <p className="mb-1.5 text-right text-xs text-muted">{mentor.student}</p>
              <p className="rounded-card bg-lilac px-5 py-4">{mentor.question}</p>
            </div>
            <div className="max-w-[90%]">
              <p className="mb-1.5 text-xs text-muted">{mentor.aira}</p>
              <p className="rounded-card border border-line bg-cream px-5 py-4">{mentor.answer}</p>
            </div>
          </div>
        </figure>
        <div>
          <p className="eyebrow mb-4">{mentor.eyebrow}</p>
          <h2 className="text-h1">
            <Lines>{mentor.title}</Lines>
          </h2>
          <p className="mt-6 mb-8 text-muted">{mentor.body}</p>
          <ButtonLink to="/mentor" variant="dark">
            <Icon name="wand_stars" className="size-4" />
            {mentor.action}
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}

/** Stays out until moderators have chosen a Book of the Month. */
function ReadingRoomPreview() {
  const { readingRoom } = text.home;
  const room = useReadingRoom().data;
  const books = useBooks('pageSize=4').data;
  if (!room?.pick || !books) return null;
  const { pick, salon } = room;
  const others = books.items.filter(({ id }) => id !== pick.book.id).slice(0, 3);
  return (
    <section className="border-b border-line bg-lilac/35">
      <div className="container-page section-y grid items-center gap-12 lg:grid-cols-2">
        <div>
          <p className="eyebrow mb-4 text-berry">{readingRoom.eyebrow}</p>
          <h2 className="text-h1">
            <Lines>{readingRoom.title}</Lines>
          </h2>
          <p className="mt-6 text-muted">{readingRoom.body}</p>
          <div className="mt-8 flex flex-col gap-6 rounded-panel border border-line bg-white p-6 sm:flex-row">
            <BookCover book={pick.book} size="small" />
            <div className="flex flex-col items-start">
              <Badge>{text.books.monthBadge}</Badge>
              <h3 className="mt-3 text-h4">{pick.book.title}</h3>
              {salon && (
                <div className="mt-2 text-sm">
                  <EventStart event={salon} />
                  <p className="mt-1 text-muted">{salon.title}</p>
                </div>
              )}
              <ButtonLink to="/reading-room" className="mt-5">
                {text.books.join}
              </ButtonLink>
            </div>
          </div>
        </div>
        <ul className="grid gap-5 sm:grid-cols-3">
          {others.map((book) => (
            <li key={book.id} className="group relative">
              <BookCover book={book} size="medium" />
              <h3 className="mt-4 font-sans text-base font-semibold group-hover:text-primary">
                <Link to={`/reading-room/${book.slug}`} className="after:absolute after:inset-0">
                  {book.title}
                </Link>
              </h3>
              <p className="mt-1 text-sm text-muted">{text.books.categories[book.category]}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function CommunityPreview() {
  const { community } = text.home;
  return (
    <section className="border-b border-line">
      <div className="container-page section-y grid items-center gap-12 lg:grid-cols-2">
        <CirclesArt className="aspect-video w-full rounded-card bg-sand max-lg:order-last" />
        <div>
          <p className="eyebrow mb-4">{text.community.eyebrow}</p>
          <h2 className="text-h1">
            <Lines>{text.community.title}</Lines>
          </h2>
          <p className="mt-6 text-muted">{community.body}</p>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2">
            {community.tiles.map(({ to, icon, title, body }) => (
              <li
                key={to}
                className="group relative rounded-card border border-line bg-white p-5 transition-colors hover:border-primary"
              >
                <Icon name={icon} className="size-5 text-primary" />
                <p className="mt-3 font-semibold">
                  <Link to={to} className="after:absolute after:inset-0">
                    {title}
                  </Link>
                </p>
                <p className="mt-1 text-sm text-muted">{body}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

export function HomePage() {
  const { paths, courses, events, faq } = text.home;
  const pathList = useCareerPaths();
  const courseList = useCourses(latestCourses);
  const eventList = useEvents(nextEvents);

  return (
    <>
      <PageMeta {...publicPage('/')} />
      <Hero />
      <Philosophy />

      <section className="border-b border-line">
        <div className="container-page section-y">
          <SectionHeading eyebrow={paths.eyebrow} title={paths.title}>
            <p className="max-w-md text-sm text-muted">{paths.body}</p>
          </SectionHeading>
          <QueryView query={pathList} lines={8}>
            {(items) => <PathList paths={items} headingLevel="h3" />}
          </QueryView>
        </div>
      </section>

      <Assessment />

      {/* Without published courses there is nothing to preview, so the section stays out. */}
      {!(courseList.isSuccess && courseList.data.total === 0) && (
        <section className="border-b border-line">
          <div className="container-page section-y">
            <SectionHeading eyebrow={courses.eyebrow} title={courses.title}>
              <ActionLink to="/courses">{courses.all}</ActionLink>
            </SectionHeading>
            <QueryView query={courseList} lines={6}>
              {(data) => <CourseGrid courses={data.items} />}
            </QueryView>
          </div>
        </section>
      )}

      <Mentor />
      <ReadingRoomPreview />
      <CommunityPreview />

      {eventList.data && eventList.data.total > 0 && (
        <section className="border-b border-line">
          <div className="container-page section-y">
            <SectionHeading eyebrow={events.eyebrow} title={events.title}>
              <ActionLink to="/events">{events.all}</ActionLink>
            </SectionHeading>
            <EventList events={eventList.data.items} action={text.events.register} />
          </div>
        </section>
      )}

      <section>
        <div className="container-page section-y grid gap-x-8 gap-y-10 lg:grid-cols-[384fr_800fr]">
          <div>
            <p className="eyebrow mb-4">{faq.eyebrow}</p>
            <h2 className="text-h2">
              <Lines>{faq.title}</Lines>
            </h2>
            <p className="mt-5 max-w-sm text-muted">{faq.body}</p>
          </div>
          <Accordion items={faq.items} />
        </div>
      </section>
    </>
  );
}
