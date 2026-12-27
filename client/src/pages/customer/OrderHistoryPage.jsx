import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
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

  if (!loaded) {
    return <PageSkeleton cards={3} />;
  }

  return (
    <main className="min-h-screen bg-slate-50 px-5 py-10">
      <section className="mx-auto max-w-4xl">
        <h1 className="text-3xl font-bold">Your orders</h1>
        {error && (
          <p className="mt-5 rounded-xl bg-red-50 px-4 py-3 text-red-700">{error}</p>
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
                    {order.restaurant?.name || 'Restaurant'}
                  </h2>
                  <p className="mt-2 text-sm text-slate-600">
                    {order.items.length} item(s) · {order.payment.method}
                  </p>
                </div>
                <span className="rounded-full bg-brand-100 px-4 py-2 text-sm font-semibold text-brand-700">
                  {order.status.replaceAll('_', ' ')}
                </span>
              </div>
              <div className="mt-5 flex items-center justify-between border-t pt-5">
                <span className="text-sm text-slate-500">
                  Payment: {order.payment.status}
                </span>
                <strong>₹{order.totals.total}</strong>
              </div>
              <div className="mt-4 flex flex-wrap gap-3">
                <Link
                  to={`/orders/${order._id}/tracking`}
                  className="rounded-lg border px-4 py-2 text-sm font-semibold"
                >
                  Track order
                </Link>
                {order.status === 'delivered' && (
                  <Link
                    to={`/orders/${order._id}/review`}
                    className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white"
                  >
                    Rate this order
                  </Link>
                )}
              </div>
            </article>
          ))}
        </div>
        {orders.length === 0 && (
          <div className="mt-8 rounded-2xl border border-dashed p-10 text-center text-slate-500">
            You have not placed any orders yet.
          </div>
        )}
        {loading && <p className="mt-5 text-slate-500">Refreshing orders...</p>}
      </section>
    </main>
  );
}

export default OrderHistoryPage;

