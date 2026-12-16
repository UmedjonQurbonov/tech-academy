import { EmptyState } from '../../components/shared/empty-state.tsx';
import { PageHeader, PageMeta } from '../../components/shared/page.tsx';
import { QueryView } from '../../components/shared/query-view.tsx';
import { ButtonLink } from '../../components/ui/button.tsx';
import { BookGrid } from '../books/book-grid.tsx';
import { JobList } from '../career/job-list.tsx';
import { CourseGrid } from '../courses/course-card.tsx';
import { useBookmarks } from './queries.ts';

export function BookmarksPage() {
  return (
    <div className="container-page py-12">
      <PageMeta title="Saved" />
      <PageHeader title="Saved">Courses, books and jobs you wanted to come back to.</PageHeader>
      <QueryView query={useBookmarks()} lines={6}>
        {({ courses, jobs, books }) =>
          courses.length + jobs.length + books.length === 0 ? (
            <EmptyState title="Nothing saved yet">
              <p>
                Use the button &quot;Save for later&quot; on the page of a course, a book or a job.
              </p>
              <div className="flex flex-wrap justify-center gap-3">
                <ButtonLink to="/courses">Browse courses</ButtonLink>
                <ButtonLink to="/career-center" variant="secondary">
                  See jobs
                </ButtonLink>
              </div>
            </EmptyState>
          ) : (
            <div className="space-y-14">
              {courses.length > 0 && (
                <section>
                  <h2 className="mb-6 text-h3">Courses</h2>
                  <CourseGrid courses={courses} />
                </section>
              )}
              {books.length > 0 && (
                <section>
                  <h2 className="mb-6 text-h3">Books</h2>
                  <BookGrid books={books} />
                </section>
              )}
              {jobs.length > 0 && (
                <section>
                  <h2 className="mb-6 text-h3">Jobs</h2>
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
