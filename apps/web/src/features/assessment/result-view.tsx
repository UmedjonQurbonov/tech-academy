import type { AssessmentResult, AssessmentStrength, RecommendedPath } from '@wta/shared';
import type { ReactNode } from 'react';
import { ButtonLink } from '../../components/ui/button.tsx';
import { TextLink } from '../../components/ui/text-link.tsx';
import { CourseGrid } from '../courses/course-card.tsx';

function Strength({ title, description, picks, chances }: AssessmentStrength) {
  return (
    <li className="py-5 first:pt-0 last:pb-0">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <h3 className="text-lg font-semibold">{title}</h3>
        <p className="text-sm text-muted">
          Chosen {picks} out of {chances} times
        </p>
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-lavender" aria-hidden>
        <div
          className="h-full rounded-full bg-violet"
          style={{ width: `${(picks / chances) * 100}%` }}
        />
      </div>
      <p className="mt-2 text-sm text-muted">{description}</p>
    </li>
  );
}

function Path({ slug, title, summary, reasons, skills }: RecommendedPath) {
  return (
    <li className="grid gap-x-16 gap-y-8 rounded-card border border-line bg-white p-6 sm:p-8 lg:grid-cols-[1.6fr_1fr]">
      <div>
        <h3 className="text-2xl font-semibold">{title}</h3>
        <p className="mt-2 text-muted">{summary}</p>
        <h4 className="mt-6 font-sans text-sm font-semibold">Why it may suit you</h4>
        <ul className="mt-3 space-y-3">
          {reasons.map((reason) => (
            <li key={reason.title}>
              <span className="font-semibold text-violet">{reason.title}.</span> {reason.text}
            </li>
          ))}
        </ul>
      </div>
      <div>
        <h4 className="font-sans text-sm font-semibold">Skills you could grow</h4>
        <ul className="mt-3 space-y-1.5">
          {skills.map((skill) => (
            <li key={skill}>{skill}</li>
          ))}
        </ul>
        <p className="mt-6">
          <TextLink to={`/paths/${slug}`}>About {title}</TextLink>
        </p>
      </div>
    </li>
  );
}

interface ResultViewProps {
  result: AssessmentResult;
  /** The next step, which differs for guests and for signed-in students. */
  children: ReactNode;
}

export function ResultView({ result: { strengths, paths, courses }, children }: ResultViewProps) {
  return (
    <div className="space-y-16">
      <section className="grid gap-x-20 gap-y-8 lg:grid-cols-[1fr_1.6fr]">
        <div>
          <h2 className="text-2xl font-medium sm:text-3xl">What stands out in your answers</h2>
          <p className="mt-4 text-muted">
            This is a guide based on the choices you made, not a measurement of your abilities.
            Qualities that are not listed simply came up less often.
          </p>
        </div>
        <ul className="divide-y divide-line">
          {strengths.map((strength) => (
            <Strength key={strength.trait} {...strength} />
          ))}
        </ul>
      </section>

      <section>
        <h2 className="text-2xl font-medium sm:text-3xl">Career paths to explore</h2>
        <p className="mt-3 max-w-2xl text-muted">
          The closest to your answers comes first. Every other path stays open to you too.
        </p>
        <ol className="mt-8 space-y-5">
          {paths.map((path) => (
            <Path key={path.slug} {...path} />
          ))}
        </ol>
        <p className="mt-6">
          <TextLink to="/paths">See all career paths</TextLink>
        </p>
      </section>

      <section>
        <h2 className="text-2xl font-medium sm:text-3xl">Try it in practice</h2>
        {courses.length > 0 ? (
          <>
            <p className="mt-3 mb-8 max-w-2xl text-muted">
              A first lesson is the best way to find out whether you enjoy it.
            </p>
            <CourseGrid courses={courses} />
          </>
        ) : (
          <>
            <p className="mt-3 mb-6 max-w-2xl text-muted">
              There are no courses on these paths yet. Another course can still show you what you
              enjoy.
            </p>
            <ButtonLink to="/courses" variant="secondary">
              Browse courses
            </ButtonLink>
          </>
        )}
      </section>

      {children}
    </div>
  );
}
