import { ArrowRight, MapPin, ReceiptText, ShoppingBag, Store } from 'lucide-react';
import { Link } from 'react-router-dom';

const customerActions = [
  {
    title: 'Browse restaurants',
    description: 'Find a restaurant and explore its menu.',
    to: '/restaurants',
    action: 'Find food',
    icon: Store,
  },
  {
    title: 'Your cart',
    description: 'Review your items and continue to checkout.',
    to: '/cart',
    action: 'Open cart',
    icon: ShoppingBag,
  },
  {
    title: 'My orders',
    description: 'Check order progress and view past orders.',
    to: '/orders',
    action: 'View orders',
    icon: ReceiptText,
  },
  {
    title: 'Delivery addresses',
    description: 'Add or update where your orders should arrive.',
    to: '/addresses',
    action: 'Manage addresses',
    icon: MapPin,
  },
];

function CustomerDashboardPage() {
  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 sm:py-10">
      <section className="mx-auto max-w-6xl">
        <p className="text-sm font-bold uppercase tracking-wide text-brand-700">
          Customer home
        </p>
        <h1 className="mt-2 text-3xl font-extrabold text-slate-950 sm:text-4xl">
          What would you like to do?
        </h1>
        <p className="mt-3 max-w-2xl text-base text-slate-600">
          Get to your food, orders, cart, and delivery addresses from here.
        </p>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {customerActions.map(({ title, description, to, action, icon: Icon }) => (
            <article
              key={title}
              className="flex min-h-64 flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <div className="grid h-12 w-12 place-items-center rounded-xl bg-brand-50 text-brand-700">
                <Icon size={25} />
              </div>
              <h2 className="mt-5 text-xl font-bold text-slate-950">{title}</h2>
              <p className="mt-2 flex-1 leading-6 text-slate-600">{description}</p>
              <Link
                to={to}
                className="mt-5 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 py-3 font-bold text-white hover:bg-brand-700"
              >
                {action}
                <ArrowRight size={18} />
              </Link>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}

export default CustomerDashboardPage;
