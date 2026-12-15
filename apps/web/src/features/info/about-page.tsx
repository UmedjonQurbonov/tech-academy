import { PUBLIC_PAGES } from '@wta/shared';
import { PageMeta } from '../../components/shared/page.tsx';
import { ButtonLink } from '../../components/ui/button.tsx';

const sections = [
  {
    title: 'What we believe',
    text: [
      'Talent does not come in one shape. A person who loves languages can become an excellent analyst, and a person who loves order can lead a team through a difficult project.',
      'So we do not sort people into "technical" and "not technical". We help each woman notice what gives her energy, and show where that is useful in digital work.',
    ],
  },
  {
    title: 'How learning works here',
    text: [
      'Courses are divided into short lessons with a small task to try. You study at your own pace, and your progress is saved, so a busy week never means starting again.',
      'You can follow one path or look into several. Changing your mind is part of finding your way.',
    ],
  },
  {
    title: 'What we do not promise',
    text: [
      'A course cannot guarantee a job, and we will not say that it does. We do not issue accredited certificates either.',
      'What we offer is clear material, honest descriptions of professions and respect for your time.',
    ],
  },
];

export function AboutPage() {
  return (
    <>
      <PageMeta {...PUBLIC_PAGES['/about']} />
      <header className="container-page py-14 lg:py-20">
        <h1 className="max-w-4xl text-4xl font-medium sm:text-6xl">
          An academy for women who want to find their own way into the digital world
        </h1>
      </header>
      <div className="border-y border-line bg-white">
        <div className="container-page divide-y divide-line">
          {sections.map(({ title, text }) => (
            <section key={title} className="grid gap-5 py-12 lg:grid-cols-[1fr_1.6fr] lg:gap-20">
              <h2 className="text-2xl font-medium sm:text-3xl">{title}</h2>
              <div className="max-w-2xl space-y-4">
                {text.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
      <section className="container-page flex flex-wrap items-center justify-between gap-6 py-14">
        <h2 className="text-2xl font-medium sm:text-3xl">See where you might fit</h2>
        <ButtonLink to="/discover">Discover your strengths</ButtonLink>
      </section>
    </>
  );
}
