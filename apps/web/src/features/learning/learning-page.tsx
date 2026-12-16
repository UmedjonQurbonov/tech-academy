import type { LearningCourse } from '@wta/shared';
import { parseVideoUrl } from '@wta/shared';
import type { ReactNode } from 'react';
import { useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router';
import { mainProps } from '../../components/layout/app-shell.tsx';
import { Markdown } from '../../components/shared/markdown.tsx';
import { PageHeader, PageMeta } from '../../components/shared/page.tsx';
import { QueryView } from '../../components/shared/query-view.tsx';
import { Alert } from '../../components/ui/alert.tsx';
import { Button, ButtonLink } from '../../components/ui/button.tsx';
import { Icon } from '../../components/ui/icon.tsx';
import { text } from '../../i18n/index.ts';
import { isNotFound } from '../../lib/api.ts';
import { formatDuration } from '../../lib/format.ts';
import { Assignment } from './assignment.tsx';
import { Materials } from './materials.tsx';
import { useCompleteLesson, useLearningCourse, useLesson } from './queries.ts';

const t = text.lesson;

const lessonUrl = (courseId: string, lessonId: string) =>
  `/dashboard/courses/${courseId}/lessons/${lessonId}`;

type Lesson = LearningCourse['modules'][number]['lessons'][number];

function LessonLink({ courseId, lesson, number, current }: LessonLinkProps) {
  const { completed, submission, isAssignment } = lesson;
  const changes = submission === 'CHANGES_REQUESTED';
  return (
    <Link
      to={lessonUrl(courseId, lesson.id)}
      aria-current={current ? 'page' : undefined}
      className="flex min-h-11 items-start gap-3 rounded-control border border-transparent px-3 py-2.5 text-sm hover:bg-lilac/40 aria-[current=page]:border-primary/30 aria-[current=page]:bg-lilac/60 aria-[current=page]:font-semibold"
    >
      <Icon
        name={completed ? 'check_circle' : current ? 'play_circle' : 'radio_button_unchecked'}
        className={`mt-0.5 size-4 ${completed ? 'text-success' : 'text-primary'}`}
      />
      <span className="flex-1">
        {number} {lesson.title}
        {completed && <span className="sr-only"> ({t.completed.toLowerCase()})</span>}
        {changes && (
          <span className="mt-0.5 block text-xs font-semibold text-berry">
            {t.states.CHANGES_REQUESTED}
          </span>
        )}
      </span>
      {isAssignment && (
        <span className="mt-0.5">
          <Icon name="assignment" className="size-4 text-primary" />
          <span className="sr-only">{text.course.withAssignment}</span>
        </span>
      )}
      <span className="mono text-muted">{formatDuration(lesson.durationMinutes)}</span>
    </Link>
  );
}
interface LessonLinkProps {
  courseId: string;
  lesson: Lesson;
  number: string;
  current: boolean;
}

function Outline({ course, currentId }: { course: LearningCourse; currentId: string }) {
  // Closed at first on small screens, so that the lesson comes first. Always open on large ones.
  const [open, setOpen] = useState(false);
  return (
    <nav aria-label={t.curriculum}>
      <p className="hidden items-baseline justify-between gap-3 lg:flex">
        <span className="eyebrow">{t.curriculum}</span>
        <span className="mono text-muted">
          {course.completedLessons} / {course.lessonCount} {t.lessons}
        </span>
      </p>
      <button
        type="button"
        className="flex min-h-11 w-full cursor-pointer items-center justify-between gap-3 font-semibold lg:hidden"
        aria-expanded={open}
        aria-controls="curriculum"
        onClick={() => setOpen(!open)}
      >
        {t.curriculum}
        <span className="mono ml-auto text-muted">
          {course.completedLessons} / {course.lessonCount} {t.lessons}
        </span>
        <Icon
          name="keyboard_arrow_down"
          className={`size-5 transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>
      <ol id="curriculum" className={`${open ? 'block' : 'hidden'} space-y-6 pt-5 lg:block`}>
        {course.modules.map((module, index) => (
          <li key={module.id}>
            <p className="mb-2 px-3 text-sm font-semibold">
              {t.module} {index + 1}: {module.title}
            </p>
            <ol className="space-y-1">
              {module.lessons.map((lesson, i) => (
                <li key={lesson.id}>
                  <LessonLink
                    courseId={course.id}
                    lesson={lesson}
                    number={`${index + 1}.${i + 1}`}
                    current={lesson.id === currentId}
                  />
                </li>
              ))}
            </ol>
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** Where a lesson stands in its course. */
function locate(course: LearningCourse, lessonId: string) {
  const lessons = course.modules.flatMap((module, moduleIndex) =>
    module.lessons.map((lesson, lessonIndex) => ({ ...lesson, moduleIndex, lessonIndex })),
  );
  const index = lessons.findIndex(({ id }) => id === lessonId);
  return { current: lessons[index], previous: lessons[index - 1], next: lessons[index + 1] };
}

function LessonView({ course, lessonId }: { course: LearningCourse; lessonId: string }) {
  const lesson = useLesson(course.id, lessonId);
  const complete = useCompleteLesson(course.id, lessonId);
  const navigate = useNavigate();
  const { current, previous, next } = locate(course, lessonId);
  if (!current) return null;
  const { completed } = current;

  return (
    <article className="mx-auto max-w-4xl">
      <QueryView query={lesson} lines={8}>
        {(data) => {
          const { title, content, task, videoUrl, durationMinutes, materials } = data;
          const embedUrl = parseVideoUrl(videoUrl);
          const hasAssignment = data.isAssignment || data.submission !== null;
          return (
            <>
              <PageMeta title={title} />
              {embedUrl && (
                <iframe
                  src={embedUrl}
                  title={`${t.video}: ${title}`}
                  loading="lazy"
                  allow="fullscreen; picture-in-picture"
                  // The video sites refuse to play without knowing which site embeds them.
                  referrerPolicy="strict-origin-when-cross-origin"
                  className="mb-8 aspect-video w-full rounded-card bg-ink"
                />
              )}
              <header className="mb-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-5 border-b border-line pb-6">
                <div className="min-w-0 flex-1 basis-72">
                  <p className="eyebrow mb-2">
                    {t.module} {current.moduleIndex + 1} • {t.lesson} {current.lessonIndex + 1} •{' '}
                    {formatDuration(durationMinutes)}
                  </p>
                  <h1 className="text-h3">{title}</h1>
                </div>
                {completed ? (
                  <Button
                    variant="secondary"
                    size="small"
                    pending={complete.isPending}
                    onClick={() => complete.mutate(false)}
                  >
                    {t.unmark}
                  </Button>
                ) : (
                  <Button
                    size="small"
                    pending={complete.isPending}
                    onClick={() => complete.mutate(true)}
                  >
                    {!complete.isPending && <Icon name="check" className="size-4" />}
                    {t.mark}
                  </Button>
                )}
              </header>
              {content && <Markdown>{content}</Markdown>}
              {(materials.length > 0 || task) && (
                <div
                  className={`mt-10 grid items-start gap-6 ${materials.length > 0 && task ? 'xl:grid-cols-[minmax(0,359fr)_minmax(0,512fr)]' : ''}`}
                >
                  {materials.length > 0 && <Materials materials={materials} />}
                  {hasAssignment ? (
                    <Assignment lesson={data} />
                  ) : (
                    task && (
                      <section className="rounded-card bg-lilac/60 p-6">
                        <h2 className="mb-3 text-h5">{t.task}</h2>
                        <Markdown>{task}</Markdown>
                      </section>
                    )
                  )}
                </div>
              )}
            </>
          );
        }}
      </QueryView>

      <div className="mt-12 space-y-5 border-t border-line pt-8">
        {course.resumeLessonId === null && (
          <Alert tone="success">
            {t.finished}{' '}
            <Link to="/courses" className="underline underline-offset-4">
              {t.findNext}
            </Link>
          </Alert>
        )}
        {complete.isError && <Alert tone="error">{complete.error.message}</Alert>}
        <nav aria-label={t.lessons} className="flex flex-wrap justify-between gap-3">
          {previous && (
            <ButtonLink variant="secondary" to={lessonUrl(course.id, previous.id)}>
              <Icon name="arrow_back" className="size-4" />
              <span>
                {t.previous}
                <span className="hidden sm:inline">: {previous.title}</span>
              </span>
            </ButtonLink>
          )}
          {next &&
            (completed ? (
              <ButtonLink to={lessonUrl(course.id, next.id)} className="ml-auto">
                <span>
                  {t.next}
                  <span className="hidden sm:inline">: {next.title}</span>
                </span>
                <Icon name="arrow_forward" className="size-4" />
              </ButtonLink>
            ) : (
              <Button
                className="ml-auto"
                disabled={!lesson.isSuccess}
                pending={complete.isPending}
                onClick={() =>
                  complete.mutate(true, {
                    onSuccess: () => void navigate(lessonUrl(course.id, next.id)),
                  })
                }
              >
                {t.completeNext}
                <Icon name="arrow_forward" className="size-4" />
              </Button>
            ))}
        </nav>
      </div>
    </article>
  );
}

function Learning({ course }: { course: LearningCourse }) {
  const { lessonId } = useParams();
  const lessons = course.modules.flatMap((module) => module.lessons);

  // Without a lesson in the address, or with one that was removed, go to where the student stopped.
  if (!lessonId || !lessons.some((lesson) => lesson.id === lessonId)) {
    const target = course.resumeLessonId ?? lessons[0]?.id;
    return target ? <Navigate to={lessonUrl(course.id, target)} replace /> : null;
  }
  return (
    <div className="flex flex-1 flex-col lg:flex-row">
      <aside className="border-b border-line px-4 py-3 sm:px-6 lg:sticky lg:top-[4.0625rem] lg:h-[calc(100dvh-4.0625rem)] lg:w-80 lg:shrink-0 lg:overflow-y-auto lg:border-r lg:border-b-0 lg:px-4 lg:py-6">
        <Outline key={lessonId} course={course} currentId={lessonId} />
      </aside>
      <main
        {...mainProps}
        className="min-w-0 flex-1 bg-white px-4 py-8 outline-none sm:px-6 lg:px-8"
      >
        <LessonView key={lessonId} course={course} lessonId={lessonId} />
      </main>
    </div>
  );
}

/** Nothing but the course: lessons have no site menu and no footer. */
function Frame({ course, children }: { course?: LearningCourse; children: ReactNode }) {
  const { lessonId } = useParams();
  const lesson = course?.modules
    .flatMap((module) => module.lessons)
    .find(({ id }) => id === lessonId);
  const percent = course?.lessonCount
    ? Math.round((course.completedLessons / course.lessonCount) * 100)
    : 0;
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-40 flex h-[4.0625rem] items-center gap-x-5 border-b border-line bg-cream px-4 sm:px-6">
        <Link
          to="/dashboard/courses"
          className="flex min-h-11 shrink-0 items-center gap-2 text-sm font-semibold text-primary hover:text-ink"
        >
          <Icon name="arrow_back" className="size-4" />
          <span className="max-sm:sr-only">{t.back}</span>
        </Link>
        {course && (
          <>
            <Link
              to={`/dashboard/courses/${course.id}`}
              className="min-w-0 flex-1 truncate border-l border-line-strong pl-5 font-serif text-h5 hover:text-primary"
            >
              {course.title}
            </Link>
            <p className="mono shrink-0 text-muted">
              {percent}% <span className="max-sm:sr-only">{t.complete}</span>
            </p>
            <span
              aria-hidden
              className="hidden h-2 w-28 overflow-hidden rounded-full bg-line sm:block"
            >
              <span
                className="block h-full rounded-full bg-primary transition-[width]"
                style={{ width: `${percent}%` }}
              />
            </span>
            {lesson && (
              <ButtonLink
                to="/mentor"
                state={{
                  draft: text.mentor.lessonDraft
                    .replace('{lesson}', lesson.title)
                    .replace('{course}', course.title),
                }}
                variant="dark"
                size="small"
                className="shrink-0 max-sm:px-3"
              >
                <Icon name="wand_stars" className="size-4" />
                <span className="max-sm:sr-only">{text.mentor.ask}</span>
              </ButtonLink>
            )}
          </>
        )}
      </header>
      {children}
    </div>
  );
}

export function LearningPage() {
  const { courseId = '' } = useParams();
  const course = useLearningCourse(courseId);
  if (course.data) {
    return (
      <Frame course={course.data}>
        <Learning course={course.data} />
      </Frame>
    );
  }
  return (
    <Frame>
      <main {...mainProps} className="container-page flex-1 py-12 outline-none">
        {isNotFound(course.error) ? (
          <>
            <PageMeta title={t.notEnrolledTab} />
            <PageHeader title={t.notEnrolledTitle}>{t.notEnrolled}</PageHeader>
            <ButtonLink to="/courses">{t.browse}</ButtonLink>
          </>
        ) : (
          <QueryView query={course} lines={10}>
            {() => null}
          </QueryView>
        )}
      </main>
    </Frame>
  );
}
