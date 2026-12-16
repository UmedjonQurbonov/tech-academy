export interface PageInfo {
  title: string;
  description: string;
}

export const SITE_NAME = 'Women in Tech Academy';

/**
 * Titles and descriptions of fixed public pages. The site uses them while navigating, and the API
 * puts them into the HTML it serves, because most link previews do not run JavaScript.
 */
export const PUBLIC_PAGES = {
  '/': {
    title: 'Your Potential. Your Path. Your Future.',
    description:
      'An academy that helps women explore their strengths, choose a digital career path and learn at their own pace.',
  },
  '/about': {
    title: 'About the academy',
    description:
      'Why Women in Tech Academy exists, what we believe about talent and how learning here works.',
  },
  '/discover': {
    title: 'Discover yourself',
    description:
      'Twenty short questions about how you think and what you enjoy, and digital careers where it is useful. Free, without an account.',
  },
  '/paths': {
    title: 'Career paths',
    description:
      'Explore digital careers in code, design, data, product, marketing and communication, and see what each is like day to day.',
  },
  '/courses': {
    title: 'Courses',
    description:
      'Browse courses for digital careers by direction, level, length and format, and learn at your own pace.',
  },
  '/mentor': {
    title: 'Aira, the AI mentor',
    description:
      'Ask about careers in technology, plan your studies and get ideas explained in plain words by the AI mentor of the academy.',
  },
  '/reading-room': {
    title: 'The Reading Room',
    description:
      'The book club of Women in Tech Academy: a book each month, reading lists and discussions beyond technology.',
  },
  '/community': {
    title: 'Community',
    description:
      'Boards where members of Women in Tech Academy ask for help, share projects and talk about work and study.',
  },
  '/events': {
    title: 'Events',
    description:
      'Workshops, webinars and meetups of Women in Tech Academy, with times shown in your own time zone.',
  },
  '/career-center': {
    title: 'Career Center',
    description:
      'Jobs and internships in digital careers, and practical guides to a resume, a portfolio and interviews.',
  },
  '/career-center/resume': {
    title: 'A resume that shows what you can do',
    description: 'How to write a one-page resume for a first job in tech, even without experience.',
  },
  '/career-center/portfolio': {
    title: 'A portfolio from small projects',
    description:
      'What to put in a first portfolio and how to describe a project so it is understood.',
  },
  '/career-center/interview': {
    title: 'Preparing for an interview',
    description: 'What happens in an interview for a digital job and how to prepare calmly.',
  },
  '/career-center/internships': {
    title: 'Finding an internship',
    description:
      'Where to look for internships, how to write to a company and how to spot a bad offer.',
  },
  '/login': { title: 'Sign in', description: 'Sign in to Women in Tech Academy.' },
  '/register': {
    title: 'Create your account',
    description: 'Join Women in Tech Academy and start learning at your own pace.',
  },
  '/forgot-password': {
    title: 'Reset your password',
    description: 'Request a link to choose a new password.',
  },
  '/reset-password': {
    title: 'Choose a new password',
    description: 'Choose a new password for your account.',
  },
  '/privacy': {
    title: 'Privacy Policy',
    description: 'What data Women in Tech Academy stores, why, and what choices you have.',
  },
  '/terms': {
    title: 'Terms of Service',
    description: 'The rules for using Women in Tech Academy.',
  },
} satisfies Record<string, PageInfo>;

export type PublicPagePath = keyof typeof PUBLIC_PAGES;

export const pageTitle = (title: string) => `${title} | ${SITE_NAME}`;
