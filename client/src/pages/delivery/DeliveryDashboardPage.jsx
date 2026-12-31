import { useEffect } from 'react';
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

  if (!loaded) {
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
    <main className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 sm:py-10">
      <section className="mx-auto max-w-6xl">
        <p className="text-sm font-bold uppercase tracking-wide text-brand-700">
          Delivery partner home
        </p>
        <h1 className="mt-2 text-3xl font-extrabold text-slate-950">
          Your deliveries
        </h1>
        <p className="mt-2 text-slate-600">
          Update each assigned delivery as you complete it.
        </p>

        <div className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <DeliveryCard
            title="Available deliveries"
            value="Admin assigned"
            description="An admin assigns orders directly. There is no self-claim list."
            to="/delivery/dashboard?view=available"
            selected={view === 'available'}
          />
          <DeliveryCard
            title="Current delivery"
            value={stats.activeDeliveries}
            description="Assigned orders that are not delivered yet."
            to="/delivery/dashboard?view=current"
            selected={view === 'current'}
          />
          <DeliveryCard
            title="Completed"
            value={stats.completedDeliveries}
            description="Deliveries you have finished."
            to="/delivery/dashboard?view=completed"
            selected={view === 'completed'}
          />
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-bold text-slate-600">Completed earnings</p>
            <p className="mt-2 text-2xl font-extrabold text-slate-950">
              ₹{stats.earnings}
            </p>
            <p className="mt-2 text-sm text-slate-600">
              Earnings from delivered orders.
            </p>
          </div>
        </div>

        {error && (
          <p role="alert" className="mt-5 rounded-xl bg-red-50 px-4 py-3 text-red-800">
            {error}
          </p>
        )}
        {loading && (
          <p className="mt-5 text-sm text-slate-600" role="status">
            Updating delivery status…
          </p>
        )}

        {view === 'available' ? (
          <div className="mt-8 rounded-2xl border border-blue-200 bg-blue-50 p-6 text-blue-950">
            <h2 className="text-lg font-bold">How assignments work</h2>
            <p className="mt-2 leading-6">
              An admin assigns ready orders to a delivery partner. Your assigned
              orders appear under Current delivery.
            </p>
          </div>
        ) : (
          <div className="mt-8 space-y-5">
            {visibleDeliveries.map((delivery) => {
              const action = statusActions[delivery.status];

              return (
                <article
                  key={delivery._id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <p className="text-sm text-slate-500">
                        Delivery #{delivery._id.slice(-8).toUpperCase()}
                      </p>
                      <h2 className="mt-1 text-xl font-bold text-slate-950">
                        {delivery.restaurant?.name || 'Restaurant'}
                      </h2>
                    </div>
                    <OrderStatusBadge status={delivery.status} />
                  </div>

                  <div className="mt-5 grid gap-5 border-t pt-5 md:grid-cols-2">
                    <AddressBlock title="Pickup address" address={delivery.pickupAddress} />
                    <AddressBlock title="Delivery address" address={delivery.deliveryAddress} />
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t pt-5">
                    <span className="font-semibold text-slate-700">
                      Delivery earnings: ₹{delivery.earnings}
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
                        className="min-h-12 rounded-xl bg-brand-600 px-5 py-3 font-bold text-white hover:bg-brand-700 disabled:opacity-60"
                      >
                        {action.label}
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
            {visibleDeliveries.length === 0 && (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
                <h2 className="font-bold text-slate-900">
                  {view === 'completed'
                    ? 'No completed deliveries yet'
                    : 'No current deliveries assigned'}
                </h2>
                <p className="mt-2 text-slate-600">
                  {view === 'completed'
                    ? 'Your completed deliveries will appear here.'
                    : 'When an admin assigns an order, it will appear here.'}
                </p>
              </div>
            )}
          </div>
        )}
      </section>
    </main>
  );
}

function AddressBlock({ title, address }) {
  return (
    <div>
      <h3 className="font-bold text-slate-900">{title}</h3>
      <p className="mt-2 text-sm leading-6 text-slate-600">
        {address?.addressLine}, {address?.city}, {address?.state} - {address?.pincode}
      </p>
    </div>
  );
}

function DeliveryCard({ title, value, description, to, selected }) {
  return (
    <Link
      to={to}
      className={`block rounded-2xl border p-5 shadow-sm transition hover:shadow-md ${
        selected
          ? 'border-brand-500 bg-brand-50'
          : 'border-slate-200 bg-white'
      }`}
    >
      <p className="text-sm font-bold text-slate-600">{title}</p>
      <p className="mt-2 text-xl font-extrabold text-slate-950">{value}</p>
      <p className="mt-2 text-sm leading-5 text-slate-600">{description}</p>
    </Link>
  );
}

export default DeliveryDashboardPage;
