import { useState } from 'react';
import {
  ArrowRight,
  Bike,
  Clock,
  Search,
  ShieldCheck,
  ShoppingBag,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import PublicHeader from '../../components/PublicHeader';

const foodCategories = [
  {
    name: 'Biryani',
    image:
      'https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&w=700&q=80',
  },
  {
    name: 'Pizza',
    image:
      'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=700&q=80',
  },
  {
    name: 'Burger',
    image:
      'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=700&q=80',
  },
  {
    name: 'Chinese',
    image:
      'https://images.unsplash.com/photo-1525755662778-989d0524087e?auto=format&fit=crop&w=700&q=80',
  },
  {
    name: 'Desserts',
    image:
      'https://images.unsplash.com/photo-1551024506-0bccd828d307?auto=format&fit=crop&w=700&q=80',
  },
  {
    name: 'Beverages',
    image:
      'https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=700&q=80',
  },
];

function HomePage() {
  const navigate = useNavigate();
  const [searchText, setSearchText] = useState('');

  function handleSearch(event) {
    event.preventDefault();
    const query = searchText.trim();
    navigate(query ? `/restaurants?search=${encodeURIComponent(query)}` : '/restaurants');
  }

  return (
    <main className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <PublicHeader />

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
        {/* Hero */}
        <section className="relative overflow-hidden rounded-3xl bg-slate-950 px-6 py-12 text-white shadow-lift sm:px-12 sm:py-16">
          <img
            src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1600&q=80"
            alt=""
            aria-hidden="true"
            className="absolute inset-0 h-full w-full object-cover opacity-40"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/85 to-brand-950/50" />

          <div className="relative z-10 max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-orange-200 backdrop-blur-sm">
              <Clock size={13} />
              Fresh meals, delivered fast
            </span>
            <h1 className="mt-5 text-4xl font-extrabold leading-[1.1] tracking-tight sm:text-5xl">
              Craving something{' '}
              <span className="text-brand-400">delicious</span> tonight?
            </h1>
            <p className="mt-4 max-w-xl text-base leading-7 text-slate-200 sm:text-lg">
              Discover approved local restaurants, order in seconds, and follow
              every step from kitchen prep to your doorstep.
            </p>
            <form
              onSubmit={handleSearch}
              className="mt-8 flex max-w-xl flex-col gap-2.5 rounded-2xl bg-white/10 p-2 backdrop-blur-md sm:flex-row"
            >
              <div className="relative flex-1">
                <Search
                  size={18}
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  value={searchText}
                  onChange={(event) => setSearchText(event.target.value)}
                  placeholder="Search biryani, pizza, or restaurants..."
                  aria-label="Search restaurants or food"
                  className="w-full rounded-xl border-0 bg-white py-3.5 pl-11 pr-4 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:ring-2 focus:ring-brand-400 dark:bg-slate-900 dark:text-white"
                />
              </div>
              <button
                type="submit"
                className="fe-btn-primary whitespace-nowrap px-6 py-3.5"
              >
                Explore
                <ArrowRight size={17} />
              </button>
            </form>
            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck size={14} className="text-emerald-400" />
                Verified restaurants
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShoppingBag size={14} className="text-brand-400" />
                COD &amp; Razorpay online pay
              </span>
            </div>
          </div>
        </section>

        {/* Categories */}
        <section id="categories" className="mt-14 scroll-mt-24">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">
                Browse by craving
              </p>
              <h2 className="mt-1.5 text-2xl font-extrabold tracking-tight text-slate-950 dark:text-white sm:text-3xl">
                What do you feel like eating?
              </h2>
            </div>
            <Link
              to="/restaurants"
              className="hidden items-center gap-1 text-sm font-bold text-brand-700 hover:underline dark:text-brand-400 sm:inline-flex"
            >
              View all
              <ArrowRight size={15} />
            </Link>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {foodCategories.map((category) => (
              <Link
                key={category.name}
                to={`/restaurants?cuisine=${encodeURIComponent(category.name)}`}
                className="fe-card group overflow-hidden transition duration-200 hover:-translate-y-1 hover:shadow-lift"
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
                  <img
                    src={category.image}
                    alt={category.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-110"
                  />
                </div>
                <p className="px-3 py-3 text-center text-sm font-bold text-slate-900 group-hover:text-brand-700 dark:text-slate-100 dark:group-hover:text-brand-400">
                  {category.name}
                </p>
              </Link>
            ))}
          </div>
        </section>

        {/* How it works */}
        <section className="mt-14 grid gap-5 md:grid-cols-3">
          <Feature
            step="01"
            icon={Search}
            title="Discover"
            text="Search approved local restaurants and filter by your favorite cuisine."
          />
          <Feature
            step="02"
            icon={ShoppingBag}
            title="Order & Pay"
            text="Build your cart with live totals and pay with Cash on Delivery or Razorpay."
          />
          <Feature
            step="03"
            icon={Bike}
            title="Track Progress"
            text="Follow every status milestone from kitchen acceptance right to delivery."
          />
        </section>
      </div>

      <footer className="mt-12 border-t border-slate-200 bg-white py-8 dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 text-sm text-slate-500 dark:text-slate-400 sm:px-6">
          <p className="font-semibold text-slate-700 dark:text-slate-300">
            FoodExpress · Fast. Reliable. Delicious.
          </p>
          <div className="flex gap-5">
            <Link to="/restaurants" className="hover:text-brand-600 dark:hover:text-brand-400">
              Restaurants
            </Link>
            <Link to="/login" className="hover:text-brand-600 dark:hover:text-brand-400">
              Login
            </Link>
            <Link to="/register" className="hover:text-brand-600 dark:hover:text-brand-400">
              Sign Up
            </Link>
          </div>
        </div>
      </footer>
    </main>
  );
}

function Feature({ step, icon: Icon, title, text }) {
  return (
    <article className="fe-card relative p-6">
      <div className="flex items-center justify-between">
        <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-950/60 dark:text-brand-400">
          <Icon size={22} />
        </span>
        <span className="text-2xl font-extrabold text-slate-200 dark:text-slate-800">
          {step}
        </span>
      </div>
      <h2 className="mt-4 text-lg font-extrabold text-slate-950 dark:text-white">
        {title}
      </h2>
      <p className="mt-1.5 text-sm leading-6 text-slate-600 dark:text-slate-400">
        {text}
      </p>
    </article>
  );
}

export default HomePage;
