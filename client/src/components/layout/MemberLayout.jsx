import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import Logo from '../common/Logo';
import Icon from '../common/Icon';
import { useAuth } from '../../context/AuthContext';
import { initials } from '../../utils/format';

export default function MemberLayout() {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  const signOut = () => {
    logout();
    navigate('/');
  };

  const linkClass = ({ isActive }) =>
    `whitespace-nowrap rounded-lg px-2.5 py-2 text-sm font-medium transition sm:px-3 ${
      isActive ? 'bg-primary-900 text-white' : 'text-ink/70 hover:bg-primary-900/5'
    }`;

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 border-b border-primary-900/5 bg-white/90 backdrop-blur">
        <div className="container-page flex h-16 items-center justify-between gap-2 sm:gap-3">
          <Logo to="/" compact />
          <nav className="flex min-w-0 items-center gap-0.5 sm:gap-1">
            <NavLink to="/" end className={linkClass}>
              Home
            </NavLink>
            <NavLink to="/dashboard" end className={linkClass}>
              Library
            </NavLink>
            <NavLink to="/dashboard/account" className={linkClass}>
              Account
            </NavLink>
            {isAdmin && (
              <NavLink to="/admin" className={linkClass}>
                Admin
              </NavLink>
            )}
          </nav>
          <div className="flex shrink-0 items-center gap-2">
            <span className="hidden h-9 w-9 items-center justify-center rounded-full bg-gold-100 text-xs font-bold text-gold-600 sm:flex">
              {initials(user?.name)}
            </span>
            <button onClick={signOut} className="rounded-lg p-2 text-ink/50 hover:bg-primary-900/5 hover:text-ink" title="Log out">
              <Icon name="logout" />
            </button>
          </div>
        </div>
      </header>
      <main className="container-page py-6 sm:py-8">
        <Outlet />
      </main>
    </div>
  );
}
