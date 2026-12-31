import { LogOut } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { logout } from '../redux/authSlice';
import { getPostLoginPath } from '../utils/authNavigation';

const roleLabels = {
  customer: 'Customer',
  restaurant: 'Restaurant Owner',
  delivery: 'Delivery Partner',
  admin: 'Admin',
};

const roleLinks = {
  customer: [
    { label: 'Home', to: '/customer/dashboard' },
    { label: 'Restaurants', to: '/restaurants' },
    { label: 'Cart', to: '/cart' },
    { label: 'My orders', to: '/orders' },
    { label: 'Addresses', to: '/addresses' },
  ],
  restaurant: [
    { label: 'Home', to: '/restaurant/dashboard' },
    { label: 'Orders', to: '/restaurant/orders' },
    { label: 'Menu', to: '/restaurant/foods' },
  ],
  delivery: [
    { label: 'Home', to: '/delivery/dashboard' },
    { label: 'My deliveries', to: '/delivery/dashboard?view=current' },
    { label: 'Completed', to: '/delivery/dashboard?view=completed' },
  ],
  admin: [
    { label: 'Home', to: '/admin/dashboard' },
    { label: 'Users', to: '/admin/dashboard?tab=Users' },
    { label: 'Restaurants', to: '/admin/dashboard?tab=Restaurants' },
    { label: 'Orders', to: '/admin/dashboard?tab=Orders' },
    { label: 'Coupons', to: '/admin/dashboard?tab=Coupons' },
  ],
};

function isLinkActive(location, to) {
  const [path, query] = to.split('?');
  if (location.pathname !== path) {
    return path !== '/' && location.pathname.startsWith(`${path}/`);
  }

  if (!query) {
    return !location.search;
  }

  const [key, value] = query.split('=');
  return new URLSearchParams(location.search).get(key) === value;
}

function SideMenu() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useSelector((state) => state.auth);

  if (!user) {
    return null;
  }

  const roleLabel = roleLabels[user.role] || user.role;

  function handleLogout() {
    dispatch(logout());
    navigate('/login', { replace: true });
  }

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white shadow-sm">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 gap-y-3 px-4 py-3 sm:px-6">
        <Link
          to={getPostLoginPath(user.role)}
          className="shrink-0 text-xl font-extrabold text-brand-700"
        >
          FoodExpress
        </Link>

        <div className="min-w-0 flex-1 sm:flex-none">
          <p className="truncate text-sm font-bold text-slate-900">{user.name}</p>
          <div className="mt-0.5 flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-bold text-brand-800">
              {roleLabel}
            </span>
            <span className="hidden text-xs text-slate-500 md:inline">
              You are logged in as {roleLabel}
            </span>
          </div>
        </div>

        <nav
          aria-label={`${roleLabel} navigation`}
          className="order-3 flex w-full gap-1 overflow-x-auto pb-0.5 sm:order-none sm:w-auto sm:flex-1 sm:justify-center"
        >
          {(roleLinks[user.role] || []).map((link) => {
            const active = isLinkActive(location, link.to);
            return (
              <Link
                key={link.to}
                to={link.to}
                aria-current={active ? 'page' : undefined}
                className={`shrink-0 rounded-lg px-3 py-2 text-sm font-semibold transition ${
                  active
                    ? 'bg-brand-600 text-white'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-xl border border-slate-300 px-3 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50 sm:px-4"
        >
          <LogOut size={17} />
          <span>Logout</span>
        </button>
      </div>
    </header>
  );
}

export default SideMenu;
