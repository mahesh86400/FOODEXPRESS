import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import AuthLayout from '../../components/auth/AuthLayout';
import FormField from '../../components/auth/FormField';
import { AuthFormSkeleton } from '../../components/loading/Skeleton';
import { clearError, login } from '../../redux/authSlice';
import { DEMO_LOGIN_DATA } from '../../utils/demoData';
import { getPostLoginPath } from '../../utils/authNavigation';

const loginRoles = [
  {
    value: 'customer',
    label: 'Customer',
    description: 'Order food and track delivery.',
  },
  {
    value: 'restaurant',
    label: 'Restaurant owner',
    description: 'Manage your restaurant and orders.',
  },
  {
    value: 'delivery',
    label: 'Delivery partner',
    description: 'View and complete assigned deliveries.',
  },
  {
    value: 'admin',
    label: 'Admin',
    description: 'Manage users, restaurants, orders, and coupons.',
  },
];

const roleDemoEmails = {
  customer: 'customer@foodexpress.demo',
  restaurant: 'owner@foodexpress.demo',
  delivery: 'delivery@foodexpress.demo',
  admin: 'admin@foodexpress.demo',
};

function LoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { loading, error, user } = useSelector((state) => state.auth);
  const [formData, setFormData] = useState(DEMO_LOGIN_DATA);
  const [role, setRole] = useState(() => {
    const requestedRole = searchParams.get('role');
    return loginRoles.some((item) => item.value === requestedRole)
      ? requestedRole
      : 'customer';
  });

  useEffect(() => {
    if (user) {
      navigate(getPostLoginPath(user.role), { replace: true });
    }
  }, [navigate, user]);

  useEffect(() => {
    return () => dispatch(clearError());
  }, [dispatch]);

  function handleChange(event) {
    setFormData({ ...formData, [event.target.name]: event.target.value });
  }

  function handleSubmit(event) {
    event.preventDefault();
    dispatch(login({ ...formData, role }));
  }

  function handleRoleChange(nextRole) {
    setRole(nextRole);
    setFormData((current) => ({
      ...current,
      email: roleDemoEmails[nextRole],
    }));
  }

  if (loading) {
    return (
      <AuthLayout title="Welcome back" subtitle="Login to continue to FoodExpress">
        <AuthFormSkeleton />
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title="Welcome back" subtitle="Login to continue to FoodExpress">
      <form onSubmit={handleSubmit} className="space-y-5">
        <fieldset>
          <legend className="mb-2 block text-sm font-semibold text-slate-700">
            Choose your login
          </legend>
          <div className="grid grid-cols-2 gap-2">
            {loginRoles.map((item) => (
              <button
                key={item.value}
                type="button"
                aria-pressed={role === item.value}
                onClick={() => handleRoleChange(item.value)}
                className={`min-h-20 rounded-xl border px-3 py-3 text-left transition ${
                  role === item.value
                    ? 'border-brand-600 bg-brand-50 text-brand-800'
                    : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <span className="block text-sm font-bold">{item.label}</span>
                <span className="mt-1 block text-xs font-normal leading-4">
                  {item.description}
                </span>
              </button>
            ))}
          </div>
        </fieldset>
        <FormField
          label="Email"
          name="email"
          type="email"
          value={formData.email}
          onChange={handleChange}
          autoComplete="email"
          required
        />
        <FormField
          label="Password"
          name="password"
          type="password"
          value={formData.password}
          onChange={handleChange}
          autoComplete="current-password"
          required
        />
        {error && (
          <div className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-brand-600 px-5 py-3 font-semibold text-white hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? 'Logging in...' : 'Login'}
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-slate-600">
        New to FoodExpress?{' '}
        <Link to="/register" className="font-semibold text-brand-700">
          Create an account
        </Link>
      </p>
    </AuthLayout>
  );
}

export default LoginPage;

