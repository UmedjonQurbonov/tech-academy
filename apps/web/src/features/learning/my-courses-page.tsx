import { PageHeader, PageMeta } from '../../components/shared/page.tsx';
import { QueryView } from '../../components/shared/query-view.tsx';
import { MyCohorts } from '../cohorts/my-cohorts.tsx';
import { MyCourses } from './my-courses.tsx';
import { useMyCourses } from './queries.ts';
import { text } from '../../i18n/index.ts';

const t = text.myCourses;

export function MyCoursesPage() {
  return (
    <div className="container-page py-12">
      <PageMeta title={t.title} />
      <PageHeader title={t.title}>{t.lead}</PageHeader>
      <h2 className="sr-only">{t.enrolled}</h2>
      <QueryView query={useMyCourses()} lines={6}>
        {(items) => <MyCourses items={items} />}
      </QueryView>
      <div className="mt-12">
        <MyCohorts />
      </div>
    </div>
  );
}
