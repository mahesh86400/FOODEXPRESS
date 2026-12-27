import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { PageSkeleton } from '../../components/loading/Skeleton';
import {
  changeRestaurantOrderStatus,
  clearRestaurantOrderError,
  loadRestaurantOrders,
} from '../../redux/restaurantOrderSlice';

const statusActions = {
  placed: [
    { label: 'Accept order', status: 'accepted' },
    { label: 'Reject order', status: 'rejected', danger: true },
  ],
  accepted: [
    { label: 'Start preparing', status: 'preparing' },
  ],
  preparing: [
    { label: 'Mark ready for pickup', status: 'ready_for_pickup' },
  ],
};

function RestaurantOrdersPage() {
  const dispatch = useDispatch();
  const { orders, stats, loading, loaded, error } = useSelector(
    (state) => state.restaurantOrder,
  );

  useEffect(() => {
    if (!loaded) {
      dispatch(loadRestaurantOrders());
    }
  }, [dispatch, loaded]);

  useEffect(() => {
    return () => dispatch(clearRestaurantOrderError());
  }, [dispatch]);

  if (!loaded) {
    return <PageSkeleton cards={3} />;
  }

  return (
    <main className="min-h-screen bg-slate-50 px-5 py-10">
      <section className="mx-auto max-w-6xl">
        <h1 className="text-3xl font-bold">Restaurant orders</h1>
        <p className="mt-2 text-slate-600">
          Accept orders, prepare food, and mark it ready for pickup.
        </p>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Total orders" value={stats.totalOrders} />
          <StatCard label="Active orders" value={stats.activeOrders} />
          <StatCard label="Completed" value={stats.completedOrders} />
          <StatCard label="Sales revenue" value={`₹${stats.revenue}`} />
        </div>

        {error && (
          <p className="mt-5 rounded-xl bg-red-50 px-4 py-3 text-red-700">
            {error}
          </p>
        )}

        <div className="mt-8 space-y-5">
          {orders.map((order) => (
            <article key={order._id} className="rounded-2xl bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-sm text-slate-500">
                    Order #{order._id.slice(-8).toUpperCase()}
                  </p>
                  <h2 className="mt-1 text-xl font-bold">
                    {order.customer?.name || 'Customer'}
                  </h2>
                  <p className="mt-1 text-sm text-slate-600">
                    {order.customer?.phone}
                  </p>
                </div>
                <span className="rounded-full bg-brand-100 px-4 py-2 text-sm font-semibold text-brand-700">
                  {order.status.replaceAll('_', ' ')}
                </span>
              </div>

              <div className="mt-5 border-t pt-5">
                {order.items.map((item) => (
                  <div key={item.food} className="flex justify-between py-1 text-sm">
                    <span>{item.name} × {item.quantity}</span>
                    <strong>₹{item.price * item.quantity}</strong>
                  </div>
                ))}
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t pt-5">
                <strong>Order total: ₹{order.totals.total}</strong>
                <div className="flex flex-wrap gap-2">
                  {(statusActions[order.status] || []).map((action) => (
                    <button
                      key={action.status}
                      type="button"
                      onClick={() =>
                        dispatch(
                          changeRestaurantOrderStatus({
                            orderId: order._id,
                            status: action.status,
                          }),
                        )
                      }
                      disabled={loading}
                      className={`rounded-lg px-4 py-2 text-sm font-semibold ${
                        action.danger
                          ? 'border border-red-200 text-red-600'
                          : 'bg-brand-600 text-white'
                      }`}
                    >
                      {action.label}
                    </button>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>

        {orders.length === 0 && (
          <div className="mt-8 rounded-2xl border border-dashed p-10 text-center text-slate-500">
            No restaurant orders yet.
          </div>
        )}
      </section>
    </main>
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

export default RestaurantOrdersPage;

