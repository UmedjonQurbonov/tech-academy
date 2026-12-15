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
      'Fifteen short questions about what you enjoy, and digital careers where it is useful. Free, without an account.',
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
  '/login': { title: 'Log in', description: 'Log in to Women in Tech Academy.' },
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
