import { createBrowserRouter } from 'react-router';
import { RootLayout } from '../components/layout/root-layout.tsx';
import { GuestOnly, RequireAuth } from '../features/auth/guards.tsx';
import { HomePage } from '../features/home/home-page.tsx';
import { NotFoundPage } from './not-found-page.tsx';
import { RouteErrorPage } from './route-error-page.tsx';

// Pages other than Home load on demand, which keeps admin code out of the public bundle.
export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    errorElement: <RouteErrorPage />,
    hydrateFallbackElement: <></>,
    children: [
      { index: true, element: <HomePage /> },
      {
        element: <GuestOnly />,
        children: [
          {
            path: 'login',
            lazy: async () => ({
              Component: (await import('../features/auth/login-page.tsx')).LoginPage,
            }),
          },
          {
            path: 'register',
            lazy: async () => ({
              Component: (await import('../features/auth/register-page.tsx')).RegisterPage,
            }),
          },
        ],
      },
      {
        path: 'forgot-password',
        lazy: async () => ({
          Component: (await import('../features/auth/forgot-password-page.tsx')).ForgotPasswordPage,
        }),
      },
      {
        path: 'reset-password',
        lazy: async () => ({
          Component: (await import('../features/auth/reset-password-page.tsx')).ResetPasswordPage,
        }),
      },
      {
        element: <RequireAuth />,
        children: [
          {
            path: 'dashboard',
            lazy: async () => ({
              Component: (await import('../features/dashboard/dashboard-page.tsx')).DashboardPage,
            }),
          },
          {
            path: 'dashboard/profile',
            lazy: async () => ({
              Component: (await import('../features/dashboard/profile-page.tsx')).ProfilePage,
            }),
          },
        ],
      },
      {
        element: <RequireAuth roles={['ADMIN']} />,
        children: [
          {
            path: 'admin/users',
            lazy: async () => ({
              Component: (await import('../features/admin/users-page.tsx')).UsersPage,
            }),
          },
        ],
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);
