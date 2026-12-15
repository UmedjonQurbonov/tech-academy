import { Navigate, Outlet } from 'react-router';
import { SectionNav } from '../../components/shared/section-nav.tsx';
import { useSession } from '../auth/session.ts';

const teacherLinks = [{ to: '/admin/courses', label: 'Courses' }];
const adminLinks = [
  ...teacherLinks,
  { to: '/admin/events', label: 'Events' },
  { to: '/admin/jobs', label: 'Jobs' },
  { to: '/admin/users', label: 'Users' },
];

export function ManageLayout() {
  const isAdmin = useSession().data?.user?.role === 'ADMIN';
  return (
    <>
      <SectionNav label="Management" links={isAdmin ? adminLinks : teacherLinks} />
      <div className="container-page py-10">
        <Outlet />
      </div>
    </>
  );
}

export const ManageIndex = () => <Navigate to="/admin/courses" replace />;
