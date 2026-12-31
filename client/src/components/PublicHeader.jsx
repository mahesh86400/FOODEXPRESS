import { UtensilsCrossed } from 'lucide-react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { getPostLoginPath } from '../utils/authNavigation';
import ThemeToggle from './ThemeToggle';

function PublicHeader() {
  const { user } = useSelector((state) => state.auth);

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/95 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/90">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link
          to="/"
          className="flex shrink-0 items-center gap-2 text-lg font-extrabold tracking-tight text-slate-950 dark:text-white"
        >
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-sm">
            <UtensilsCrossed size={18} />
          </span>
          <span className="hidden min-[400px]:inline">
            Food<span className="text-brand-600 dark:text-brand-400">Express</span>
          </span>
        </Link>

        <nav className="flex items-center gap-1.5 sm:gap-2.5" aria-label="Primary">
          <Link
            to="/"
            className="rounded-xl px-2.5 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white sm:px-3"
          >
            Home
          </Link>
          {user ? (
            <Link
              to={getPostLoginPath(user.role)}
              className="fe-btn-primary !px-3.5 !py-2"
            >
              Dashboard
            </Link>
          ) : (
            <>
              <Link to="/login" className="fe-btn-secondary !px-3 !py-2 sm:!px-4">
                Login
              </Link>
              <Link to="/register" className="fe-btn-primary !px-3 !py-2 sm:!px-4">
                Sign Up
              </Link>
            </>
          )}
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}

export default PublicHeader;
