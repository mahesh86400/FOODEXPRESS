import { useEffect, useState } from 'react';
import {
  ClipboardList,
  DollarSign,
  Menu as MenuIcon,
  Store,
  Upload,
} from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { PageSkeleton } from '../../components/loading/Skeleton';
import {
  clearRestaurantError,
  loadMyRestaurant,
  saveRestaurant,
  uploadImage,
} from '../../redux/restaurantSlice';
import { loadRestaurantOrders } from '../../redux/restaurantOrderSlice';
import { getImageUrl } from '../../utils/imageUrl';
import { DEMO_RESTAURANT_FORM } from '../../utils/demoData';

const emptyForm = DEMO_RESTAURANT_FORM;

function RestaurantDashboardPage() {
  const dispatch = useDispatch();
  const { restaurant, loading, loaded, error } = useSelector(
    (state) => state.restaurant,
  );
  const {
    orders: restaurantOrders,
    stats: orderStats,
    loaded: ordersLoaded,
  } = useSelector((state) => state.restaurantOrder);
  const [formData, setFormData] = useState(emptyForm);
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    if (!loaded) {
      dispatch(loadMyRestaurant());
    }
  }, [dispatch, loaded]);

  useEffect(() => {
    if (restaurant && !ordersLoaded) {
      dispatch(loadRestaurantOrders());
    }
  }, [dispatch, ordersLoaded, restaurant]);

  useEffect(() => {
    if (restaurant) {
      setFormData({
        name: restaurant.name || '',
        description: restaurant.description || '',
        cuisineTypes: (restaurant.cuisineTypes || []).join(', '),
        phone: restaurant.phone || '',
        email: restaurant.email || '',
        addressLine: restaurant.address?.addressLine || '',
        city: restaurant.address?.city || '',
        state: restaurant.address?.state || '',
        pincode: restaurant.address?.pincode || '',
        priceForTwo: restaurant.priceForTwo ?? '',
        deliveryTime: restaurant.deliveryTime ?? '',
        deliveryFee: restaurant.deliveryFee ?? '',
        minimumOrder: restaurant.minimumOrder ?? '',
        open: restaurant.openingHours?.open || '09:00',
        close: restaurant.openingHours?.close || '23:00',
        isOpen: restaurant.isOpen !== false,
      });
    }
  }, [restaurant]);

  useEffect(() => {
    return () => dispatch(clearRestaurantError());
  }, [dispatch]);

  function handleChange(event) {
    const value =
      event.target.type === 'checkbox'
        ? event.target.checked
        : event.target.value;
    setFormData({ ...formData, [event.target.name]: value });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFeedback('');
    const restaurantData = {
      name: formData.name,
      description: formData.description,
      cuisineTypes: formData.cuisineTypes
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean),
      phone: formData.phone,
      email: formData.email,
      address: {
        addressLine: formData.addressLine,
        city: formData.city,
        state: formData.state,
        pincode: formData.pincode,
      },
      priceForTwo: Number(formData.priceForTwo),
      deliveryTime: Number(formData.deliveryTime),
      deliveryFee: Number(formData.deliveryFee),
      minimumOrder: Number(formData.minimumOrder),
      openingHours: {
        open: formData.open,
        close: formData.close,
      },
      isOpen: formData.isOpen,
    };

    try {
      await dispatch(
        saveRestaurant({
          restaurantData,
          isExisting: Boolean(restaurant),
        }),
      ).unwrap();
      setFeedback(
        restaurant
          ? 'Restaurant details saved.'
          : 'Restaurant profile created! Waiting for admin approval.',
      );
    } catch {
      // Displayed via Redux error state
    }
  }

  async function handleImageChange(event) {
    if (event.target.files[0]) {
      setFeedback('');
      try {
        await dispatch(uploadImage(event.target.files[0])).unwrap();
        setFeedback('Restaurant cover image updated.');
      } catch {
        // Displayed via Redux error state
      }
      event.target.value = '';
    }
  }

  if (!loaded) {
    return <PageSkeleton cards={3} />;
  }

  const approvalBadgeColor =
    restaurant?.approvalStatus === 'approved'
      ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
      : restaurant?.approvalStatus === 'rejected'
        ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300'
        : 'bg-amber-50 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300';

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 dark:bg-slate-950 sm:px-6 sm:py-10">
      <section className="mx-auto max-w-5xl">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">
              Restaurant owner
            </p>
            <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-950 dark:text-white">
              {restaurant ? restaurant.name : 'Create your restaurant'}
            </h1>
            {restaurant && (
              <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                <span>Approval:</span>
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold capitalize ${approvalBadgeColor}`}>
                  {restaurant.approvalStatus}
                </span>
              </div>
            )}
          </div>
          {restaurant && (
            <div className="flex flex-wrap gap-2.5">
              <Link to="/restaurant/foods" className="fe-btn-primary">
                <MenuIcon size={16} />
                Manage menu
              </Link>
              <Link to="/restaurant/orders" className="fe-btn-secondary">
                <ClipboardList size={16} />
                View orders
              </Link>
            </div>
          )}
        </div>

        <div className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <ActionCard
            title="New orders"
            value={restaurantOrders.filter((order) => order.status === 'placed').length}
            description="Review and accept incoming customer orders."
            to="/restaurant/orders"
            action="Open orders"
            icon={ClipboardList}
          />
          <ActionCard
            title="Manage menu"
            description="Add dishes, pricing, photos, and availability."
            to="/restaurant/foods"
            action="Open menu"
            icon={MenuIcon}
          />
          <ActionCard
            title="Profile"
            description="Update hours, address, fees, and open status."
            to="#restaurant-details"
            action={restaurant ? 'Edit details' : 'Set up now'}
            icon={Store}
          />
          <ActionCard
            title="Sales"
            value={`₹${Number(orderStats.revenue || 0).toFixed(2)}`}
            description="Revenue from delivered orders."
            to="/restaurant/orders"
            action="View sales"
            icon={DollarSign}
          />
        </div>

        {restaurant && (
          <div className="fe-card mt-7 overflow-hidden">
            {restaurant.image && (
              <img
                src={getImageUrl(restaurant.image)}
                alt={restaurant.name}
                className="h-56 w-full object-cover"
              />
            )}
            <div className="flex flex-wrap items-center justify-between gap-4 p-5">
              <div>
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                  Cover image
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  JPG, PNG, or WebP — shown on restaurant listings and your menu header.
                </p>
              </div>
              <label className="fe-btn-secondary cursor-pointer !py-2">
                <Upload size={15} />
                {loading ? 'Uploading...' : restaurant.image ? 'Replace image' : 'Upload image'}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleImageChange}
                  disabled={loading}
                  className="hidden"
                />
              </label>
            </div>
          </div>
        )}

        <form
          id="restaurant-details"
          onSubmit={handleSubmit}
          className="fe-card mt-7 grid scroll-mt-24 gap-5 p-6 md:grid-cols-2"
        >
          <div className="md:col-span-2">
            <h2 className="text-lg font-extrabold text-slate-950 dark:text-white">
              {restaurant ? 'Restaurant details' : 'Restaurant setup'}
            </h2>
          </div>
          <TextField label="Restaurant name" name="name" formData={formData} onChange={handleChange} />
          <TextField label="Phone" name="phone" formData={formData} onChange={handleChange} />
          <TextField label="Email" name="email" type="email" formData={formData} onChange={handleChange} />
          <TextField label="Cuisine types (comma separated)" name="cuisineTypes" formData={formData} onChange={handleChange} />
          <label className="block md:col-span-2">
            <span className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-300">
              Description
            </span>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={3}
              className="fe-input"
            />
          </label>
          <TextField label="Address line" name="addressLine" formData={formData} onChange={handleChange} />
          <TextField label="City" name="city" formData={formData} onChange={handleChange} />
          <TextField label="State" name="state" formData={formData} onChange={handleChange} />
          <TextField label="Pincode" name="pincode" formData={formData} onChange={handleChange} />
          <TextField label="Price for two (₹)" name="priceForTwo" type="number" formData={formData} onChange={handleChange} />
          <TextField label="Delivery time (minutes)" name="deliveryTime" type="number" formData={formData} onChange={handleChange} />
          <TextField label="Delivery fee (₹)" name="deliveryFee" type="number" formData={formData} onChange={handleChange} />
          <TextField label="Minimum order (₹)" name="minimumOrder" type="number" formData={formData} onChange={handleChange} />
          <TextField label="Opening time" name="open" type="time" formData={formData} onChange={handleChange} />
          <TextField label="Closing time" name="close" type="time" formData={formData} onChange={handleChange} />
          <label className="flex cursor-pointer items-center gap-3 text-sm font-semibold text-slate-700 dark:text-slate-300 md:col-span-2">
            <input
              type="checkbox"
              name="isOpen"
              checked={formData.isOpen}
              onChange={handleChange}
            />
            Restaurant is currently open for orders
          </label>

          {error && (
            <div role="alert" className="fe-alert-error md:col-span-2">
              {error}
            </div>
          )}
          {feedback && !error && (
            <div role="status" className="fe-alert-success md:col-span-2">
              {feedback}
            </div>
          )}

          <button type="submit" disabled={loading} className="fe-btn-primary md:col-span-2">
            {loading ? 'Saving...' : restaurant ? 'Save changes' : 'Create restaurant'}
          </button>
        </form>
      </section>
    </main>
  );
}

function ActionCard({ title, value, description, to, action, icon: Icon }) {
  const isAnchor = to.startsWith('#');
  return (
    <article className="fe-card flex flex-col p-5">
      <div className="flex items-center gap-3">
        <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-950/60 dark:text-brand-400">
          <Icon size={20} />
        </span>
        <h2 className="text-base font-extrabold text-slate-950 dark:text-white">
          {title}
        </h2>
      </div>
      {value !== undefined && (
        <p className="mt-3 text-2xl font-extrabold text-slate-950 dark:text-white">
          {value}
        </p>
      )}
      <p className="mt-2 flex-1 text-xs leading-5 text-slate-600 dark:text-slate-400">
        {description}
      </p>
      {isAnchor ? (
        <a href={to} className="fe-btn-primary mt-4 !py-2 !text-xs">
          {action}
        </a>
      ) : (
        <Link to={to} className="fe-btn-primary mt-4 !py-2 !text-xs">
          {action}
        </Link>
      )}
    </article>
  );
}

function TextField({ label, name, type = 'text', formData, onChange }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-300">
        {label}
      </span>
      <input
        type={type}
        name={name}
        value={formData[name]}
        onChange={onChange}
        required
        className="fe-input"
      />
    </label>
  );
}

export default RestaurantDashboardPage;
