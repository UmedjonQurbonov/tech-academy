import type { ComponentType } from 'react';
import { createBrowserRouter } from 'react-router';
import { AppShell } from '../components/layout/app-shell.tsx';
import { SiteLayout } from '../components/layout/site-layout.tsx';
import { GuestOnly, RequireAuth } from '../features/auth/guards.tsx';
import { HomePage } from '../features/home/home-page.tsx';
import { NotFoundPage } from './not-found-page.tsx';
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
          page('about', () => import('../features/info/about-page.tsx'), 'AboutPage'),
          page('privacy', () => import('../features/info/privacy-page.tsx'), 'PrivacyPage'),
          page('terms', () => import('../features/info/terms-page.tsx'), 'TermsPage'),
          page(
            'discover',
            () => import('../features/assessment/discover-page.tsx'),
            'DiscoverPage',
          ),
          page(
            'discover/example',
            () => import('../features/assessment/example-page.tsx'),
            'ExamplePage',
          ),
          page(
            'discover/result',
            () => import('../features/assessment/guest-result-page.tsx'),
            'GuestResultPage',
          ),
          page('paths', () => import('../features/paths/paths-page.tsx'), 'PathsPage'),
          page('paths/:slug', () => import('../features/paths/path-page.tsx'), 'PathPage'),
          page('courses', () => import('../features/courses/catalog-page.tsx'), 'CatalogPage'),
          page('courses/:slug', () => import('../features/courses/course-page.tsx'), 'CoursePage'),
          page(
            'reading-room',
            () => import('../features/books/reading-room-page.tsx'),
            'ReadingRoomPage',
          ),
          page('reading-room/:slug', () => import('../features/books/book-page.tsx'), 'BookPage'),
          page(
            'community',
            () => import('../features/community/community-page.tsx'),
            'CommunityPage',
          ),
          {
            path: 'community',
            element: <RequireAuth />,
            children: [
              page('new', () => import('../features/community/post-form-page.tsx'), 'NewPostPage'),
              page(
                'posts/:postId',
                () => import('../features/community/post-page.tsx'),
                'PostPage',
              ),
              page(
                'posts/:postId/edit',
                () => import('../features/community/post-form-page.tsx'),
                'EditPostPage',
              ),
              page(
                'members/:memberId',
                () => import('../features/community/member-page.tsx'),
                'MemberPage',
              ),
            ],
          },
          page('events', () => import('../features/events/events-page.tsx'), 'EventsPage'),
          page('events/:slug', () => import('../features/events/event-page.tsx'), 'EventPage'),
          page(
            'career-center',
            () => import('../features/career/career-center-page.tsx'),
            'CareerCenterPage',
          ),
          page(
            'career-center/:guide',
            () => import('../features/career/guide-page.tsx'),
            'GuidePage',
          ),
          page(
            'career-center/jobs/:slug',
            () => import('../features/career/job-page.tsx'),
            'JobPage',
          ),
          {
            element: <GuestOnly />,
            children: [
              page('login', () => import('../features/auth/login-page.tsx'), 'LoginPage'),
              page('register', () => import('../features/auth/register-page.tsx'), 'RegisterPage'),
            ],
          },
          page(
            'forgot-password',
            () => import('../features/auth/forgot-password-page.tsx'),
            'ForgotPasswordPage',
          ),
          page(
            'reset-password',
            () => import('../features/auth/reset-password-page.tsx'),
            'ResetPasswordPage',
          ),
          {
            path: 'dashboard',
            element: <RequireAuth />,
            children: [
              {
                lazy: async () => ({
                  Component: (await import('../features/dashboard/dashboard-layout.tsx'))
                    .DashboardLayout,
                }),
                children: [
                  page(
                    '',
                    () => import('../features/dashboard/dashboard-page.tsx'),
                    'DashboardPage',
                  ),
                  page(
                    'profile',
                    () => import('../features/dashboard/profile-page.tsx'),
                    'ProfilePage',
                  ),
                  page(
                    'notifications',
                    () => import('../features/notifications/notifications-page.tsx'),
                    'NotificationsPage',
                  ),
                  page(
                    'settings',
                    () => import('../features/dashboard/settings-page.tsx'),
                    'SettingsPage',
                  ),
                  page(
                    'assessment',
                    () => import('../features/assessment/history-page.tsx'),
                    'HistoryPage',
                  ),
                  page(
                    'assessment/:resultId',
                    () => import('../features/assessment/result-page.tsx'),
                    'ResultPage',
                  ),
                  page(
                    'courses',
                    () => import('../features/learning/my-courses-page.tsx'),
                    'MyCoursesPage',
                  ),
                  page(
                    'events',
                    () => import('../features/events/my-events-page.tsx'),
                    'MyEventsPage',
                  ),
                  page(
                    'career',
                    () => import('../features/career/applications-page.tsx'),
                    'ApplicationsPage',
                  ),
                  page(
                    'community',
                    () => import('../features/community/my-community-page.tsx'),
                    'MyCommunityPage',
                  ),
                  page(
                    'bookmarks',
                    () => import('../features/bookmarks/bookmarks-page.tsx'),
                    'BookmarksPage',
                  ),
                ],
              },
            ],
          },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
      // The questions have their own frame without the site menu.
      page(
        'discover/questions',
        () => import('../features/assessment/questions-page.tsx'),
        'QuestionsPage',
      ),
      // One route for a new and an open conversation, so that the chat stays when it gets an address.
      page(
        'mentor/:conversationId?',
        () => import('../features/mentor/mentor-page.tsx'),
        'MentorPage',
      ),
      // So do lessons.
      {
        path: 'dashboard/courses/:courseId',
        element: <RequireAuth />,
        children: [
          page('', () => import('../features/learning/learning-page.tsx'), 'LearningPage'),
          page(
            'lessons/:lessonId',
            () => import('../features/learning/learning-page.tsx'),
            'LearningPage',
          ),
        ],
      },
      {
        path: 'admin',
        lazy: async () => ({
          Component: (await import('../features/manage/manage-layout.tsx')).ManageLayout,
        }),
        children: [
          {
            element: <RequireAuth roles={['TEACHER', 'MODERATOR', 'ADMIN']} />,
            children: [
              page('', () => import('../features/manage/manage-layout.tsx'), 'ManageIndex'),
            ],
          },
          {
            element: <RequireAuth roles={['MODERATOR', 'ADMIN']} />,
            children: [
              page('community', () => import('../features/manage/reports-page.tsx'), 'ReportsPage'),
              page('books', () => import('../features/manage/books-page.tsx'), 'BooksPage'),
              page('books/new', () => import('../features/manage/book-page.tsx'), 'NewBookPage'),
              page('books/:bookId', () => import('../features/manage/book-page.tsx'), 'BookPage'),
              page(
                'book-lists',
                () => import('../features/manage/book-lists-page.tsx'),
                'BookListsPage',
              ),
              page(
                'book-lists/new',
                () => import('../features/manage/book-list-page.tsx'),
                'NewBookListPage',
              ),
              page(
                'book-lists/:listId',
                () => import('../features/manage/book-list-page.tsx'),
                'BookListPage',
              ),
            ],
          },
          {
            element: <RequireAuth roles={['TEACHER', 'ADMIN']} />,
            children: [
              page('courses', () => import('../features/manage/courses-page.tsx'), 'CoursesPage'),
              page(
                'courses/new',
                () => import('../features/manage/course-page.tsx'),
                'NewCoursePage',
              ),
              page(
                'courses/:courseId',
                () => import('../features/manage/course-page.tsx'),
                'CoursePage',
              ),
              page(
                'courses/:courseId/cohorts/new',
                () => import('../features/manage/cohort-page.tsx'),
                'NewCohortPage',
              ),
              page('cohorts', () => import('../features/manage/cohorts-page.tsx'), 'CohortsPage'),
              page(
                'cohorts/:cohortId',
                () => import('../features/manage/cohort-page.tsx'),
                'CohortPage',
              ),
              page(
                'submissions',
                () => import('../features/manage/submissions-page.tsx'),
                'SubmissionsPage',
              ),
              page(
                'submissions/:submissionId',
                () => import('../features/manage/submission-page.tsx'),
                'SubmissionPage',
              ),
              page(
                'courses/:courseId/modules/:moduleId/lessons/new',
                () => import('../features/manage/lesson-page.tsx'),
                'NewLessonPage',
              ),
              page(
                'courses/:courseId/lessons/:lessonId',
                () => import('../features/manage/lesson-page.tsx'),
                'EditLessonPage',
              ),
              {
                element: <RequireAuth roles={['ADMIN']} />,
                children: [
                  page(
                    'overview',
                    () => import('../features/manage/overview-page.tsx'),
                    'OverviewPage',
                  ),
                  page('users', () => import('../features/manage/users-page.tsx'), 'UsersPage'),
                  page('events', () => import('../features/manage/events-page.tsx'), 'EventsPage'),
                  page(
                    'events/new',
                    () => import('../features/manage/event-page.tsx'),
                    'NewEventPage',
                  ),
                  page(
                    'events/:eventId',
                    () => import('../features/manage/event-page.tsx'),
                    'EventPage',
                  ),
                  page('jobs', () => import('../features/manage/jobs-page.tsx'), 'JobsPage'),
                  page('jobs/new', () => import('../features/manage/job-page.tsx'), 'NewJobPage'),
                  page('jobs/:jobId', () => import('../features/manage/job-page.tsx'), 'JobPage'),
                ],
              },
            ],
          },
        ],
      },
    ],
  },
]);
