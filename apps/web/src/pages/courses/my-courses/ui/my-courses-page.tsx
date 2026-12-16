import { useMyCourses } from '@/entities/course';
import { text } from '@/shared/i18n';
import { PageHeader, PageMeta, QueryView } from '@/shared/ui';
import { MyCohorts } from '@/widgets/my-cohorts';
import { MyCourses } from '@/widgets/my-courses';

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
