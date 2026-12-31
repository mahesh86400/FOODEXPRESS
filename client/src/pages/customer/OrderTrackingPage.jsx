import { useEffect } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Bike,
  CheckCircle2,
  Clock,
  MapPin,
  RefreshCw,
  Store,
} from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useParams } from 'react-router-dom';
import OrderStatusBadge from '../../components/OrderStatusBadge';
import { PageSkeleton } from '../../components/loading/Skeleton';
import {
  clearSelectedOrder,
  loadOrderById,
} from '../../redux/orderSlice';

const statusSteps = [
  { status: 'placed', label: 'Order placed' },
  { status: 'accepted', label: 'Restaurant accepted' },
  { status: 'preparing', label: 'Preparing food' },
  { status: 'ready_for_pickup', label: 'Ready for pickup' },
  { status: 'assigned', label: 'Delivery partner assigned' },
  { status: 'picked_up', label: 'Picked up' },
  { status: 'out_for_delivery', label: 'Out for delivery' },
  { status: 'delivered', label: 'Delivered' },
];

function OrderTrackingPage() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const { selectedOrder, loading, error } = useSelector(
    (state) => state.order,
  );

  useEffect(() => {
    dispatch(loadOrderById(id));
    return () => dispatch(clearSelectedOrder());
  }, [dispatch, id]);

  if ((loading && !selectedOrder) || (!selectedOrder && !error)) {
    return <PageSkeleton cards={3} />;
  }

  if (error && !selectedOrder) {
    return (
      <main className="grid min-h-[75vh] place-items-center bg-slate-50 px-5 text-center dark:bg-slate-950">
        <div className="fe-card max-w-md p-8">
          <p className="fe-alert-error">{error}</p>
          <Link to="/orders" className="fe-btn-primary mt-5">
            <ArrowLeft size={16} />
            Back to orders
          </Link>
        </div>
      </main>
    );
  }

  const isTerminated =
    selectedOrder.status === 'rejected' || selectedOrder.status === 'cancelled';
  const currentStep = statusSteps.findIndex(
    (step) => step.status === selectedOrder.status,
  );

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 dark:bg-slate-950 sm:px-6 sm:py-10">
      <section className="mx-auto max-w-5xl">
        <Link
          to="/orders"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-brand-600 dark:text-slate-400 dark:hover:text-brand-400"
        >
          <ArrowLeft size={15} />
          Back to orders
        </Link>

        <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">
              Order status snapshot
            </p>
            <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-950 dark:text-white">
              Order #{selectedOrder._id.slice(-8).toUpperCase()}
            </h1>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
              Status is loaded from the server via REST. Live GPS tracking is not used.
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <OrderStatusBadge status={selectedOrder.status} />
            <button
              type="button"
              onClick={() => dispatch(loadOrderById(id))}
              disabled={loading}
              className="fe-btn-secondary !py-2"
            >
              <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
              Refresh
            </button>
          </div>
        </div>

        {isTerminated && (
          <div
            role="alert"
            className="mt-6 flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-5 text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-200"
          >
            <AlertCircle size={20} className="mt-0.5 shrink-0" />
            <div>
              <h2 className="font-bold">
                This order was {selectedOrder.status}
              </h2>
              <p className="mt-1 text-sm">
                {selectedOrder.status === 'rejected'
                  ? 'The restaurant could not accept this order. Please browse other restaurants.'
                  : 'This order was cancelled and will not be delivered.'}
              </p>
            </div>
          </div>
        )}

        <div className="mt-7 grid gap-7 lg:grid-cols-3">
          <section className="fe-card p-6 lg:col-span-2">
            <h2 className="text-lg font-extrabold text-slate-950 dark:text-white">
              Order timeline
            </h2>
            <ol className="mt-6 space-y-0">
              {statusSteps.map((step, index) => {
                const isComplete =
                  !isTerminated &&
                  (currentStep >= index || selectedOrder.status === 'delivered');
                const isCurrent = step.status === selectedOrder.status;
                const isLast = index === statusSteps.length - 1;

                return (
                  <li key={step.status} className="relative flex gap-4 pb-6 last:pb-0">
                    {!isLast && (
                      <span
                        aria-hidden="true"
                        className={`absolute left-[11px] top-6 h-[calc(100%-16px)] w-0.5 ${
                          !isTerminated && currentStep > index
                            ? 'bg-brand-500'
                            : 'bg-slate-200 dark:bg-slate-800'
                        }`}
                      />
                    )}
                    <span className="relative z-10 mt-0.5 shrink-0">
                      {isComplete ? (
                        <CheckCircle2
                          size={24}
                          className={`${
                            isCurrent ? 'text-brand-600 dark:text-brand-400' : 'text-emerald-600 dark:text-emerald-400'
                          } bg-white dark:bg-slate-900 rounded-full`}
                        />
                      ) : (
                        <span className="block h-6 w-6 rounded-full border-2 border-slate-300 bg-white dark:border-slate-700 dark:bg-slate-900" />
                      )}
                    </span>
                    <div className="min-w-0 pt-0.5">
                      <p
                        className={`text-sm font-bold ${
                          isComplete
                            ? 'text-slate-950 dark:text-white'
                            : 'text-slate-400 dark:text-slate-500'
                        }`}
                      >
                        {step.label}
                      </p>
                      {isCurrent && (
                        <p className="mt-0.5 text-xs font-semibold text-brand-700 dark:text-brand-400">
                          Current status
                        </p>
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>
          </section>

          <aside className="space-y-4">
            <InfoCard icon={Store} title="Restaurant">
              <p className="font-bold text-slate-950 dark:text-white">
                {selectedOrder.restaurant?.name}
              </p>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                {selectedOrder.restaurant?.address?.addressLine}
              </p>
            </InfoCard>

            <InfoCard icon={Bike} title="Delivery partner">
              <p className="font-bold text-slate-950 dark:text-white">
                {selectedOrder.deliveryPartner?.name || 'Not assigned yet'}
              </p>
              {selectedOrder.deliveryPartner?.phone && (
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                  {selectedOrder.deliveryPartner.phone}
                </p>
              )}
            </InfoCard>

            <InfoCard icon={Clock} title="Estimated delivery">
              <p className="font-bold text-slate-950 dark:text-white">
                {selectedOrder.estimatedDeliveryAt
                  ? new Date(selectedOrder.estimatedDeliveryAt).toLocaleString(
                      undefined,
                      { dateStyle: 'medium', timeStyle: 'short' },
                    )
                  : 'Pending'}
              </p>
            </InfoCard>

            <div className="fe-card p-5">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Items ordered
              </h2>
              <ul className="mt-3 space-y-2 text-sm">
                {(selectedOrder.items || []).map((item, index) => (
                  <li key={`${item.food}-${index}`} className="flex justify-between gap-2">
                    <span className="text-slate-600 dark:text-slate-400">
                      {item.name} × {item.quantity}
                    </span>
                    <strong className="font-bold text-slate-900 dark:text-white">
                      ₹{Number(item.price) * Number(item.quantity)}
                    </strong>
                  </li>
                ))}
              </ul>
              <div className="mt-3 flex justify-between border-t border-slate-100 pt-3 text-sm font-extrabold text-slate-950 dark:border-slate-800 dark:text-white">
                <span>Total</span>
                <span>₹{Number(selectedOrder.totals?.total || 0).toFixed(2)}</span>
              </div>
            </div>
          </aside>
        </div>

        <section className="fe-card mt-7 p-6">
          <h2 className="text-lg font-extrabold text-slate-950 dark:text-white">
            Route preview
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Illustrative preview only — does not show live GPS coordinates.
          </p>
          <div className="mt-5 grid min-h-48 place-items-center rounded-2xl bg-gradient-to-br from-orange-100 via-amber-50 to-slate-100 p-8 dark:from-brand-950/50 dark:via-slate-900 dark:to-slate-800">
            <div className="flex w-full max-w-lg items-center justify-between">
              <MapPoint icon={Store} label="Restaurant" />
              <div className="mx-4 h-0.5 flex-1 border-t-4 border-dashed border-brand-500/80" />
              <MapPoint icon={MapPin} label="Your address" />
            </div>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <AddressInfo title="Pickup address" address={selectedOrder.restaurant?.address} />
            <AddressInfo title="Delivery address" address={selectedOrder.deliveryAddress} />
          </div>
        </section>
      </section>
    </main>
  );
}

function InfoCard({ icon: Icon, title, children }) {
  return (
    <section className="fe-card p-5">
      <h2 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
        <Icon size={14} className="text-brand-600 dark:text-brand-400" />
        {title}
      </h2>
      <div className="mt-2.5">{children}</div>
    </section>
  );
}

function MapPoint({ icon: Icon, label }) {
  return (
    <div className="text-center">
      <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-brand-600 text-white shadow-md">
        <Icon size={22} />
      </div>
      <p className="mt-2 text-xs font-bold text-slate-800 dark:text-slate-200">
        {label}
      </p>
    </div>
  );
}

function AddressInfo({ title, address }) {
  return (
    <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800/60">
      <h3 className="text-sm font-bold text-slate-900 dark:text-white">{title}</h3>
      <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
        {address?.addressLine}, {address?.city}, {address?.state} - {address?.pincode}
      </p>
    </div>
  );
}

export default OrderTrackingPage;
