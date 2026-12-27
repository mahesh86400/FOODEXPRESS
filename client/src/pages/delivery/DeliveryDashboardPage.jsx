import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { PageSkeleton } from '../../components/loading/Skeleton';
import {
  changeDeliveryStatus,
  clearDeliveryError,
  loadMyDeliveries,
} from '../../redux/deliverySlice';

const statusActions = {
  assigned: { label: 'Mark picked up', action: 'pickup' },
  picked_up: {
    label: 'Start delivery',
    action: 'out_for_delivery',
  },
  out_for_delivery: { label: 'Mark delivered', action: 'deliver' },
};

function DeliveryDashboardPage() {
  const dispatch = useDispatch();
  const { deliveries, stats, loading, loaded, error } = useSelector(
    (state) => state.delivery,
  );

  useEffect(() => {
    if (!loaded) {
      dispatch(loadMyDeliveries());
    }
  }, [dispatch, loaded]);

  useEffect(() => {
    return () => dispatch(clearDeliveryError());
  }, [dispatch]);

  if (!loaded) {
    return <PageSkeleton cards={3} />;
  }

  return (
    <main className="min-h-screen bg-slate-50 px-5 py-10">
      <section className="mx-auto max-w-6xl">
        <h1 className="text-3xl font-bold">Delivery dashboard</h1>
        <p className="mt-2 text-slate-600">
          View assigned orders and update pickup and delivery progress.
        </p>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Total deliveries" value={stats.totalDeliveries} />
          <StatCard label="Active" value={stats.activeDeliveries} />
          <StatCard label="Completed" value={stats.completedDeliveries} />
          <StatCard label="Earnings" value={`₹${stats.earnings}`} />
        </div>

        {error && (
          <p className="mt-5 rounded-xl bg-red-50 px-4 py-3 text-red-700">
            {error}
          </p>
        )}

        <div className="mt-8 space-y-5">
          {deliveries.map((delivery) => {
            const action = statusActions[delivery.status];

            return (
              <article key={delivery._id} className="rounded-2xl bg-white p-6 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="text-sm text-slate-500">
                      Delivery #{delivery._id.slice(-8).toUpperCase()}
                    </p>
                    <h2 className="mt-1 text-xl font-bold">
                      {delivery.restaurant?.name || 'Restaurant'}
                    </h2>
                  </div>
                  <span className="rounded-full bg-brand-100 px-4 py-2 text-sm font-semibold text-brand-700">
                    {delivery.status.replaceAll('_', ' ')}
                  </span>
                </div>

                <div className="mt-5 grid gap-5 border-t pt-5 md:grid-cols-2">
                  <AddressBlock title="Pickup address" address={delivery.pickupAddress} />
                  <AddressBlock
                    title="Delivery address"
                    address={delivery.deliveryAddress}
                  />
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t pt-5">
                  <span className="text-sm text-slate-500">
                    Earnings: ₹{delivery.earnings}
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
                      className="rounded-xl bg-brand-600 px-5 py-3 font-semibold text-white disabled:opacity-60"
                    >
                      {action.label}
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>

        {deliveries.length === 0 && (
          <div className="mt-8 rounded-2xl border border-dashed p-10 text-center text-slate-500">
            No delivery assignments yet.
          </div>
        )}
      </section>
    </main>
  );
}

function AddressBlock({ title, address }) {
  return (
    <div>
      <h3 className="font-bold">{title}</h3>
      <p className="mt-2 text-sm text-slate-600">
        {address?.addressLine}, {address?.city}, {address?.state} - {address?.pincode}
      </p>
    </div>
  );
}

function StatCard({ label, value }) {
  return (
    <article className="rounded-2xl bg-white p-5 shadow-sm">
      <p className="text-sm text-slate-500">{label}</p>
      <p className="mt-2 text-2xl font-bold">{value}</p>
    </article>
  );
}

export default DeliveryDashboardPage;

