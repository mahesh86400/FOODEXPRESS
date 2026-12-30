import { useState } from 'react';
import { ArrowRight, Bike, Search, ShoppingBag, Store } from 'lucide-react';
import { useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import ThemeToggle from '../../components/ThemeToggle';
import { DEMO_SEARCH_TEXT } from '../../utils/demoData';

const foodCategories = [
  {
    name: 'Biryani',
    image:
      'https://images.unsplash.com/photo-1563379926898-05f4575a45d8?auto=format&fit=crop&w=700&q=80',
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

const portalOptions = [
  {
    role: 'customer',
    title: 'Customer',
    description: 'Browse restaurants, order meals, and track delivery.',
    action: 'Customer login',
    icon: ShoppingBag,
  },
  {
    role: 'restaurant',
    title: 'Restaurant owner',
    description: 'Manage your menu and handle incoming orders.',
    action: 'Restaurant login',
    icon: Store,
  },
  {
    role: 'delivery',
    title: 'Delivery partner',
    description: 'View assigned deliveries and update their progress.',
    action: 'Delivery login',
    icon: Bike,
  },
];

const roleLabels = {
  customer: 'Customer',
  restaurant: 'Restaurant owner',
  delivery: 'Delivery partner',
  admin: 'Administrator',
};

function HomePage() {
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const [searchText, setSearchText] = useState(DEMO_SEARCH_TEXT);

  function handleSearch(event) {
    event.preventDefault();
    const query = searchText.trim();
    navigate(query ? `/restaurants?search=${encodeURIComponent(query)}` : '/restaurants');
  }

  return (
    <main className="min-h-screen">
      <nav className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="flex w-full items-center justify-between gap-4 px-5 py-4">
          <a
            href="/"
            className={`text-xl font-bold text-brand-600 ${user ? 'ml-16' : ''}`}
          >
            FoodExpress
          </a>
          <div className="flex items-center gap-2 sm:gap-4">
            <a
              href="#food-panel"
              className="hidden font-semibold text-slate-600 sm:block"
            >
              Food
            </a>
            {user ? (
              <div className="hidden text-right sm:block">
                <p className="font-semibold text-slate-900">{user.name}</p>
                <p className="text-xs text-slate-600">
                  Signed in as {roleLabels[user.role] || user.role}
                </p>
              </div>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-lg border border-slate-300 px-4 py-2 font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="rounded-lg bg-brand-600 px-4 py-2 font-semibold text-white hover:bg-brand-700"
                >
                  Register
                </Link>
              </>
            )}
            <ThemeToggle />
          </div>
        </div>
      </nav>

      <section className="mx-auto max-w-6xl px-5 py-16">
        <section id="food-panel" className="mb-10 scroll-mt-24">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wider text-brand-600">
                Food panel
              </p>
              <h2 className="mt-2 text-3xl font-bold">What do you feel like eating?</h2>
            </div>
            <Link
              to="/restaurants"
              className="hidden font-semibold text-brand-700 sm:block"
            >
              View all restaurants
            </Link>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
            {foodCategories.map((category) => (
              <Link
                key={category.name}
                to={`/restaurants?cuisine=${encodeURIComponent(category.name)}`}
                className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >
                <img
                  src={category.image}
                  alt={category.name}
                  className="h-28 w-full object-cover"
                />
                <p className="p-3 text-center font-semibold group-hover:text-brand-700">
                  {category.name}
                </p>
              </Link>
            ))}
          </div>
        </section>

        <div className="rounded-3xl bg-gradient-to-br from-brand-50 to-orange-100 px-8 py-10 lg:px-10">
          <div className="max-w-2xl">
            <p className="mb-3 font-semibold uppercase tracking-wider text-brand-700">
              Your favourite food, delivered
            </p>
            <h1 className="text-4xl font-bold tracking-tight text-slate-950 sm:text-5xl">
              Delicious meals from local restaurants
            </h1>
            <p className="mt-5 text-lg leading-8 text-slate-600">
              FoodExpress connects customers, restaurants, and delivery partners
              in one simple and reliable platform.
            </p>
            <form onSubmit={handleSearch} className="mt-8 flex max-w-xl flex-col gap-3 sm:flex-row">
              <input
                value={searchText}
                onChange={(event) => setSearchText(event.target.value)}
                placeholder="Search restaurants or food..."
                className="flex-1 rounded-xl border border-white/60 bg-white px-5 py-3"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 py-3 font-semibold text-white hover:bg-brand-700"
              >
                Explore
                <ArrowRight size={18} />
              </button>
            </form>
          </div>

        </div>

        {!user && (
          <section className="mt-10" aria-labelledby="portal-heading">
            <p className="text-sm font-semibold uppercase tracking-wider text-brand-600">
              FoodExpress portals
            </p>
            <h2 id="portal-heading" className="mt-2 text-2xl font-bold">
              Who is logging in?
            </h2>
            <div className="mt-5 grid gap-4 md:grid-cols-3">
              {portalOptions.map(({ role, title, description, action, icon: Icon }) => (
                <article
                  key={role}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <Icon className="text-brand-600" size={26} />
                  <h3 className="mt-3 font-bold">{title}</h3>
                  <p className="mt-2 min-h-12 text-sm text-slate-600">
                    {description}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-3">
                    <Link
                      to={`/login?role=${role}`}
                      className="rounded-lg bg-brand-600 px-3 py-2 text-sm font-semibold text-white hover:bg-brand-700"
                    >
                      {action}
                    </Link>
                    <Link
                      to={`/register?role=${role}`}
                      className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      Register
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          <Feature icon={Search} title="Discover" text="Search restaurants and food easily." />
          <Feature icon={ShoppingBag} title="Order" text="Add items to your cart and checkout." />
          <Feature icon={Bike} title="Track" text="Follow your order through delivery." />
        </div>
      </section>
    </main>
  );
}

function Feature({ icon: Icon, title, text }) {
  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <Icon className="text-brand-600" size={28} />
      <h2 className="mt-4 text-lg font-bold">{title}</h2>
      <p className="mt-2 text-slate-600">{text}</p>
    </article>
  );
}

export default HomePage;

