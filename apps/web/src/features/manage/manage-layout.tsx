import { Navigate, NavLink, Outlet } from 'react-router';
import { useSession } from '../auth/session.ts';

const tab =
  'inline-flex min-h-11 items-center border-b-2 border-transparent text-sm font-semibold ' +
  'hover:border-rose aria-[current=page]:border-violet';

export function ManageLayout() {
  const isAdmin = useSession().data?.user?.role === 'ADMIN';
  return (
    <>
      <nav aria-label="Management" className="border-b border-line bg-white">
        <div className="container-page flex gap-8">
          <NavLink to="/admin/courses" className={tab}>
            Courses
          </NavLink>
          {isAdmin && (
            <NavLink to="/admin/users" className={tab}>
              Users
            </NavLink>
          )}
        </div>
      </nav>
      <div className="container-page py-10">
        <Outlet />
      </div>
    </>
  );
}

export const ManageIndex = () => <Navigate to="/admin/courses" replace />;
