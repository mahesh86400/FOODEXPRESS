import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import AuthLayout from '../../components/auth/AuthLayout';
import FormField from '../../components/auth/FormField';
import { AuthFormSkeleton } from '../../components/loading/Skeleton';
import { clearError, register } from '../../redux/authSlice';
import { getPostLoginPath } from '../../utils/authNavigation';

const initialForm = {
  name: '',
  email: '',
  phone: '',
  password: '',
  role: '',
};

function RegisterPage() {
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
      register({
        ...formData,
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
      }),
    );
  }

  if (loading) {
    return (
      <AuthLayout title="Create your account" subtitle="Join FoodExpress in seconds">
        <AuthFormSkeleton />
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title="Create your account" subtitle="Join FoodExpress in seconds">
      <form onSubmit={handleSubmit} className="space-y-4">
        <FormField
          label="Full name"
          name="name"
          value={formData.name}
          onChange={handleChange}
          placeholder="Your full name"
          autoComplete="name"
          required
        />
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
          label="Phone number"
          name="phone"
          type="tel"
          value={formData.phone}
          onChange={handleChange}
          placeholder="10-digit mobile number"
          autoComplete="tel"
          inputMode="numeric"
          pattern="[6-9][0-9]{9}"
          maxLength={10}
          title="Enter a valid 10-digit Indian phone number"
          required
        />
        <FormField
          label="Password"
          name="password"
          type="password"
          value={formData.password}
          onChange={handleChange}
          placeholder="At least 8 characters"
          autoComplete="new-password"
          minLength={8}
          required
        />

        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-300">
            Account type
          </span>
          <select
            name="role"
            value={formData.role}
            onChange={handleChange}
            className="fe-input"
            required
          >
            <option value="" disabled>
              Select account type
            </option>
            <option value="customer">Customer</option>
            <option value="restaurant">Restaurant Owner</option>
            <option value="delivery">Delivery Partner</option>
          </select>
        </label>

        {error && (
          <div role="alert" className="fe-alert-error">
            {error}
          </div>
        )}

        <button type="submit" disabled={loading} className="fe-btn-primary w-full">
          {loading ? 'Creating account...' : 'Sign Up'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-600 dark:text-slate-400">
        Already have an account?{' '}
        <Link to="/login" className="font-bold text-brand-700 hover:underline dark:text-brand-400">
          Login
        </Link>
      </p>
    </AuthLayout>
  );
}

export default RegisterPage;
