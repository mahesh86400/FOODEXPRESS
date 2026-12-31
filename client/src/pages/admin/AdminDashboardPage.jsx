import { useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  LayoutDashboard,
  RefreshCw,
  Store,
  Tag,
  Users,
  XCircle,
} from 'lucide-react';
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
  { id: 'Overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'Users', label: 'Users', icon: Users },
  { id: 'Restaurants', label: 'Restaurants', icon: Store },
  { id: 'Orders', label: 'Orders', icon: ClipboardList },
  { id: 'Coupons', label: 'Coupons', icon: Tag },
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
  const activeTab = tabs.some((tab) => tab.id === requestedTab)
    ? requestedTab
    : 'Overview';
  const [selectedPartners, setSelectedPartners] = useState({});
  const [couponForm, setCouponForm] = useState(emptyCoupon);
  const [couponFeedback, setCouponFeedback] = useState('');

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

  async function handleCouponSubmit(event) {
    event.preventDefault();
    setCouponFeedback('');
    try {
      await dispatch(
        addCoupon({
          code: couponForm.code.trim().toUpperCase(),
          description: couponForm.description,
          discountType: couponForm.discountType,
          discountValue: Number(couponForm.discountValue),
          minOrder: Number(couponForm.minOrder || 0),
          maxDiscount: Number(couponForm.maxDiscount || 0),
          usageLimit: Number(couponForm.usageLimit || 0),
          validFrom: couponForm.validFrom || undefined,
          validUntil: couponForm.validUntil,
        }),
      ).unwrap();
      setCouponForm(emptyCoupon);
      setCouponFeedback('Coupon created successfully.');
    } catch {
      // Error displayed via Redux error state
    }
  }

  function selectTab(tab) {
    setSearchParams(tab === 'Overview' ? {} : { tab });
  }

  if (!loaded && loading) {
    return <PageSkeleton cards={4} />;
  }

  return (
    <main className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <div className="mx-auto grid max-w-7xl lg:grid-cols-[240px_1fr]">
        <aside className="border-b border-slate-200 bg-slate-900 p-4 text-white dark:border-slate-800 lg:min-h-[calc(100vh-65px)] lg:border-b-0 lg:border-r lg:p-5">
          <div className="flex items-center justify-between gap-2 lg:block">
            <h1 className="text-lg font-extrabold tracking-tight">
              Admin Console
            </h1>
            <p className="hidden text-xs text-slate-400 lg:mt-1 lg:block">
              FoodExpress Operations
            </p>
          </div>
          <nav
            aria-label="Admin sections"
            className="mt-4 flex gap-1.5 overflow-x-auto pb-1 lg:mt-7 lg:flex-col lg:gap-1"
          >
            {tabs.map(({ id, label, icon: Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  aria-current={active ? 'page' : undefined}
                  onClick={() => selectTab(id)}
                  className={`inline-flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold transition ${
                    active
                      ? 'bg-brand-600 text-white shadow-sm'
                      : 'text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Icon size={17} />
                  {label}
                </button>
              );
            })}
          </nav>
        </aside>

        <section className="p-4 sm:p-6 lg:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-2xl font-extrabold tracking-tight text-slate-950 dark:text-white sm:text-3xl">
                {activeTab}
              </h2>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Manage platform users, approvals, assignments, and promotions.
              </p>
            </div>
            <button
              type="button"
              onClick={() => dispatch(loadAdminData())}
              disabled={loading}
              className="fe-btn-secondary !py-2"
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

          {activeTab === 'Overview' && (
            <>
              <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <AdminActionCard
                  icon={Users}
                  title="Users"
                  summary={`${customers.length + restaurantOwners.length + partners.length} accounts`}
                  description="Manage customers, restaurant owners, and delivery partners."
                  onClick={() => selectTab('Users')}
                />
                <AdminActionCard
                  icon={Store}
                  title="Restaurants"
                  summary={`${restaurants.length} restaurants`}
                  description="Review profiles and approve or reject applications."
                  onClick={() => selectTab('Restaurants')}
                />
                <AdminActionCard
                  icon={ClipboardList}
                  title="Orders"
                  summary={`${orders.length} orders`}
                  description="Monitor orders and assign ready pickups to partners."
                  onClick={() => selectTab('Orders')}
                />
                <AdminActionCard
                  icon={Tag}
                  title="Coupons"
                  summary={`${coupons.filter((c) => c.isActive !== false).length} active`}
                  description="Create or deactivate customer discount coupons."
                  onClick={() => selectTab('Coupons')}
                />
              </div>

              <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                <StatCard label="Customers" value={stats.customers ?? 0} />
                <StatCard label="Restaurant accounts" value={stats.restaurants ?? 0} />
                <StatCard label="Delivery partners" value={stats.deliveryPartners ?? 0} />
                <StatCard
                  label="Pending approvals"
                  value={stats.pendingRestaurants ?? 0}
                  highlight={(stats.pendingRestaurants ?? 0) > 0}
                />
                <StatCard label="Total orders" value={stats.orders ?? 0} />
                <StatCard
                  label="Delivered revenue"
                  value={`₹${Number(stats.revenue ?? 0).toFixed(2)}`}
                />
              </div>
            </>
          )}

          {activeTab === 'Users' && (
            <div className="mt-6 space-y-8">
              {[
                { title: 'Customers', entries: customers },
                { title: 'Restaurant owners', entries: restaurantOwners },
                { title: 'Delivery partners', entries: partners },
              ].map((group) => (
                <section key={group.title}>
                  <div className="mb-3 flex items-baseline justify-between">
                    <h3 className="text-lg font-extrabold text-slate-950 dark:text-white">
                      {group.title}
                    </h3>
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      {group.entries.length} total
                    </span>
                  </div>
                  <div className="space-y-3">
                    {group.entries.map((person) => (
                      <AdminRow key={person._id}>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <strong className="font-bold text-slate-950 dark:text-white">
                              {person.name}
                            </strong>
                            <span
                              className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                                person.isActive
                                  ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                                  : 'bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300'
                              }`}
                            >
                              {person.isActive ? 'Active' : 'Inactive'}
                            </span>
                          </div>
                          <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
                            {person.email}
                            {person.phone ? ` · ${person.phone}` : ''}
                          </p>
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
                          className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                            person.isActive
                              ? 'border border-rose-200 text-rose-600 hover:bg-rose-50 dark:border-rose-900/60 dark:text-rose-400 dark:hover:bg-rose-950/40'
                              : 'bg-emerald-600 text-white hover:bg-emerald-700'
                          }`}
                        >
                          {person.isActive ? 'Deactivate' : 'Activate'}
                        </button>
                      </AdminRow>
                    ))}
                    {group.entries.length === 0 && (
                      <p className="fe-card p-5 text-sm text-slate-500 dark:text-slate-400">
                        No {group.title.toLowerCase()} yet.
                      </p>
                    )}
                  </div>
                </section>
              ))}
            </div>
          )}

          {activeTab === 'Restaurants' && (
            <div className="mt-6 space-y-3">
              {restaurants.map((restaurant) => (
                <AdminRow key={restaurant._id}>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <strong className="font-bold text-slate-950 dark:text-white">
                        {restaurant.name}
                      </strong>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold capitalize ${
                          restaurant.approvalStatus === 'approved'
                            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                            : restaurant.approvalStatus === 'rejected'
                              ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300'
                              : 'bg-amber-50 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300'
                        }`}
                      >
                        {restaurant.approvalStatus}
                      </span>
                    </div>
                    <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
                      Owner: {restaurant.owner?.email || 'N/A'}
                      {restaurant.address?.city ? ` · ${restaurant.address.city}` : ''}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    {restaurant.approvalStatus !== 'approved' && (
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
                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-emerald-700"
                      >
                        <CheckCircle2 size={14} />
                        Approve
                      </button>
                    )}
                    {restaurant.approvalStatus !== 'rejected' && (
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
                        className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 px-3.5 py-2 text-xs font-bold text-rose-600 transition hover:bg-rose-50 dark:border-rose-900/60 dark:text-rose-400 dark:hover:bg-rose-950/40"
                      >
                        <XCircle size={14} />
                        Reject
                      </button>
                    )}
                  </div>
                </AdminRow>
              ))}
              {restaurants.length === 0 && (
                <p className="fe-card p-8 text-center text-sm text-slate-500 dark:text-slate-400">
                  No restaurants registered yet.
                </p>
              )}
            </div>
          )}

          {activeTab === 'Orders' && (
            <div className="mt-6 space-y-4">
              {orders.map((order) => {
                const isPaymentReady =
                  order.payment?.method === 'cod' ||
                  order.payment?.status === 'paid';
                return (
                  <article key={order._id} className="fe-card p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="font-mono text-xs font-bold text-slate-500 dark:text-slate-400">
                          #{order._id.slice(-8).toUpperCase()}
                        </p>
                        <h3 className="mt-1 text-base font-extrabold text-slate-950 dark:text-white">
                          {order.restaurant?.name || 'Restaurant'}
                        </h3>
                        <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
                          Customer: {order.customer?.name || 'Unknown'} · Payment:{' '}
                          <span className="uppercase">{order.payment?.method?.replaceAll('_', ' ')}</span>{' '}
                          ({order.payment?.status})
                        </p>
                        {order.deliveryPartner?.name && (
                          <p className="mt-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                            Assigned to: {order.deliveryPartner.name}
                          </p>
                        )}
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        <OrderStatusBadge status={order.status} />
                        <strong className="text-lg font-extrabold text-slate-950 dark:text-white">
                          ₹{Number(order.totals?.total || 0).toFixed(2)}
                        </strong>
                      </div>
                    </div>

                    {order.status === 'ready_for_pickup' && (
                      <div className="mt-4 border-t border-slate-100 pt-4 dark:border-slate-800">
                        {isPaymentReady ? (
                          <div className="flex flex-wrap gap-3">
                            <select
                              value={selectedPartners[order._id] || ''}
                              onChange={(event) =>
                                setSelectedPartners({
                                  ...selectedPartners,
                                  [order._id]: event.target.value,
                                })
                              }
                              className="fe-input w-auto min-w-[220px] !py-2"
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
                              className="fe-btn-primary !px-5 !py-2"
                            >
                              Assign partner
                            </button>
                          </div>
                        ) : (
                          <p className="text-xs font-semibold text-amber-700 dark:text-amber-400">
                            Online payment is pending — delivery assignment unlocks once paid.
                          </p>
                        )}
                      </div>
                    )}
                  </article>
                );
              })}
              {orders.length === 0 && (
                <p className="fe-card p-8 text-center text-sm text-slate-500 dark:text-slate-400">
                  No orders yet.
                </p>
              )}
            </div>
          )}

          {activeTab === 'Coupons' && (
            <div className="mt-6 grid gap-6 lg:grid-cols-2">
              <form onSubmit={handleCouponSubmit} className="fe-card p-6">
                <h3 className="text-lg font-extrabold text-slate-950 dark:text-white">
                  Create coupon
                </h3>
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <CouponField label="Code" name="code" value={couponForm.code} onChange={handleCouponChange} />
                  </div>
                  <div className="sm:col-span-2">
                    <CouponField label="Description" name="description" value={couponForm.description} onChange={handleCouponChange} required={false} />
                  </div>
                  <label className="block">
                    <span className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-300">
                      Discount type
                    </span>
                    <select
                      name="discountType"
                      value={couponForm.discountType}
                      onChange={handleCouponChange}
                      className="fe-input"
                    >
                      <option value="percentage">Percentage (%)</option>
                      <option value="fixed">Fixed amount (₹)</option>
                    </select>
                  </label>
                  <CouponField label="Discount value" name="discountValue" type="number" min="1" value={couponForm.discountValue} onChange={handleCouponChange} />
                  <CouponField label="Minimum order" name="minOrder" type="number" min="0" value={couponForm.minOrder} onChange={handleCouponChange} required={false} />
                  <CouponField label="Maximum discount" name="maxDiscount" type="number" min="0" value={couponForm.maxDiscount} onChange={handleCouponChange} required={false} />
                  <div className="sm:col-span-2">
                    <CouponField label="Usage limit" name="usageLimit" type="number" min="0" value={couponForm.usageLimit} onChange={handleCouponChange} required={false} />
                  </div>
                  <CouponField label="Valid from" name="validFrom" type="datetime-local" value={couponForm.validFrom} onChange={handleCouponChange} required={false} />
                  <CouponField label="Valid until" name="validUntil" type="datetime-local" value={couponForm.validUntil} onChange={handleCouponChange} />
                  {couponFeedback && !error && (
                    <p role="status" className="fe-alert-success sm:col-span-2">
                      {couponFeedback}
                    </p>
                  )}
                  <button type="submit" className="fe-btn-primary sm:col-span-2">
                    Create coupon
                  </button>
                </div>
              </form>

              <div className="space-y-3">
                {coupons.map((coupon) => {
                  const isActive = coupon.isActive !== false;
                  return (
                    <article key={coupon._id} className="fe-card p-5">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <strong className="font-mono text-base font-extrabold text-slate-950 dark:text-white">
                              {coupon.code}
                            </strong>
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                                isActive
                                  ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                                  : 'bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                              }`}
                            >
                              {isActive ? 'Active' : 'Inactive'}
                            </span>
                          </div>
                          <p className="mt-1 text-sm font-semibold text-brand-700 dark:text-brand-400">
                            {coupon.discountValue}
                            {coupon.discountType === 'percentage' ? '%' : ' ₹'} off
                            {coupon.minOrder > 0 ? ` · Min ₹${coupon.minOrder}` : ''}
                          </p>
                          {coupon.description && (
                            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                              {coupon.description}
                            </p>
                          )}
                        </div>
                        {isActive && (
                          <button
                            type="button"
                            onClick={() => dispatch(removeCoupon(coupon._id))}
                            className="rounded-xl border border-rose-200 px-3 py-1.5 text-xs font-bold text-rose-600 transition hover:bg-rose-50 dark:border-rose-900/60 dark:text-rose-400 dark:hover:bg-rose-950/40"
                          >
                            Deactivate
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
                {coupons.length === 0 && (
                  <p className="fe-card p-8 text-center text-sm text-slate-500 dark:text-slate-400">
                    No coupons created yet.
                  </p>
                )}
              </div>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

function AdminActionCard({ icon: Icon, title, summary, description, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="fe-card group flex flex-col p-5 text-left transition hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-lift dark:hover:border-brand-700"
    >
      <div className="flex w-full items-center justify-between">
        <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-950/60 dark:text-brand-400">
          <Icon size={20} />
        </span>
        <ArrowRight
          size={16}
          className="text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-brand-600 dark:group-hover:text-brand-400"
        />
      </div>
      <h3 className="mt-4 text-base font-extrabold text-slate-950 dark:text-white">
        {title}
      </h3>
      <p className="mt-0.5 text-xs font-bold text-brand-700 dark:text-brand-400">
        {summary}
      </p>
      <p className="mt-2 text-xs leading-5 text-slate-600 dark:text-slate-400">
        {description}
      </p>
    </button>
  );
}

function StatCard({ label, value, highlight = false }) {
  return (
    <article
      className={`fe-card p-5 ${
        highlight ? 'ring-1 ring-amber-400 dark:ring-amber-600' : ''
      }`}
    >
      <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
        {label}
      </p>
      <p className="mt-2 text-2xl font-extrabold text-slate-950 dark:text-white">
        {value}
      </p>
    </article>
  );
}

function AdminRow({ children }) {
  return (
    <article className="fe-card flex flex-wrap items-center justify-between gap-4 p-4 sm:p-5">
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
  min,
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-300">
        {label}
      </span>
      <input
        type={type}
        name={name}
        value={value}
        min={min}
        onChange={onChange}
        required={required}
        className="fe-input"
      />
    </label>
  );
}

export default AdminDashboardPage;
