import { useEffect, useState } from 'react';
import { LogOut, Menu, X } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { logout } from '../redux/authSlice';

const roleLabels = {
  customer: 'Customer',
  restaurant: 'Restaurant owner',
  delivery: 'Delivery partner',
  admin: 'Administrator',
};

const roleLinks = {
  customer: [
    { label: 'Restaurants', to: '/restaurants' },
    { label: 'Cart', to: '/cart' },
    { label: 'Addresses', to: '/addresses' },
    { label: 'My orders', to: '/orders' },
  ],
  restaurant: [
    { label: 'Restaurant dashboard', to: '/restaurant/dashboard' },
    { label: 'Food menu', to: '/restaurant/foods' },
    { label: 'Restaurant orders', to: '/restaurant/orders' },
  ],
  delivery: [
    { label: 'Delivery dashboard', to: '/delivery/dashboard' },
  ],
  admin: [
    { label: 'Admin dashboard', to: '/admin/dashboard' },
  ],
};

function SideMenu() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useSelector((state) => state.auth);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    setIsOpen(false);
  }, [location.pathname]);

  if (!user) {
    return null;
  }

  function handleLogout() {
    dispatch(logout());
    setIsOpen(false);
    navigate('/login', { replace: true });
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label="Open user menu"
        className="fixed left-4 top-4 z-[70] rounded-xl bg-slate-900 p-3 text-white shadow-lg"
      >
        <Menu size={22} />
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-[80]">
          <button
            type="button"
            aria-label="Close user menu"
            onClick={() => setIsOpen(false)}
            className="absolute inset-0 bg-slate-950/40"
          />
          <aside className="absolute left-0 top-0 h-full w-full max-w-sm overflow-y-auto bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold">User menu</h2>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close user menu"
                className="rounded-lg p-2 hover:bg-slate-100"
              >
                <X size={22} />
              </button>
            </div>

            <div className="mt-6 rounded-2xl bg-slate-100 p-4">
              <p className="text-lg font-bold">{user.name}</p>
              <p className="mt-1 text-sm text-slate-600">{user.email}</p>
              <p className="mt-3 text-sm">
                <span className="font-semibold">Role:</span>{' '}
                {roleLabels[user.role] || user.role}
              </p>
              <p className="mt-1 break-all text-sm">
                <span className="font-semibold">User ID:</span> {user._id}
              </p>
            </div>

            <nav className="mt-6 space-y-2">
              {(roleLinks[user.role] || []).map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  className="block rounded-xl px-4 py-3 font-semibold hover:bg-slate-100"
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            <button
              type="button"
              onClick={handleLogout}
              className="mt-8 flex w-full items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-3 font-semibold text-white"
            >
              <LogOut size={18} />
              Logout
            </button>
          </aside>
        </div>
      )}
    </>
  );
}

export default SideMenu;
