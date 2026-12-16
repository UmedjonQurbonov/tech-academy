import type { Forms } from '../forms.ts';

const noun = (one: string): Forms => ({ one, other: `${one}s` });

/** Words that many pages share, and the messages of the site itself. */
export const common = {
  units: {
    lesson: noun('lesson'),
    module: noun('module'),
    week: noun('week'),
    hour: noun('hour'),
    seat: noun('seat'),
    course: noun('course'),
    book: noun('book'),
    title: noun('title'),
    event: noun('event'),
    position: noun('position'),
    post: noun('post'),
    comment: noun('comment'),
    note: noun('note'),
    like: noun('like'),
    question: noun('question'),
    notification: noun('notification'),
  },
  language: 'Language',
  skip: 'Skip to content',
  loading: 'Loading',
  newTab: '(opens in a new tab)',
  cancel: 'Cancel',
  tryAgain: 'Try again',
  wrong: 'Something went wrong. Try again.',
  showPassword: 'Show password',
  hidePassword: 'Hide password',
  pages: 'Pages',
  previous: 'Previous',
  next: 'Next',
  page: (page: number, pages: number) => `Page ${page} of ${pages}`,
  demo: 'Demo',
  closed: 'Closed',
  cancelled: 'Cancelled',
  optional: 'Optional.',
  results: 'Results',
  search: 'Search',
  fewerFilters: 'Try another word or fewer filters.',
  clearFilters: 'Clear all filters',
  haveAccount: 'Already with us?',
  signIn: 'Sign in',
  createAccount: 'Create an account',
  browseCourses: 'Browse courses',
  careerPath: 'Career path',
  type: 'Type',
  anyType: 'Any type',
  level: 'Level',
  anyLevel: 'Any level',
  courseProgress: 'Course progress',
  lessonsDone: (done: number, total: number) =>
    `${done} of ${total} ${total === 1 ? 'lesson' : 'lessons'} completed`,
  list: (items: string[]) =>
    [items.slice(0, -1).join(', '), ...items.slice(-1)].filter(Boolean).join(' and '),
  hours: (count: number) => `${count} h`,
  minutes: (count: number) => `${count} min`,
  cityTime: (city: string) => `${city} time`,
  leave: {
    title: 'Leave without saving?',
    body: 'Your changes on this page will be lost.',
    confirm: 'Discard changes',
  },
  notFound: {
    tab: 'Page not found',
    title: 'We could not find this page',
    body: 'The address may be mistyped, or the page may have moved.',
    home: 'Go to the home page',
  },
  crashed: {
    tab: 'Something went wrong',
    title: 'This page did not load',
    body: 'Check your connection and reload. If it keeps happening, come back a little later.',
    reload: 'Reload the page',
  },
  noAccess: {
    tab: 'No access',
    title: 'You do not have access to this page',
    body: 'It is available to academy staff only.',
    dashboard: 'Go to your dashboard',
  },
};

/**
 * Names of levels, types and roles that students see. English needs none: "PART_TIME" reads well
 * as "Part time", see formatEnum.
 */
export const enums: Record<string, string> = {};
