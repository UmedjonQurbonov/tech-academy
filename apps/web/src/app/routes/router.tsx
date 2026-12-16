import type { ComponentType } from 'react';
import { createBrowserRouter } from 'react-router';
import { HomePage } from '@/pages/home';
import { NotFoundPage } from '@/shared/ui';
import { AppShell } from '../layouts/app-shell.tsx';
import { SiteLayout } from '../layouts/site-layout.tsx';
import { GuestOnly, RequireAuth } from './guards.tsx';
import { RouteErrorPage } from './route-error-page.tsx';

/** A page whose code loads on demand, which keeps staff pages out of the public bundle. */
const page = <K extends string>(
  path: string,
  load: () => Promise<Record<K, ComponentType>>,
  name: K,
) => ({
  path,
  lazy: async () => ({ Component: (await load())[name] }),
});

export const router = createBrowserRouter([
  {
    element: <AppShell />,
    errorElement: <RouteErrorPage />,
    hydrateFallbackElement: <></>,
    children: [
      {
        element: <SiteLayout />,
        children: [
          { index: true, element: <HomePage /> },
          page('about', () => import('@/pages/info/about'), 'AboutPage'),
          page('privacy', () => import('@/pages/info/legal'), 'PrivacyPage'),
          page('terms', () => import('@/pages/info/legal'), 'TermsPage'),
          page('discover', () => import('@/pages/assessment/discover'), 'DiscoverPage'),
          page('discover/example', () => import('@/pages/assessment/example'), 'ExamplePage'),
          page(
            'discover/result',
            () => import('@/pages/assessment/guest-result'),
            'GuestResultPage',
          ),
          page('paths', () => import('@/pages/career-paths/paths'), 'PathsPage'),
          page('paths/:slug', () => import('@/pages/career-paths/path'), 'PathPage'),
          page('courses', () => import('@/pages/courses/catalog'), 'CatalogPage'),
          page('courses/:slug', () => import('@/pages/courses/course'), 'CoursePage'),
          page('reading-room', () => import('@/pages/books/reading-room'), 'ReadingRoomPage'),
          page('reading-room/:slug', () => import('@/pages/books/book'), 'BookPage'),
          page('community', () => import('@/pages/community/community'), 'CommunityPage'),
          {
            path: 'community',
            element: <RequireAuth />,
            children: [
              page('new', () => import('@/pages/community/post-form'), 'NewPostPage'),
              page('posts/:postId', () => import('@/pages/community/post'), 'PostPage'),
              page(
                'posts/:postId/edit',
                () => import('@/pages/community/post-form'),
                'EditPostPage',
              ),
              page('members/:memberId', () => import('@/pages/community/member'), 'MemberPage'),
            ],
          },
          page('events', () => import('@/pages/events/events'), 'EventsPage'),
          page('events/:slug', () => import('@/pages/events/event'), 'EventPage'),
          page('career-center', () => import('@/pages/career/career-center'), 'CareerCenterPage'),
          page('career-center/:guide', () => import('@/pages/career/guide'), 'GuidePage'),
          page('career-center/jobs/:slug', () => import('@/pages/career/job'), 'JobPage'),
          {
            element: <GuestOnly />,
            children: [
              page('login', () => import('@/pages/account/auth'), 'LoginPage'),
              page('register', () => import('@/pages/account/auth'), 'RegisterPage'),
            ],
          },
          page('forgot-password', () => import('@/pages/account/auth'), 'ForgotPasswordPage'),
          page('reset-password', () => import('@/pages/account/auth'), 'ResetPasswordPage'),
          {
            path: 'dashboard',
            element: <RequireAuth />,
            children: [
              {
                lazy: async () => ({
                  Component: (await import('../layouts/dashboard-layout.tsx')).DashboardLayout,
                }),
                children: [
                  page('', () => import('@/pages/account/dashboard'), 'DashboardPage'),
                  page('profile', () => import('@/pages/account/profile'), 'ProfilePage'),
                  page(
                    'notifications',
                    () => import('@/pages/account/notifications'),
                    'NotificationsPage',
                  ),
                  page('settings', () => import('@/pages/account/settings'), 'SettingsPage'),
                  page('assessment', () => import('@/pages/assessment/history'), 'HistoryPage'),
                  page(
                    'assessment/:resultId',
                    () => import('@/pages/assessment/result'),
                    'ResultPage',
                  ),
                  page('courses', () => import('@/pages/courses/my-courses'), 'MyCoursesPage'),
                  page('events', () => import('@/pages/events/my-events'), 'MyEventsPage'),
                  page(
                    'career',
                    () => import('@/pages/career/my-applications'),
                    'ApplicationsPage',
                  ),
                  page(
                    'community',
                    () => import('@/pages/community/my-community'),
                    'MyCommunityPage',
                  ),
                  page('bookmarks', () => import('@/pages/account/bookmarks'), 'BookmarksPage'),
                ],
              },
            ],
          },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
      // The questions have their own frame without the site menu.
      page('discover/questions', () => import('@/pages/assessment/questions'), 'QuestionsPage'),
      // One route for a new and an open conversation, so that the chat stays when it gets an address.
      page('mentor/:conversationId?', () => import('@/pages/mentor'), 'MentorPage'),
      // So do lessons.
      {
        path: 'dashboard/courses/:courseId',
        element: <RequireAuth />,
        children: [
          page('', () => import('@/pages/courses/learning'), 'LearningPage'),
          page('lessons/:lessonId', () => import('@/pages/courses/learning'), 'LearningPage'),
        ],
      },
      {
        path: 'admin',
        lazy: async () => ({
          Component: (await import('../layouts/manage-layout.tsx')).ManageLayout,
        }),
        children: [
          {
            element: <RequireAuth roles={['TEACHER', 'MODERATOR', 'ADMIN']} />,
            children: [page('', () => import('../layouts/manage-layout.tsx'), 'ManageIndex')],
          },
          {
            element: <RequireAuth roles={['MODERATOR', 'ADMIN']} />,
            children: [
              page('community', () => import('@/pages/manage/reports'), 'ReportsPage'),
              page('books', () => import('@/pages/manage/books'), 'BooksPage'),
              page('books/new', () => import('@/pages/manage/book'), 'NewBookPage'),
              page('books/:bookId', () => import('@/pages/manage/book'), 'BookPage'),
              page('book-lists', () => import('@/pages/manage/book-lists'), 'BookListsPage'),
              page('book-lists/new', () => import('@/pages/manage/book-list'), 'NewBookListPage'),
              page('book-lists/:listId', () => import('@/pages/manage/book-list'), 'BookListPage'),
            ],
          },
          {
            element: <RequireAuth roles={['TEACHER', 'ADMIN']} />,
            children: [
              page('courses', () => import('@/pages/manage/courses'), 'CoursesPage'),
              page('courses/new', () => import('@/pages/manage/course'), 'NewCoursePage'),
              page('courses/:courseId', () => import('@/pages/manage/course'), 'CoursePage'),
              page(
                'courses/:courseId/cohorts/new',
                () => import('@/pages/manage/cohort'),
                'NewCohortPage',
              ),
              page('cohorts', () => import('@/pages/manage/cohorts'), 'CohortsPage'),
              page('cohorts/:cohortId', () => import('@/pages/manage/cohort'), 'CohortPage'),
              page('submissions', () => import('@/pages/manage/submissions'), 'SubmissionsPage'),
              page(
                'submissions/:submissionId',
                () => import('@/pages/manage/submission'),
                'SubmissionPage',
              ),
              page(
                'courses/:courseId/modules/:moduleId/lessons/new',
                () => import('@/pages/manage/lesson'),
                'NewLessonPage',
              ),
              page(
                'courses/:courseId/lessons/:lessonId',
                () => import('@/pages/manage/lesson'),
                'EditLessonPage',
              ),
              {
                element: <RequireAuth roles={['ADMIN']} />,
                children: [
                  page('overview', () => import('@/pages/manage/overview'), 'OverviewPage'),
                  page('users', () => import('@/pages/manage/users'), 'UsersPage'),
                  page('events', () => import('@/pages/manage/events'), 'EventsPage'),
                  page('events/new', () => import('@/pages/manage/event'), 'NewEventPage'),
                  page('events/:eventId', () => import('@/pages/manage/event'), 'EventPage'),
                  page('jobs', () => import('@/pages/manage/jobs'), 'JobsPage'),
                  page('jobs/new', () => import('@/pages/manage/job'), 'NewJobPage'),
                  page('jobs/:jobId', () => import('@/pages/manage/job'), 'JobPage'),
                ],
              },
            ],
          },
        ],
      },
    ],
  },
]);
