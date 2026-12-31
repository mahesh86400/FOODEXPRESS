import { useEffect } from 'react';
import { RefreshCw } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { PageSkeleton } from '../../components/loading/Skeleton';
import OrderStatusBadge from '../../components/OrderStatusBadge';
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
  accepted: [{ label: 'Start preparing', status: 'preparing' }],
  preparing: [{ label: 'Mark ready for pickup', status: 'ready_for_pickup' }],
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

  if (!loaded && loading) {
    return <PageSkeleton cards={3} />;
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 dark:bg-slate-950 sm:px-6 sm:py-10">
      <section className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-950 dark:text-white">
              Restaurant orders
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Accept incoming orders, prepare food, and mark them ready for pickup.
            </p>
          </div>
          <button
            type="button"
            onClick={() => dispatch(loadRestaurantOrders())}
            disabled={loading}
            className="fe-btn-secondary"
          >
            <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>

        <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Total orders" value={stats.totalOrders ?? 0} />
          <StatCard label="Active orders" value={stats.activeOrders ?? 0} />
          <StatCard label="Completed" value={stats.completedOrders ?? 0} />
          <StatCard label="Sales revenue" value={`₹${Number(stats.revenue || 0).toFixed(2)}`} />
        </div>

        {error && (
          <p role="alert" className="fe-alert-error mt-5">
            {error}
          </p>
        )}

        <div className="mt-7 space-y-4">
          {orders.map((order) => (
            <article key={order._id} className="fe-card p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="font-mono text-xs font-bold text-slate-500 dark:text-slate-400">
                    Order #{order._id.slice(-8).toUpperCase()}
                  </p>
                  <h2 className="mt-1 text-lg font-extrabold text-slate-950 dark:text-white">
                    {order.customer?.name || 'Customer'}
                  </h2>
                  {order.customer?.phone && (
                    <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
                      {order.customer.phone}
                    </p>
                  )}
                </div>
                <OrderStatusBadge status={order.status} />
              </div>

              <div className="mt-4 space-y-1.5 border-t border-slate-100 pt-4 dark:border-slate-800">
                {order.items.map((item, index) => (
                  <div key={`${item.food}-${index}`} className="flex justify-between text-sm">
                    <span className="text-slate-600 dark:text-slate-400">
                      {item.name} × {item.quantity}
                    </span>
                    <strong className="font-bold text-slate-900 dark:text-white">
                      ₹{Number(item.price) * Number(item.quantity)}
                    </strong>
                  </div>
                ))}
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-4 dark:border-slate-800">
                <div>
                  <strong className="text-lg font-extrabold text-slate-950 dark:text-white">
                    Total: ₹{Number(order.totals?.total || 0).toFixed(2)}
                  </strong>
                  <span className="ml-2 text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">
                    {order.payment?.method?.replaceAll('_', ' ')} ({order.payment?.status})
                  </span>
                </div>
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
                      className={
                        action.danger
                          ? 'rounded-xl border border-rose-200 px-4 py-2.5 text-xs font-bold text-rose-600 transition hover:bg-rose-50 disabled:opacity-50 dark:border-rose-900/60 dark:text-rose-400 dark:hover:bg-rose-950/40'
                          : 'fe-btn-primary !px-4 !py-2.5 !text-xs'
                      }
                    >
                      {action.label}
                    </button>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>

        {orders.length === 0 && !loading && (
          <div className="fe-card mt-8 border-dashed p-10 text-center text-sm text-slate-500 dark:text-slate-400">
            No restaurant orders yet.
          </div>
        )}
      </section>
    </main>
  );
}

function StatCard({ label, value }) {
  return (
    <article className="fe-card p-5">
      <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
        {label}
      </p>
      <p className="mt-2 text-2xl font-extrabold text-slate-950 dark:text-white">
        {value}
      </p>
    </article>
  );
}

export default RestaurantOrdersPage;
