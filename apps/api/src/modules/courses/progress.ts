interface Outline {
  modules: { lessons: { id: string }[] }[];
}

/** Progress over the lessons that exist now, so edits to a course never push it past 100%. */
export function summariseProgress({ modules }: Outline, completedIds: ReadonlySet<string>) {
  const lessons = modules.flatMap((module) => module.lessons);
  const next = lessons.find((lesson) => !completedIds.has(lesson.id));
  return {
    completedLessons: lessons.filter((lesson) => completedIds.has(lesson.id)).length,
    resumeLessonId: next?.id ?? null,
  };
}
