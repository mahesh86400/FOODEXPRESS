import { useEffect } from 'react';
import { Info, MapPin, RefreshCw, Store } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useSearchParams } from 'react-router-dom';
import OrderStatusBadge from '../../components/OrderStatusBadge';
import { PageSkeleton } from '../../components/loading/Skeleton';
import {
  changeDeliveryStatus,
  clearDeliveryError,
  loadMyDeliveries,
} from '../../redux/deliverySlice';

const statusActions = {
  assigned: { label: 'Mark picked up', action: 'pickup' },
  picked_up: { label: 'Start delivery', action: 'out_for_delivery' },
  out_for_delivery: { label: 'Mark delivered', action: 'deliver' },
};

function DeliveryDashboardPage() {
  const dispatch = useDispatch();
  const [searchParams] = useSearchParams();
  const { deliveries, stats, loading, loaded, error } = useSelector(
    (state) => state.delivery,
  );

  useEffect(() => {
    if (!loaded) {
      dispatch(loadMyDeliveries());
    }
  }, [dispatch, loaded]);

  useEffect(() => () => dispatch(clearDeliveryError()), [dispatch]);

  if (!loaded && loading) {
    return <PageSkeleton cards={3} />;
  }

  const view = searchParams.get('view') || 'current';
  const activeDeliveries = deliveries.filter(
    (delivery) => delivery.status !== 'delivered',
  );
  const completedDeliveries = deliveries.filter(
    (delivery) => delivery.status === 'delivered',
  );
  const visibleDeliveries =
    view === 'completed' ? completedDeliveries : activeDeliveries;

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 dark:bg-slate-950 sm:px-6 sm:py-10">
      <section className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">
              Delivery partner home
            </p>
            <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-950 dark:text-white">
              Your deliveries
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Update each assigned delivery step by step until completed.
            </p>
          </div>
          <button
            type="button"
            onClick={() => dispatch(loadMyDeliveries())}
            disabled={loading}
            className="fe-btn-secondary"
          >
            <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>

        <div className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <DeliveryCard
            title="How assignments work"
            value="Admin assigned"
            description="Admins assign ready orders directly. No self-claim queue."
            to="/delivery/dashboard?view=available"
            selected={view === 'available'}
          />
          <DeliveryCard
            title="Active deliveries"
            value={stats.activeDeliveries ?? 0}
            description="Assigned orders currently in progress."
            to="/delivery/dashboard?view=current"
            selected={view === 'current'}
          />
          <DeliveryCard
            title="Completed"
            value={stats.completedDeliveries ?? 0}
            description="Orders you have successfully delivered."
            to="/delivery/dashboard?view=completed"
            selected={view === 'completed'}
          />
          <div className="fe-card p-5">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Completed earnings
            </p>
            <p className="mt-2 text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
              ₹{Number(stats.earnings || 0).toFixed(2)}
            </p>
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
              Earned from delivered orders.
            </p>
          </div>
        </div>

        {error && (
          <p role="alert" className="fe-alert-error mt-5">
            {error}
          </p>
        )}

        {view === 'available' ? (
          <div className="mt-7 flex items-start gap-3 rounded-2xl border border-sky-200 bg-sky-50 p-6 text-sky-950 dark:border-sky-900/60 dark:bg-sky-950/40 dark:text-sky-200">
            <Info size={20} className="mt-0.5 shrink-0 text-sky-600 dark:text-sky-400" />
            <div>
              <h2 className="text-base font-extrabold">How assignments work</h2>
              <p className="mt-1.5 text-sm leading-6">
                An admin assigns ready-for-pickup orders directly to active delivery
                partners. Check the Active tab to see orders assigned to you.
              </p>
            </div>
          </div>
        ) : (
          <div className="mt-7 space-y-4">
            {visibleDeliveries.map((delivery) => {
              const action = statusActions[delivery.status];

              return (
                <article key={delivery._id} className="fe-card p-5 sm:p-6">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <p className="font-mono text-xs font-bold text-slate-500 dark:text-slate-400">
                        Delivery #{delivery._id.slice(-8).toUpperCase()}
                      </p>
                      <h2 className="mt-1 text-lg font-extrabold text-slate-950 dark:text-white">
                        {delivery.restaurant?.name || 'Restaurant'}
                      </h2>
                    </div>
                    <OrderStatusBadge status={delivery.status} />
                  </div>

                  <div className="mt-4 grid gap-4 border-t border-slate-100 pt-4 dark:border-slate-800 md:grid-cols-2">
                    <AddressBlock
                      icon={Store}
                      title="Pickup address"
                      address={delivery.pickupAddress}
                    />
                    <AddressBlock
                      icon={MapPin}
                      title="Delivery address"
                      address={delivery.deliveryAddress}
                    />
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-4 dark:border-slate-800">
                    <span className="text-sm font-bold text-slate-700 dark:text-slate-300">
                      Earnings:{' '}
                      <strong className="text-emerald-600 dark:text-emerald-400">
                        ₹{Number(delivery.earnings || 0).toFixed(2)}
                      </strong>
                    </span>
                    {action && (
                      <button
                        type="button"
                        onClick={() =>
                          dispatch(
                            changeDeliveryStatus({
                              deliveryId: delivery._id,
                              action: action.action,
                            }),
                          )
                        }
                        disabled={loading}
                        className="fe-btn-primary"
                      >
                        {action.label}
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
            {visibleDeliveries.length === 0 && (
              <div className="fe-card border-dashed p-10 text-center">
                <h2 className="font-extrabold text-slate-900 dark:text-white">
                  {view === 'completed'
                    ? 'No completed deliveries yet'
                    : 'No active deliveries assigned'}
                </h2>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  {view === 'completed'
                    ? 'Finished deliveries will appear here.'
                    : 'When an admin assigns an order, it will show up here.'}
                </p>
              </div>
            )}
          </div>
        )}
      </section>
    </main>
  );
}

function AddressBlock({ icon: Icon, title, address }) {
  return (
    <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800/60">
      <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
        <Icon size={14} className="text-brand-600 dark:text-brand-400" />
        {title}
      </h3>
      <p className="mt-1.5 text-sm leading-6 text-slate-700 dark:text-slate-300">
        {address?.addressLine}, {address?.city}, {address?.state} - {address?.pincode}
      </p>
    </div>
  );
}

function DeliveryCard({ title, value, description, to, selected }) {
  return (
    <Link
      to={to}
      className={`fe-card block p-5 transition hover:shadow-lift ${
        selected
          ? 'border-brand-500 bg-brand-50/70 ring-1 ring-brand-500 dark:border-brand-500 dark:bg-brand-950/30'
          : ''
      }`}
    >
      <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
        {title}
      </p>
      <p className="mt-2 text-2xl font-extrabold text-slate-950 dark:text-white">
        {value}
      </p>
      <p className="mt-2 text-xs leading-5 text-slate-600 dark:text-slate-400">
        {description}
      </p>
    </Link>
  );
}

export default DeliveryDashboardPage;
