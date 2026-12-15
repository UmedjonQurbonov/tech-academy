import type { LearningCourse } from '@wta/shared';
import { parseVideoUrl } from '@wta/shared';
import { ChevronDown, Circle, CircleCheckBig } from 'lucide-react';
import { useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router';
import { Markdown } from '../../components/shared/markdown.tsx';
import { PageHeader, PageMeta } from '../../components/shared/page.tsx';
import { QueryView } from '../../components/shared/query-view.tsx';
import { Alert } from '../../components/ui/alert.tsx';
import { Button, ButtonLink } from '../../components/ui/button.tsx';
import { ProgressBar } from '../../components/ui/progress-bar.tsx';
import { TextLink } from '../../components/ui/text-link.tsx';
import { isNotFound } from '../../lib/api.ts';
import { formatDuration } from '../../lib/format.ts';
import { useCompleteLesson, useLearningCourse, useLesson } from './queries.ts';

const lessonUrl = (courseId: string, lessonId: string) =>
  `/dashboard/courses/${courseId}/lessons/${lessonId}`;

function Outline({ course, currentId }: { course: LearningCourse; currentId: string }) {
  // Closed at first on small screens, so that the lesson comes first. Always open on large ones.
  const [open, setOpen] = useState(false);
  return (
    <nav aria-label="Course programme">
      <button
        type="button"
        className="flex min-h-11 w-full cursor-pointer items-center justify-between font-semibold lg:hidden"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        All lessons
        <ChevronDown
          className={`size-5 transition-transform ${open ? 'rotate-180' : ''}`}
          aria-hidden
        />
      </button>
      <ol className={`${open ? 'block' : 'hidden'} space-y-6 pt-3 lg:block lg:pt-0`}>
        {course.modules.map((module) => (
          <li key={module.id}>
            <p className="mb-2 text-sm font-semibold">{module.title}</p>
            <ol>
              {module.lessons.map((lesson) => {
                const Icon = lesson.completed ? CircleCheckBig : Circle;
                return (
                  <li key={lesson.id}>
                    <Link
                      to={lessonUrl(course.id, lesson.id)}
                      aria-current={lesson.id === currentId ? 'page' : undefined}
                      className="flex items-start gap-3 rounded-control px-3 py-2.5 text-sm hover:bg-lavender/50 aria-[current=page]:bg-lavender aria-[current=page]:font-semibold"
                    >
                      <Icon className="mt-0.5 size-4 shrink-0 text-violet" aria-hidden />
                      <span>
                        {lesson.title}
                        {lesson.completed && <span className="sr-only"> (completed)</span>}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ol>
          </li>
        ))}
      </ol>
    </nav>
  );
}

function LessonView({ course, lessonId }: { course: LearningCourse; lessonId: string }) {
  const lesson = useLesson(course.id, lessonId);
  const complete = useCompleteLesson(course.id, lessonId);
  const navigate = useNavigate();

  const lessons = course.modules.flatMap((module) => module.lessons);
  const index = lessons.findIndex((item) => item.id === lessonId);
  const previous = lessons[index - 1];
  const next = lessons[index + 1];
  const completed = lessons[index]?.completed ?? false;
  const finished = course.resumeLessonId === null;

  return (
    <article>
      <QueryView query={lesson} lines={8}>
        {({ title, content, task, videoUrl, durationMinutes }) => {
          const embedUrl = parseVideoUrl(videoUrl);
          return (
            <>
              <PageMeta title={title} />
              <p className="text-sm text-muted">
                Lesson {index + 1} of {lessons.length}, {formatDuration(durationMinutes)}
              </p>
              <h1 className="mt-2 mb-8 text-3xl font-medium sm:text-4xl">{title}</h1>
              {embedUrl && (
                <iframe
                  src={embedUrl}
                  title={`Video: ${title}`}
                  loading="lazy"
                  allow="fullscreen; picture-in-picture"
                  // The video sites refuse to play without knowing which site embeds them.
                  referrerPolicy="strict-origin-when-cross-origin"
                  className="mb-8 aspect-video w-full rounded-card bg-plum"
                />
              )}
              {content && <Markdown>{content}</Markdown>}
              {task && (
                <section className="mt-10 max-w-[44rem] rounded-card bg-lavender p-6 sm:p-7">
                  <h2 className="mb-3 text-xl font-semibold">Try it yourself</h2>
                  <Markdown>{task}</Markdown>
                </section>
              )}
            </>
          );
        }}
      </QueryView>

      <div className="mt-12 space-y-5 border-t border-line pt-8">
        {finished && (
          <Alert tone="success">
            You have completed every lesson of this course. Well done!{' '}
            <Link to="/courses" className="underline underline-offset-4">
              Find your next course
            </Link>
          </Alert>
        )}
        {complete.isError && <Alert tone="error">{complete.error.message}</Alert>}
        <div className="flex flex-wrap gap-3">
          {previous && (
            <ButtonLink variant="secondary" to={lessonUrl(course.id, previous.id)}>
              Previous lesson
            </ButtonLink>
          )}
          {completed && next && (
            <ButtonLink to={lessonUrl(course.id, next.id)}>Next lesson</ButtonLink>
          )}
          {!completed && (
            <Button
              disabled={!lesson.isSuccess}
              pending={complete.isPending}
              onClick={() =>
                complete.mutate(true, {
                  onSuccess: () => {
                    if (next) void navigate(lessonUrl(course.id, next.id));
                  },
                })
              }
            >
              {next ? 'Complete and continue' : 'Complete lesson'}
            </Button>
          )}
          {completed && (
            <Button
              variant="secondary"
              pending={complete.isPending}
              onClick={() => complete.mutate(false)}
            >
              Mark as not completed
            </Button>
          )}
        </div>
      </div>
    </article>
  );
}

function Learning({ course }: { course: LearningCourse }) {
  const { lessonId } = useParams();
  const lessons = course.modules.flatMap((module) => module.lessons);

  // Without a lesson in the address, or with one that was removed, go to where the student stopped.
  if (!lessons.some((lesson) => lesson.id === lessonId)) {
    const target = course.resumeLessonId ?? lessons[0]?.id;
    return target ? <Navigate to={lessonUrl(course.id, target)} replace /> : null;
  }
  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-[18rem_minmax(0,1fr)] lg:gap-16">
      <div className="space-y-6 lg:border-r lg:border-line lg:pr-8">
        <div>
          <TextLink to={`/courses/${course.slug}`}>{course.title}</TextLink>
          <div className="mt-4">
            <ProgressBar done={course.completedLessons} total={course.lessonCount} />
          </div>
        </div>
        <Outline key={lessonId} course={course} currentId={lessonId ?? ''} />
      </div>
      <LessonView key={lessonId} course={course} lessonId={lessonId ?? ''} />
    </div>
  );
}

export function LearningPage() {
  const { courseId = '' } = useParams();
  const course = useLearningCourse(courseId);
  return (
    <div className="container-page py-10">
      {isNotFound(course.error) ? (
        <>
          <PageMeta title="Not enrolled" />
          <PageHeader title="You are not enrolled in this course">
            Find it in the catalogue and enroll to open its lessons.
          </PageHeader>
          <ButtonLink to="/courses">Browse courses</ButtonLink>
        </>
      ) : (
        <QueryView query={course} lines={10}>
          {(data) => <Learning course={data} />}
        </QueryView>
      )}
    </div>
  );
}
