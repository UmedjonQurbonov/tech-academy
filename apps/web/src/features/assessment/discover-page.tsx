import { PUBLIC_PAGES } from '@wta/shared';
import { PageMeta } from '../../components/shared/page.tsx';
import { ButtonLink } from '../../components/ui/button.tsx';
import { TextLink } from '../../components/ui/text-link.tsx';
import { useSession } from '../auth/session.ts';
import { resultUrl, useAssessmentOverview } from './queries.ts';

const explored = [
  ['How you think', 'Logic, analysis, creativity and attention to detail.'],
  ['How you work with others', 'Communication, organising and planning.'],
  ['What draws you in', 'People, data, systems, visual work and words.'],
] as const;

const method = [
  'Each answer points to one or two of these qualities.',
  'For every quality we count how often you chose it out of the times it was offered.',
  'Each career path has its own list of useful qualities. The three paths closest to your answers come first, with the reasons.',
];

function Actions() {
  const signedIn = Boolean(useSession().data?.user);
  const overview = useAssessmentOverview(signedIn);
  const data = signedIn ? overview.data : undefined;
  const latest = data?.history[0];
  const unfinished = data !== undefined && data.answeredCount > 0;
  return (
    <>
      <div className="mt-9 flex flex-wrap gap-3">
        <ButtonLink to="/discover/questions">
          {unfinished ? 'Continue' : latest ? 'Take it again' : 'Start'}
        </ButtonLink>
        {latest && (
          <ButtonLink to={resultUrl(latest.id)} variant="secondary">
            See your latest result
          </ButtonLink>
        )}
      </div>
      <p className="mt-5 text-sm text-muted">
        {unfinished
          ? `You have answered ${data.answeredCount} of ${data.questionCount} questions.`
          : `Fifteen questions, about five minutes.${signedIn ? '' : ' No account needed.'}`}
      </p>
    </>
  );
}

export function DiscoverPage() {
  return (
    <>
      <PageMeta {...PUBLIC_PAGES['/discover']} />
      <header className="container-page py-14 lg:py-20">
        <h1 className="max-w-3xl text-4xl font-medium sm:text-6xl">Discover yourself</h1>
        <p className="mt-6 max-w-2xl text-lg text-muted">
          Tell us what you would do in everyday situations. We will show which strengths appear in
          your answers and where in digital work they are useful.
        </p>
        <Actions />
      </header>

      <div className="border-y border-line bg-white">
        <div className="container-page grid gap-14 py-16 lg:grid-cols-2 lg:gap-20">
          <section>
            <h2 className="text-2xl font-medium sm:text-3xl">What it explores</h2>
            <dl className="mt-6 divide-y divide-line">
              {explored.map(([title, text]) => (
                <div key={title} className="py-5 first:pt-0">
                  <dt className="font-semibold">{title}</dt>
                  <dd className="mt-1 text-muted">{text}</dd>
                </div>
              ))}
            </dl>
          </section>
          <section>
            <h2 className="text-2xl font-medium sm:text-3xl">How the result is made</h2>
            <ol className="mt-6 list-decimal space-y-4 pl-5 marker:font-semibold marker:text-violet">
              {method.map((step) => (
                <li key={step} className="pl-2">
                  {step}
                </li>
              ))}
            </ol>
          </section>
        </div>
      </div>

      <section className="container-page grid gap-5 py-16 lg:grid-cols-[1fr_1.6fr] lg:gap-20">
        <h2 className="text-2xl font-medium sm:text-3xl">A starting point, not a verdict</h2>
        <div className="max-w-2xl space-y-4">
          <p>
            There are no right or wrong answers. The result is based only on what you choose today.
            It does not measure ability, and it does not close any door.
          </p>
          <p>
            Without an account, your answers stay in this browser tab. With one, your progress and
            results are saved, and only you can see them on the site.{' '}
            <TextLink to="/privacy">Privacy Policy</TextLink>
          </p>
        </div>
      </section>
    </>
  );
}
