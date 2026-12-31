import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { LogOut, Menu, ShoppingBag, UtensilsCrossed, X } from 'lucide-react';
import { logout } from '../redux/authSlice';
import { getPostLoginPath } from '../utils/authNavigation';

const navLinks = [
  { label: 'Home', to: '/' },
  { label: 'Menu', to: '/restaurants' },
  { label: 'Cart', to: '/cart' },
  { label: 'Orders', to: '/orders' },
];

function linkClass({ isActive, cart }) {
  const base =
    'block rounded-xl px-3 py-2 text-sm font-semibold transition';
  if (isActive) return `${base} bg-brand-600 text-white`;
  return cart
    ? `${base} text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white`
    : `${base} text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white`;
}

function Navbar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const cartItems = useSelector((state) => state.cart.cart?.items || []);
  const [isOpen, setIsOpen] = useState(false);

  const cartCount =
    cartItems.reduce((total, item) => total + Number(item.quantity || 0), 0) ||
    0;

  function handleLogout() {
    dispatch(logout());
    navigate('/login', { replace: true });
  }

  const dashboardLink = user
    ? getPostLoginPath(user.role)
    : '/';
  const dashboardLabel = user ? 'Dashboard' : 'Home';

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/90">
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

        <nav
          className="hidden md:flex items-center gap-1 sm:gap-2"
          aria-label="Primary"
        >
          {navLinks.map((link) => {
            const isCart = link.label === 'Cart';
            return (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                className={({ isActive }) =>
                  linkClass({ isActive, cart: isCart })
                }
              >
                {isCart ? (
                  <>
                    <ShoppingBag size={17} className="mr-1.5 shrink-0" />
                    {link.label}
                    {cartCount > 0 && (
                      <span
                        className="inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-bold bg-brand-600 text-white"
                      >
                        {cartCount}
                      </span>
                    )}
                  </>
                ) : (
                  link.label
                )}
              </NavLink>
            );
          })}
          <NavLink
            to={dashboardLink}
            className="fe-btn-primary !px-3.5 !py-2"
          >
            {dashboardLabel}
          </NavLink>
          {user ? (
            <button
              type="button"
              onClick={handleLogout}
              className="fe-btn-secondary !px-3.5 !py-2"
            >
              Logout
            </button>
          ) : (
            <>
              <Link
                to="/login"
                className="fe-btn-secondary !px-3 !py-2 sm:!px-4"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="fe-btn-primary !px-3 !py-2 sm:!px-4"
              >
                Sign Up
              </Link>
            </>
          )}
        </nav>

        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-label="Toggle menu"
          aria-expanded={isOpen}
          className="md:hidden grid h-10 w-10 place-items-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-sm dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
        >
          {isOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      <div className={`md:hidden border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 ${isOpen ? '' : 'hidden'}`}>
        <div className="flex items-center justify-between px-4 py-3">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Menu</h2>
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            aria-label="Close menu"
            className="grid h-9 w-9 place-items-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <X size={18} />
          </button>
        </div>
        <div className="px-4 py-2 space-y-2">
          {navLinks.map((link) => {
            const isCart = link.label === 'Cart';
            return (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                onClick={() => setIsOpen(false)}
                className={({ isActive }) =>
                  linkClass({ isActive, cart: isCart })
                }
              >
                {isCart ? `${link.label} (${cartCount})` : link.label}
              </NavLink>
            );
          })}
          <NavLink
            to={dashboardLink}
            onClick={() => setIsOpen(false)}
            className="block rounded-xl px-3 py-2 text-sm font-semibold bg-brand-600 text-white"
          >
            {dashboardLabel}
          </NavLink>
          {user ? (
            <button
              type="button"
              onClick={() => {
                handleLogout();
                setIsOpen(false);
              }}
              className="block w-full text-left rounded-xl px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Logout
            </button>
          ) : (
            <>
              <Link
                to="/login"
                onClick={() => setIsOpen(false)}
                className="block rounded-xl px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                Login
              </Link>
              <Link
                to="/register"
                onClick={() => setIsOpen(false)}
                className="block rounded-xl px-3 py-2 text-sm font-semibold text-brand-600 hover:bg-slate-50 dark:text-brand-400 dark:hover:bg-slate-800"
              >
                Sign Up
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

export default Navbar;
