import { PageMeta } from '../../components/shared/page.tsx';
import { ButtonLink } from '../../components/ui/button.tsx';
import { text } from '../../i18n/index.ts';
import { publicPage } from '../../i18n/pages.ts';

const t = text.about;

export function AboutPage() {
  return (
    <>
      <PageMeta {...publicPage('/about')} />
      <header className="container-page py-14 lg:py-20">
        <h1 className="max-w-4xl text-display">{t.title}</h1>
      </header>
      <div className="border-y border-line bg-white">
        <div className="container-page divide-y divide-line">
          {t.sections.map(({ title, text: paragraphs }) => (
            <section key={title} className="grid gap-5 py-12 lg:grid-cols-[1fr_1.6fr] lg:gap-20">
              <h2 className="text-h2">{title}</h2>
              <div className="max-w-2xl space-y-4">
                {paragraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
      <section className="container-page flex flex-wrap items-center justify-between gap-6 py-14">
        <h2 className="text-h2">{t.fitTitle}</h2>
        <ButtonLink to="/discover">{t.fit}</ButtonLink>
      </section>
    </>
  );
}
