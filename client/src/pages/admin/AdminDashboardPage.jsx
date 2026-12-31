import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useSearchParams } from 'react-router-dom';
import OrderStatusBadge from '../../components/OrderStatusBadge';
import { PageSkeleton } from '../../components/loading/Skeleton';
import {
  addCoupon,
  assignPartner,
  changeRestaurantApproval,
  changeUserStatus,
  clearAdminError,
  loadAdminData,
  removeCoupon,
} from '../../redux/adminSlice';
import { DEMO_COUPON_FORM } from '../../utils/demoData';

const tabs = [
  'Overview',
  'Users',
  'Restaurants',
  'Orders',
  'Coupons',
];

const emptyCoupon = DEMO_COUPON_FORM;

function AdminDashboardPage() {
  const dispatch = useDispatch();
  const {
    stats,
    customers,
    restaurantOwners,
    restaurants,
    orders,
    partners,
    coupons,
    loading,
    loaded,
    error,
  } = useSelector((state) => state.admin);
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedTab = searchParams.get('tab');
  const activeTab = tabs.includes(requestedTab) ? requestedTab : 'Overview';
  const [selectedPartners, setSelectedPartners] = useState({});
  const [couponForm, setCouponForm] = useState(emptyCoupon);

  useEffect(() => {
    if (!loaded) {
      dispatch(loadAdminData());
    }
  }, [dispatch, loaded]);

  useEffect(() => {
    return () => dispatch(clearAdminError());
  }, [dispatch]);

  function handleCouponChange(event) {
    setCouponForm({
      ...couponForm,
      [event.target.name]: event.target.value,
    });
  }

  function handleCouponSubmit(event) {
    event.preventDefault();
    dispatch(
      addCoupon({
        code: couponForm.code,
        description: couponForm.description,
        discountType: couponForm.discountType,
        discountValue: Number(couponForm.discountValue),
        minOrder: Number(couponForm.minOrder || 0),
        maxDiscount: Number(couponForm.maxDiscount || 0),
        usageLimit: Number(couponForm.usageLimit || 0),
        validFrom: couponForm.validFrom || undefined,
        validUntil: couponForm.validUntil,
      }),
    );
    setCouponForm(emptyCoupon);
  }

  function selectTab(tab) {
    setSearchParams(tab === 'Overview' ? {} : { tab });
  }

  if (!loaded) {
    return <PageSkeleton cards={3} />;
  }

  return (
    <main className="min-h-screen bg-slate-100">
      <div className="mx-auto grid max-w-7xl lg:grid-cols-[220px_1fr]">
        <aside className="bg-slate-950 p-5 text-white">
          <h1 className="text-xl font-bold">FoodExpress Admin</h1>
          <nav className="mt-8 flex gap-2 overflow-x-auto lg:flex-col">
            {tabs.map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => selectTab(tab)}
                className={`rounded-lg px-4 py-3 text-left text-sm font-semibold ${
                  activeTab === tab ? 'bg-brand-600' : 'text-slate-300'
                }`}
              >
                {tab}
              </button>
            ))}
          </nav>
        </aside>

        <section className="p-5 sm:p-8">
          <div className="flex items-center justify-between">
            <h2 className="text-3xl font-bold">{activeTab}</h2>
            {loading && <span className="text-sm text-slate-500">Updating...</span>}
          </div>
          {error && (
            <p className="mt-5 rounded-xl bg-red-50 px-4 py-3 text-red-700">
              {error}
            </p>
          )}

          {activeTab === 'Overview' && (
            <>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <AdminActionCard title="Users" summary={`${customers.length + restaurantOwners.length + partners.length} accounts`} description="Manage customers, restaurant owners, and delivery partners." onClick={() => selectTab('Users')} />
              <AdminActionCard title="Restaurants" summary={`${restaurants.length} restaurants`} description="Review profiles and approval status." onClick={() => selectTab('Restaurants')} />
              <AdminActionCard title="Orders" summary={`${orders.length} orders`} description="Review orders and assign delivery partners." onClick={() => selectTab('Orders')} />
              <AdminActionCard title="Coupons" summary={`${coupons.length} coupons`} description="Create or deactivate customer coupons." onClick={() => selectTab('Coupons')} />
            </div>
            <div className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              <StatCard label="Customers" value={stats.customers} />
              <StatCard label="Restaurants" value={stats.restaurants} />
              <StatCard label="Delivery partners" value={stats.deliveryPartners} />
              <StatCard label="Pending approvals" value={stats.pendingRestaurants} />
              <StatCard label="Total orders" value={stats.orders} />
              <StatCard label="Delivered revenue" value={`₹${stats.revenue}`} />
            </div>
            </>
          )}

          {activeTab === 'Users' && (
            <div className="mt-8 space-y-8">
              {[
                { title: 'Customers', entries: customers },
                { title: 'Restaurant owners', entries: restaurantOwners },
                { title: 'Delivery partners', entries: partners },
              ].map((group) => (
                <section key={group.title}>
                  <h3 className="mb-3 text-xl font-bold">{group.title}</h3>
                  <div className="space-y-3">
                    {group.entries.map((person) => (
                      <AdminRow key={person._id}>
                        <div>
                          <strong>{person.name}</strong>
                          <p className="text-sm text-slate-500">{person.email}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            dispatch(
                              changeUserStatus({
                                userId: person._id,
                                isActive: !person.isActive,
                              }),
                            )
                          }
                          className="min-h-11 rounded-lg border px-4 py-2 text-sm font-bold"
                        >
                          {person.isActive ? 'Deactivate' : 'Activate'}
                        </button>
                      </AdminRow>
                    ))}
                    {group.entries.length === 0 && (
                      <p className="rounded-xl bg-white p-4 text-slate-600">
                        No {group.title.toLowerCase()} yet.
                      </p>
                    )}
                  </div>
                </section>
              ))}
            </div>
          )}

          {activeTab === 'Restaurants' && (
            <div className="mt-8 space-y-3">
              {restaurants.map((restaurant) => (
                <AdminRow key={restaurant._id}>
                  <div>
                    <strong>{restaurant.name}</strong>
                    <p className="text-sm text-slate-500">
                      {restaurant.approvalStatus} · {restaurant.owner?.email}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        dispatch(
                          changeRestaurantApproval({
                            restaurantId: restaurant._id,
                            approvalStatus: 'approved',
                          }),
                        )
                      }
                      className="rounded-lg bg-green-600 px-3 py-2 text-sm text-white"
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        dispatch(
                          changeRestaurantApproval({
                            restaurantId: restaurant._id,
                            approvalStatus: 'rejected',
                          }),
                        )
                      }
                      className="rounded-lg border border-red-200 px-3 py-2 text-sm text-red-600"
                    >
                      Reject
                    </button>
                  </div>
                </AdminRow>
              ))}
            </div>
          )}

          {activeTab === 'Orders' && (
            <div className="mt-8 space-y-4">
              {orders.map((order) => (
                <article key={order._id} className="rounded-2xl bg-white p-5 shadow-sm">
                  <div className="flex flex-wrap justify-between gap-3">
                    <div>
                      <strong>{order.restaurant?.name}</strong>
                      <p className="text-sm text-slate-500">
                        {order.customer?.name} · {order.status}
                      </p>
                    </div>
                    <strong>₹{order.totals.total}</strong>
                  </div>
                  {order.status === 'ready_for_pickup' && (
                    <div className="mt-4 flex flex-wrap gap-3">
                      <select
                        value={selectedPartners[order._id] || ''}
                        onChange={(event) =>
                          setSelectedPartners({
                            ...selectedPartners,
                            [order._id]: event.target.value,
                          })
                        }
                        className="rounded-lg border px-3 py-2"
                      >
                        <option value="">Select delivery partner</option>
                        {partners
                          .filter((partner) => partner.isActive)
                          .map((partner) => (
                            <option key={partner._id} value={partner._id}>
                              {partner.name}
                            </option>
                          ))}
                      </select>
                      <button
                        type="button"
                        disabled={!selectedPartners[order._id]}
                        onClick={() =>
                          dispatch(
                            assignPartner({
                              orderId: order._id,
                              partnerId: selectedPartners[order._id],
                            }),
                          )
                        }
                        className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
                      >
                        Assign
                      </button>
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}

          {activeTab === 'Coupons' && (
            <div className="mt-8 grid gap-8 lg:grid-cols-2">
              <form onSubmit={handleCouponSubmit} className="rounded-2xl bg-white p-6 shadow-sm">
                <h3 className="text-xl font-bold">Create coupon</h3>
                <div className="mt-5 grid gap-4">
                  <CouponField label="Code" name="code" value={couponForm.code} onChange={handleCouponChange} />
                  <CouponField label="Description" name="description" value={couponForm.description} onChange={handleCouponChange} required={false} />
                  <label>
                    <span className="mb-2 block text-sm font-semibold">Discount type</span>
                    <select name="discountType" value={couponForm.discountType} onChange={handleCouponChange} className="w-full rounded-lg border px-3 py-3">
                      <option value="percentage">Percentage</option>
                      <option value="fixed">Fixed amount</option>
                    </select>
                  </label>
                  <CouponField label="Discount value" name="discountValue" type="number" value={couponForm.discountValue} onChange={handleCouponChange} />
                  <CouponField label="Minimum order" name="minOrder" type="number" value={couponForm.minOrder} onChange={handleCouponChange} required={false} />
                  <CouponField label="Maximum discount" name="maxDiscount" type="number" value={couponForm.maxDiscount} onChange={handleCouponChange} required={false} />
                  <CouponField label="Usage limit" name="usageLimit" type="number" value={couponForm.usageLimit} onChange={handleCouponChange} required={false} />
                  <CouponField label="Valid from" name="validFrom" type="datetime-local" value={couponForm.validFrom} onChange={handleCouponChange} required={false} />
                  <CouponField label="Valid until" name="validUntil" type="datetime-local" value={couponForm.validUntil} onChange={handleCouponChange} />
                  <button type="submit" className="rounded-xl bg-brand-600 px-5 py-3 font-semibold text-white">
                    Create coupon
                  </button>
                </div>
              </form>

              <div className="space-y-3">
                {coupons.map((coupon) => (
                  <article key={coupon._id} className="rounded-2xl bg-white p-5 shadow-sm">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <strong>{coupon.code}</strong>
                        <p className="mt-1 text-sm text-slate-500">
                          {coupon.discountValue}{coupon.discountType === 'percentage' ? '%' : ' INR'} off
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => dispatch(removeCoupon(coupon._id))}
                        className="text-sm text-red-600"
                      >
                        Deactivate
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>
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

function AdminRow({ children }) {
  return (
    <article className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-white p-5 shadow-sm">
      {children}
    </article>
  );
}

function CouponField({
  label,
  name,
  value,
  onChange,
  type = 'text',
  required = true,
}) {
  return (
    <label>
      <span className="mb-2 block text-sm font-semibold">{label}</span>
      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        required={required}
        className="w-full rounded-lg border px-3 py-3"
      />
    </label>
  );
}

export default AdminDashboardPage;

