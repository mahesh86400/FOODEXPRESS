import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { logout } from '../redux/authSlice';

function DashboardPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);

  function handleLogout() {
    dispatch(logout());
    navigate('/login', { replace: true });
  }

  return (
    <main className="min-h-screen bg-slate-50 px-5 py-12">
      <section className="mx-auto max-w-3xl rounded-2xl bg-white p-8 shadow-sm">
        <p className="text-sm font-semibold uppercase tracking-wider text-brand-600">
          Authenticated session
        </p>
        <h1 className="mt-3 text-3xl font-bold">Welcome, {user.name}</h1>
        <p className="mt-3 text-slate-600">
          Your account role is <strong>{user.role}</strong>. Role-specific
          dashboards will be added in the next modules.
        </p>
        <button
          type="button"
          onClick={handleLogout}
          className="mt-8 rounded-xl border border-slate-300 px-5 py-3 font-semibold hover:bg-slate-50"
        >
          Logout
        </button>
      </section>
    </main>
  );
}

export default DashboardPage;

