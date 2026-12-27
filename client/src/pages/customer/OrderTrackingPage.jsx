import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';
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

  if (loading || !selectedOrder) {
    if (error) {
      return (
        <main className="grid min-h-screen place-items-center px-5 text-center text-red-600">
          {error}
        </main>
      );
    }

    return <PageSkeleton cards={3} />;
  }

  const currentStep = statusSteps.findIndex(
    (step) => step.status === selectedOrder.status,
  );

  return (
    <main className="min-h-screen bg-slate-50 px-5 py-10">
      <section className="mx-auto max-w-5xl">
        <p className="text-sm font-semibold uppercase tracking-wider text-brand-600">
          Order status snapshot
        </p>
        <h1 className="mt-2 text-3xl font-bold">
          Track order #{selectedOrder._id.slice(-8).toUpperCase()}
        </h1>
        <p className="mt-2 text-slate-600">
          Status is retrieved from the backend. This page does not use live GPS
          or real-time location updates.
        </p>

        <div className="mt-8 grid gap-8 lg:grid-cols-3">
          <section className="rounded-2xl bg-white p-6 shadow-sm lg:col-span-2">
            <h2 className="text-xl font-bold">Order timeline</h2>
            <div className="mt-6 space-y-5">
              {statusSteps.map((step, index) => {
                const isComplete =
                  currentStep >= index || selectedOrder.status === 'delivered';
                return (
                  <div key={step.status} className="flex gap-4">
                    <div
                      className={`mt-1 h-4 w-4 rounded-full border-2 ${
                        isComplete
                          ? 'border-brand-600 bg-brand-600'
                          : 'border-slate-300 bg-white'
                      }`}
                    />
                    <div>
                      <p className={isComplete ? 'font-semibold' : 'text-slate-500'}>
                        {step.label}
                      </p>
                      {step.status === selectedOrder.status && (
                        <p className="mt-1 text-sm text-brand-700">Current status</p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <aside className="space-y-5">
            <InfoCard title="Restaurant">
              <p className="font-semibold">{selectedOrder.restaurant?.name}</p>
              <p className="mt-2 text-sm text-slate-600">
                {selectedOrder.restaurant?.address?.addressLine}
              </p>
            </InfoCard>
            <InfoCard title="Delivery partner">
              <p className="font-semibold">
                {selectedOrder.deliveryPartner?.name || 'Not assigned yet'}
              </p>
              {selectedOrder.deliveryPartner?.phone && (
                <p className="mt-2 text-sm text-slate-600">
                  {selectedOrder.deliveryPartner.phone}
                </p>
              )}
            </InfoCard>
            <InfoCard title="Estimated delivery">
              <p className="font-semibold">
                {selectedOrder.estimatedDeliveryAt
                  ? new Date(selectedOrder.estimatedDeliveryAt).toLocaleString()
                  : 'Pending'}
              </p>
            </InfoCard>
          </aside>
        </div>

        <section className="mt-8 rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="text-xl font-bold">Route preview</h2>
          <p className="mt-2 text-sm text-slate-500">
            Illustrative map-style UI only. It does not show real location data.
          </p>
          <div className="mt-6 grid min-h-64 place-items-center rounded-2xl bg-gradient-to-br from-orange-100 to-slate-200 p-8">
            <div className="flex w-full max-w-xl items-center justify-between">
              <MapPoint label="Restaurant" />
              <div className="mx-4 h-1 flex-1 border-t-4 border-dashed border-brand-600" />
              <MapPoint label="Your address" />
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

function InfoCard({ title, children }) {
  return (
    <section className="rounded-2xl bg-white p-5 shadow-sm">
      <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
        {title}
      </h2>
      <div className="mt-3">{children}</div>
    </section>
  );
}

function MapPoint({ label }) {
  return (
    <div className="text-center">
      <div className="mx-auto h-10 w-10 rounded-full bg-brand-600 shadow" />
      <p className="mt-2 text-sm font-semibold">{label}</p>
    </div>
  );
}

function AddressInfo({ title, address }) {
  return (
    <div className="rounded-xl bg-slate-50 p-4">
      <h3 className="font-bold">{title}</h3>
      <p className="mt-2 text-sm text-slate-600">
        {address?.addressLine}, {address?.city}, {address?.state} - {address?.pincode}
      </p>
    </div>
  );
}

export default OrderTrackingPage;

