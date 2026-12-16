import { BookGrid } from '@/entities/book';
import { useBookmarks } from '@/entities/bookmark';
import { CourseGrid } from '@/entities/course';
import { JobList } from '@/entities/job';
import { text } from '@/shared/i18n';
import { ButtonLink, EmptyState, PageHeader, PageMeta, QueryView } from '@/shared/ui';

const t = text.saved;

export function BookmarksPage() {
  return (
    <div className="container-page py-12">
      <PageMeta title={t.title} />
      <PageHeader title={t.title}>{t.lead}</PageHeader>
      <QueryView query={useBookmarks()} lines={6}>
        {({ courses, jobs, books }) =>
          courses.length + jobs.length + books.length === 0 ? (
            <EmptyState title={t.none}>
              <p>{t.noneBody}</p>
              <div className="flex flex-wrap justify-center gap-3">
                <ButtonLink to="/courses">{text.common.browseCourses}</ButtonLink>
                <ButtonLink to="/career-center" variant="secondary">
                  {t.seeJobs}
                </ButtonLink>
              </div>
            </EmptyState>
          ) : (
            <div className="space-y-14">
              {courses.length > 0 && (
                <section>
                  <h2 className="mb-6 text-h3">{t.courses}</h2>
                  <CourseGrid courses={courses} />
                </section>
              )}
              {books.length > 0 && (
                <section>
                  <h2 className="mb-6 text-h3">{t.books}</h2>
                  <BookGrid books={books} />
                </section>
              )}
              {jobs.length > 0 && (
                <section>
                  <h2 className="mb-6 text-h3">{t.jobs}</h2>
                  <JobList jobs={jobs} />
                </section>
              )}
            </div>
          )
        }
      </QueryView>
    </div>
  );
}
