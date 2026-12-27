import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import AuthLayout from '../../components/auth/AuthLayout';
import FormField from '../../components/auth/FormField';
import { AuthFormSkeleton } from '../../components/loading/Skeleton';
import { clearError, login } from '../../redux/authSlice';
import { DEMO_LOGIN_DATA } from '../../utils/demoData';
import { getPostLoginPath } from '../../utils/authNavigation';

function LoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error, user } = useSelector((state) => state.auth);
  const [formData, setFormData] = useState(DEMO_LOGIN_DATA);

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
    dispatch(login(formData));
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

