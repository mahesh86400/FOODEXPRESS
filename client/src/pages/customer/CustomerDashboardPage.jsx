import { ArrowRight, MapPin, ReceiptText, ShoppingBag, Store } from 'lucide-react';
import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { loadCart } from '../../redux/cartSlice';

const customerActions = [
  {
    title: 'Browse restaurants',
    description: 'Discover approved local restaurants and explore fresh menus.',
    to: '/restaurants',
    action: 'Find food',
    icon: Store,
    accent: 'bg-orange-50 text-brand-600 dark:bg-brand-950/60 dark:text-brand-400',
  },
  {
    title: 'Your cart',
    description: 'Review your selected dishes and continue to checkout.',
    to: '/cart',
    action: 'Open cart',
    icon: ShoppingBag,
    accent: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400',
  },
  {
    title: 'My orders',
    description: 'Check order progress, receipts, and rate delivered meals.',
    to: '/orders',
    action: 'View orders',
    icon: ReceiptText,
    accent: 'bg-sky-50 text-sky-600 dark:bg-sky-950/60 dark:text-sky-400',
  },
  {
    title: 'Delivery addresses',
    description: 'Add, edit, or set your default doorstep location.',
    to: '/addresses',
    action: 'Manage addresses',
    icon: MapPin,
    accent: 'bg-violet-50 text-violet-600 dark:bg-violet-950/60 dark:text-violet-400',
  },
];

function CustomerDashboardPage() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { cart, loaded: cartLoaded } = useSelector((state) => state.cart);

  useEffect(() => {
    if (!cartLoaded) {
      dispatch(loadCart());
    }
  }, [cartLoaded, dispatch]);

  const cartCount =
    cart?.items?.reduce((total, item) => total + Number(item.quantity || 0), 0) || 0;

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 dark:bg-slate-950 sm:px-6 sm:py-10">
      <section className="mx-auto max-w-6xl">
        <div className="rounded-3xl bg-gradient-to-br from-brand-600 to-orange-500 p-7 text-white shadow-lift sm:p-10">
          <p className="text-xs font-bold uppercase tracking-wider text-orange-100">
            Customer home
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
            Welcome back, {user?.name?.split(' ')[0] || 'foodie'}!
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-orange-50 sm:text-base">
            Jump straight into browsing restaurants, checking your cart, or
            tracking an active delivery.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/restaurants"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-brand-700 shadow-sm transition hover:bg-orange-50"
            >
              Browse restaurants
              <ArrowRight size={16} />
            </Link>
            {cartCount > 0 && (
              <Link
                to="/cart"
                className="inline-flex items-center gap-2 rounded-xl bg-brand-900/40 px-5 py-3 text-sm font-bold text-white backdrop-blur-sm transition hover:bg-brand-900/60"
              >
                <ShoppingBag size={16} />
                {cartCount} item{cartCount === 1 ? '' : 's'} in cart
              </Link>
            )}
          </div>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {customerActions.map(({ title, description, to, action, icon: Icon, accent }) => (
            <article
              key={title}
              className="fe-card group flex flex-col p-6 transition hover:-translate-y-0.5 hover:shadow-lift"
            >
              <div className={`grid h-12 w-12 place-items-center rounded-2xl ${accent}`}>
                <Icon size={24} />
              </div>
              <h2 className="mt-5 text-lg font-extrabold text-slate-950 dark:text-white">
                {title}
              </h2>
              <p className="mt-1.5 flex-1 text-sm leading-6 text-slate-600 dark:text-slate-400">
                {description}
              </p>
              <Link
                to={to}
                className="fe-btn-primary mt-5 w-full"
              >
                {action}
                <ArrowRight size={16} />
              </Link>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}

export default CustomerDashboardPage;
