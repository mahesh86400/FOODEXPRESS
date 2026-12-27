import { Link } from 'react-router-dom';

function AuthLayout({ title, subtitle, children }) {
  return (
    <main className="grid min-h-screen bg-slate-50 lg:grid-cols-2">
      <section className="hidden bg-gradient-to-br from-brand-600 to-orange-500 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <Link to="/" className="text-2xl font-bold">
          FoodExpress
        </Link>
        <div>
          <h1 className="text-4xl font-bold">Food delivery made simple.</h1>
          <p className="mt-4 max-w-lg text-lg text-orange-50">
            Sign in to discover restaurants, manage orders, or operate your
            delivery business.
          </p>
        </div>
        <p className="text-sm text-orange-100">Fast. Reliable. Delicious.</p>
      </section>

      <section className="flex items-center justify-center px-5 py-12">
        <div className="w-full max-w-md">
          <Link to="/" className="mb-10 block text-xl font-bold text-brand-600 lg:hidden">
            FoodExpress
          </Link>
          <h2 className="text-3xl font-bold text-slate-950">{title}</h2>
          <p className="mt-2 text-slate-600">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </div>
      </section>
    </main>
  );
}

export default AuthLayout;

