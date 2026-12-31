import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import AuthLayout from '../../components/auth/AuthLayout';
import FormField from '../../components/auth/FormField';
import { AuthFormSkeleton } from '../../components/loading/Skeleton';
import { clearError, login } from '../../redux/authSlice';
import { getPostLoginPath } from '../../utils/authNavigation';

const initialForm = {
  email: '',
  password: '',
};

const roles = [
  { value: 'customer', label: 'Customer' },
  { value: 'restaurant', label: 'Restaurant Owner' },
  { value: 'delivery', label: 'Delivery Partner' },
  { value: 'admin', label: 'Admin' },
];

function LoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error, user } = useSelector((state) => state.auth);
  const [formData, setFormData] = useState(initialForm);
  const [role, setRole] = useState('customer');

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
    dispatch(
      login({
        email: formData.email.trim(),
        password: formData.password,
        role,
      }),
    );
  }

  if (loading) {
    return (
      <AuthLayout title="Welcome back" subtitle="Sign in to continue to FoodExpress">
        <AuthFormSkeleton />
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title={`Login as ${roles.find((r) => r.value === role)?.label}`}
      subtitle="Enter your email and password to access your dashboard."
    >
      <div className="mb-5 grid grid-cols-2 gap-2">
        {roles.map((r) => (
          <button
            key={r.value}
            type="button"
            onClick={() => setRole(r.value)}
            className={`rounded-xl border px-3 py-2 text-sm font-semibold transition ${
              role === r.value
                ? 'border-brand-600 bg-brand-600 text-white'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
            }`}
          >
            {r.label}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <FormField
          label="Email"
          name="email"
          type="email"
          value={formData.email}
          onChange={handleChange}
          placeholder="you@example.com"
          autoComplete="email"
          required
        />

        <FormField
          label="Password"
          name="password"
          type="password"
          value={formData.password}
          onChange={handleChange}
          placeholder="Enter your password"
          autoComplete="current-password"
          required
        />

        {error && (
          <div role="alert" className="fe-alert-error">
            {error}
          </div>
        )}

        <button type="submit" disabled={loading} className="fe-btn-primary w-full">
          {loading ? 'Signing in...' : 'Login'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-600 dark:text-slate-400">
        New to FoodExpress?{' '}
        <Link
          to="/register"
          className="font-bold text-brand-700 hover:underline dark:text-brand-400"
        >
          Sign up
        </Link>
      </p>
    </AuthLayout>
  );
}

export default LoginPage;
