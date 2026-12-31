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

function LoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error, user } = useSelector((state) => state.auth);
  const [formData, setFormData] = useState(initialForm);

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
      title="Welcome back"
      subtitle="Enter your email and password to access your dashboard."
    >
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
