import type { LessonMaterial } from '@wta/shared';
import { Icon } from '../../components/ui/icon.tsx';
import { text } from '../../i18n/index.ts';

/** What stands behind a link, as far as its address tells: a kind of file, or a site. */
function describeLink(url: string): string {
  const { hostname, pathname } = new URL(url);
  const [, extension] =
    /\.(pdf|docx?|xlsx?|pptx?|csv|zip|png|jpe?g|svg|fig)$/i.exec(pathname) ?? [];
  return extension ? extension.toUpperCase() : hostname.replace(/^www\./, '');
}

export function Materials({ materials }: { materials: LessonMaterial[] }) {
  return (
    <section className="rounded-card border border-line bg-cream p-6">
      <h2 className="mb-3 text-h5">{text.lesson.materials}</h2>
      <ul className="divide-y divide-line">
        {materials.map(({ title, url }) => (
          <li key={`${title}-${url}`}>
            <a
              href={url}
              target="_blank"
              rel="noreferrer"
              className="group flex min-h-11 items-start gap-3 py-3 text-sm"
            >
              <Icon name="article" className="mt-0.5 size-5 text-primary" />
              <span className="min-w-0 flex-1">
                <span className="font-semibold wrap-anywhere underline-offset-4 group-hover:underline">
                  {title}
                </span>
                <span className="mono block wrap-anywhere text-muted">{describeLink(url)}</span>
                <span className="sr-only"> {text.common.newTab}</span>
              </span>
              <Icon name="arrow_outward" className="mt-0.5 size-4 text-muted" />
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
