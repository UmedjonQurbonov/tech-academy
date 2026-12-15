import { PageHeader, PageMeta } from '../../components/shared/page.tsx';
import { QueryView } from '../../components/shared/query-view.tsx';
import { MyCohorts } from '../cohorts/my-cohorts.tsx';
import { MyCourses } from './my-courses.tsx';
import { useMyCourses } from './queries.ts';

export function MyCoursesPage() {
  return (
    <div className="container-page py-12">
      <PageMeta title="My courses" />
      <PageHeader title="My courses">The one you touched last comes first.</PageHeader>
      <h2 className="sr-only">Enrolled courses</h2>
      <QueryView query={useMyCourses()} lines={6}>
        {(items) => <MyCourses items={items} />}
      </QueryView>
      <div className="mt-12">
        <MyCohorts />
      </div>
    </div>
  );
}
