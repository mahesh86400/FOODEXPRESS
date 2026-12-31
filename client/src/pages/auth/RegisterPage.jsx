import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import AuthLayout from '../../components/auth/AuthLayout';
import FormField from '../../components/auth/FormField';
import { AuthFormSkeleton } from '../../components/loading/Skeleton';
import { clearError, register } from '../../redux/authSlice';
import { DEMO_REGISTER_DATA } from '../../utils/demoData';
import { getPostLoginPath } from '../../utils/authNavigation';

function RegisterPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { loading, error, user } = useSelector((state) => state.auth);
  const [formData, setFormData] = useState(() => {
    const requestedRole = searchParams.get('role');
    return ['customer', 'restaurant', 'delivery'].includes(requestedRole)
      ? { ...DEMO_REGISTER_DATA, role: requestedRole }
      : DEMO_REGISTER_DATA;
  });
  const roleDescriptions = [
    'Customer: order food and track deliveries.',
    'Restaurant owner: manage your restaurant, menu, and orders.',
    'Delivery partner: complete deliveries assigned by an admin.',
  ];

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
    dispatch(register(formData));
  }

  if (loading) {
    return (
      <AuthLayout title="Create your account" subtitle="Join FoodExpress in a few steps">
        <AuthFormSkeleton />
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title="Create your account" subtitle="Join FoodExpress in a few steps">
      <form onSubmit={handleSubmit} className="space-y-5">
        <FormField
          label="Full name"
          name="name"
          value={formData.name}
          onChange={handleChange}
          autoComplete="name"
          required
        />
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
          label="Phone number"
          name="phone"
          value={formData.phone}
          onChange={handleChange}
          autoComplete="tel"
          maxLength={10}
          required
        />
        <FormField
          label="Password"
          name="password"
          type="password"
          value={formData.password}
          onChange={handleChange}
          autoComplete="new-password"
          minLength={8}
          required
        />
        <div className="rounded-xl bg-slate-50 p-4 text-sm text-slate-700">
          <p className="font-bold">Choose the account that fits you</p>
          <ul className="mt-2 space-y-1.5">
            {roleDescriptions.map((description) => (
              <li key={description}>{description}</li>
            ))}
          </ul>
        </div>
        <label className="block">
          <span className="mb-2 block text-sm font-semibold text-slate-700">
            I am registering as
          </span>
          <select
            name="role"
            value={formData.role}
            onChange={handleChange}
            className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3"
          >
            <option value="customer">Customer</option>
            <option value="restaurant">Restaurant owner</option>
            <option value="delivery">Delivery partner</option>
          </select>
        </label>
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
          {loading ? 'Creating account...' : 'Create account'}
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-slate-600">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-brand-700">
          Login
        </Link>
      </p>
    </AuthLayout>
  );
}

export default RegisterPage;

