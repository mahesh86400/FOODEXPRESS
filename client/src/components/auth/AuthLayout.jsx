import { Clock, ShieldCheck, Truck, UtensilsCrossed } from 'lucide-react';
import { Link } from 'react-router-dom';
import PublicHeader from '../PublicHeader';

const highlights = [
  { icon: Clock, text: 'Fast dispatch from local kitchens' },
  { icon: ShieldCheck, text: 'Secure COD & Razorpay checkout' },
  { icon: Truck, text: 'Live status updates from kitchen to door' },
];

function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <PublicHeader />
      <main className="grid min-h-[calc(100vh-65px)] lg:grid-cols-2">
      <section className="relative hidden overflow-hidden bg-slate-950 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <img
          src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1400&q=80"
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-brand-900/90 via-slate-950/80 to-slate-950/95" />

        <Link to="/" className="relative z-10 inline-flex items-center gap-2.5 text-2xl font-extrabold tracking-tight">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-600 text-white shadow-lg">
            <UtensilsCrossed size={20} />
          </span>
          FoodExpress
        </Link>

        <div className="relative z-10 max-w-lg">
          <p className="inline-flex rounded-full bg-white/15 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-orange-100 backdrop-blur-sm">
            Fresh &amp; Fast Delivery
          </p>
          <h1 className="mt-5 text-4xl font-extrabold leading-tight tracking-tight xl:text-5xl">
            Food delivery made effortless.
          </h1>
          <p className="mt-4 text-base leading-7 text-orange-50/90">
            Order from top local restaurants, run your kitchen smoothly, or manage
            deliveries across one unified platform.
          </p>
          <ul className="mt-8 space-y-3">
            {highlights.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3 text-sm font-medium text-white/90">
                <span className="grid h-8 w-8 place-items-center rounded-lg bg-white/15 backdrop-blur-sm">
                  <Icon size={16} />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative z-10 text-xs text-white/70">
          © {new Date().getFullYear()} FoodExpress · Fast. Reliable. Delicious.
        </p>
      </section>

      <section className="relative flex items-center justify-center px-5 py-10 sm:px-8">
        <div className="w-full max-w-md">
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-950 dark:text-white">
            {title}
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{subtitle}</p>
          <div className="fe-card mt-7 p-6 sm:p-7">{children}</div>
        </div>
      </section>
      </main>
    </div>
  );
}

export default AuthLayout;
