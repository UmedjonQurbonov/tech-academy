/** Sample cohorts. `inDays` counts from the day of seeding, so that they are always ahead. */
export const demoCohorts = [
  {
    course: 'demo-first-steps-in-web-development',
    inDays: 21,
    weeks: 2,
    weeklyHours: 3,
    language: 'ENGLISH',
    schedule: 'Tuesdays, 18:00 to 19:30, Dushanbe time',
    meetingUrl: 'https://example.com/demo-web-cohort',
    capacity: 12,
  },
  {
    course: 'demo-design-a-small-app-screen',
    inDays: 35,
    weeks: 3,
    weeklyHours: 4,
    language: 'RUSSIAN',
    schedule: 'Saturdays, 11:00 to 13:00, Dushanbe time',
    meetingUrl: 'https://example.com/demo-design-cohort',
    capacity: 10,
  },
] as const;
