import { useEffect } from 'react';
import { ArrowRight, ReceiptText, RefreshCw, Star } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import OrderStatusBadge from '../../components/OrderStatusBadge';
import { PageSkeleton } from '../../components/loading/Skeleton';
import { loadOrders } from '../../redux/orderSlice';

function OrderHistoryPage() {
  const dispatch = useDispatch();
  const { orders, loading, loaded, error } = useSelector((state) => state.order);

  useEffect(() => {
    if (!loaded) {
      dispatch(loadOrders());
    }
  }, [dispatch, loaded]);

  if (!loaded && loading) {
    return <PageSkeleton cards={3} />;
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 dark:bg-slate-950 sm:px-6 sm:py-10">
      <section className="mx-auto max-w-4xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-950 dark:text-white">
              Your orders
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Track active deliveries or review past meals.
            </p>
          </div>
          <button
            type="button"
            onClick={() => dispatch(loadOrders())}
            disabled={loading}
            className="fe-btn-secondary"
          >
            <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>

        {error && (
          <p role="alert" className="fe-alert-error mt-5">
            {error}
          </p>
        )}

        <div className="mt-7 space-y-4">
          {orders.map((order) => (
            <article key={order._id} className="fe-card p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                    <span className="font-mono font-bold text-slate-700 dark:text-slate-300">
                      #{order._id.slice(-8).toUpperCase()}
                    </span>
                    {order.createdAt && (
                      <>
                        <span>·</span>
                        <span>
                          {new Date(order.createdAt).toLocaleString(undefined, {
                            dateStyle: 'medium',
                            timeStyle: 'short',
                          })}
                        </span>
                      </>
                    )}
                  </div>
                  <h2 className="mt-1.5 text-lg font-extrabold text-slate-950 dark:text-white">
                    {order.restaurant?.name || 'Restaurant'}
                  </h2>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                    {order.items
                      .map((item) => `${item.name} × ${item.quantity}`)
                      .join(', ')}
                  </p>
                </div>
                <OrderStatusBadge status={order.status} />
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
                <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                  <span className="rounded-full bg-slate-100 px-2.5 py-1 uppercase text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    {order.payment?.method?.replaceAll('_', ' ')}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-1 capitalize ${
                      order.payment?.status === 'paid'
                        ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                        : order.payment?.status === 'failed'
                          ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300'
                          : 'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300'
                    }`}
                  >
                    Payment: {order.payment?.status}
                  </span>
                </div>
                <strong className="text-lg font-extrabold text-slate-950 dark:text-white">
                  ₹{Number(order.totals?.total || 0).toFixed(2)}
                </strong>
              </div>

              <div className="mt-4 flex flex-wrap gap-2.5">
                <Link
                  to={`/orders/${order._id}/tracking`}
                  className="fe-btn-secondary !py-2"
                >
                  Track order
                  <ArrowRight size={14} />
                </Link>
                {order.status === 'delivered' && (
                  <Link
                    to={`/orders/${order._id}/review`}
                    className="fe-btn-primary !py-2"
                  >
                    <Star size={14} />
                    Rate this order
                  </Link>
                )}
              </div>
            </article>
          ))}
        </div>

        {orders.length === 0 && !loading && (
          <div className="fe-card mt-8 p-10 text-center">
            <ReceiptText size={32} className="mx-auto text-slate-400" />
            <h2 className="mt-4 text-lg font-extrabold text-slate-900 dark:text-white">
              No orders yet
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Your placed orders will show up here.
            </p>
            <Link to="/restaurants" className="fe-btn-primary mt-5">
              Browse restaurants
            </Link>
          </div>
        )}
      </section>
    </main>
  );
}

export default OrderHistoryPage;
