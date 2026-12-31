import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { ClipboardList, DollarSign, Menu as MenuIcon, Store } from 'lucide-react';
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
        priceForTwo: restaurant.priceForTwo || '',
        deliveryTime: restaurant.deliveryTime || '',
        deliveryFee: restaurant.deliveryFee || '',
        minimumOrder: restaurant.minimumOrder || '',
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

  function handleSubmit(event) {
    event.preventDefault();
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

    dispatch(
      saveRestaurant({
        restaurantData,
        isExisting: Boolean(restaurant),
      }),
    );
  }

  function handleImageChange(event) {
    if (event.target.files[0]) {
      dispatch(uploadImage(event.target.files[0]));
    }
  }

  if (!loaded || loading) {
    return <PageSkeleton cards={3} />;
  }

  return (
    <main className="min-h-screen bg-slate-50 px-5 py-10">
      <section className="mx-auto max-w-4xl">
        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-wider text-brand-600">
            Restaurant owner
          </p>
          <h1 className="mt-2 text-3xl font-bold">
            {restaurant ? 'Manage your restaurant' : 'Create your restaurant'}
          </h1>
          {restaurant && (
            <p className="mt-2 text-slate-600">
              Approval status: <strong>{restaurant.approvalStatus}</strong>
            </p>
          )}
          {restaurant && (
            <div className="mt-5 flex flex-wrap gap-3">
              <Link
                to="/restaurant/foods"
                className="inline-block rounded-xl bg-slate-900 px-5 py-3 font-semibold text-white"
              >
                Manage food menu
              </Link>
              <Link
                to="/restaurant/orders"
                className="inline-block rounded-xl border border-slate-300 px-5 py-3 font-semibold"
              >
                View restaurant orders
              </Link>
            </div>
          )}
        </div>

        <div className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <ActionCard
            title="New orders"
            value={restaurantOrders.filter((order) => order.status === 'placed').length}
            description="Review and accept orders from customers."
            to="/restaurant/orders"
            action="Open orders"
            icon={ClipboardList}
          />
          <ActionCard
            title="Manage menu"
            description="Add dishes and update availability."
            to="/restaurant/foods"
            action="Open menu"
            icon={MenuIcon}
          />
          <ActionCard
            title="Restaurant details"
            description="Update your profile, hours, and delivery details."
            to="#restaurant-details"
            action={restaurant ? 'Edit details' : 'Set up restaurant'}
            icon={Store}
          />
          <ActionCard
            title="Sales"
            value={`₹${orderStats.revenue || 0}`}
            description="Total from completed orders."
            to="/restaurant/orders"
            action="View sales"
            icon={DollarSign}
          />
        </div>

        {restaurant?.image && (
          <img
            src={getImageUrl(restaurant.image)}
            alt={restaurant.name}
            className="mb-6 h-52 w-full rounded-2xl object-cover"
          />
        )}

        {restaurant && (
          <label className="mb-8 block w-fit cursor-pointer rounded-xl border border-slate-300 bg-white px-5 py-3 font-semibold">
            Upload restaurant image
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleImageChange}
              className="hidden"
            />
          </label>
        )}

        <form
          id="restaurant-details"
          onSubmit={handleSubmit}
          className="grid gap-5 rounded-2xl bg-white p-6 shadow-sm md:grid-cols-2"
        >
          <TextField label="Restaurant name" name="name" formData={formData} onChange={handleChange} />
          <TextField label="Phone" name="phone" formData={formData} onChange={handleChange} />
          <TextField label="Email" name="email" type="email" formData={formData} onChange={handleChange} />
          <TextField label="Cuisine types (comma separated)" name="cuisineTypes" formData={formData} onChange={handleChange} />
          <label className="md:col-span-2">
            <span className="mb-2 block text-sm font-semibold">Description</span>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={4}
              className="w-full rounded-xl border border-slate-300 px-4 py-3"
            />
          </label>
          <TextField label="Address line" name="addressLine" formData={formData} onChange={handleChange} />
          <TextField label="City" name="city" formData={formData} onChange={handleChange} />
          <TextField label="State" name="state" formData={formData} onChange={handleChange} />
          <TextField label="Pincode" name="pincode" formData={formData} onChange={handleChange} />
          <TextField label="Price for two" name="priceForTwo" type="number" formData={formData} onChange={handleChange} />
          <TextField label="Delivery time (minutes)" name="deliveryTime" type="number" formData={formData} onChange={handleChange} />
          <TextField label="Delivery fee" name="deliveryFee" type="number" formData={formData} onChange={handleChange} />
          <TextField label="Minimum order" name="minimumOrder" type="number" formData={formData} onChange={handleChange} />
          <TextField label="Opening time" name="open" type="time" formData={formData} onChange={handleChange} />
          <TextField label="Closing time" name="close" type="time" formData={formData} onChange={handleChange} />
          <label className="flex items-center gap-3 md:col-span-2">
            <input
              type="checkbox"
              name="isOpen"
              checked={formData.isOpen}
              onChange={handleChange}
            />
            Restaurant is open
          </label>

          {error && (
            <div className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 md:col-span-2">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="rounded-xl bg-brand-600 px-5 py-3 font-semibold text-white hover:bg-brand-700 disabled:opacity-60 md:col-span-2"
          >
            {loading ? 'Saving...' : restaurant ? 'Save changes' : 'Create restaurant'}
          </button>
        </form>
      </section>
    </main>
  );
}

function ActionCard({ title, value, description, to, action, icon: Icon }) {
  return (
    <article className="flex min-h-60 flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center gap-3">
        <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-50 text-brand-700">
          <Icon size={23} />
        </span>
        <h2 className="text-lg font-bold text-slate-950">{title}</h2>
      </div>
      {value !== undefined && (
        <p className="mt-4 text-2xl font-extrabold text-slate-950">{value}</p>
      )}
      <p className="mt-3 flex-1 leading-6 text-slate-600">{description}</p>
      <Link
        to={to}
        className="mt-4 inline-flex min-h-11 items-center justify-center rounded-xl bg-brand-600 px-4 py-3 text-sm font-bold text-white hover:bg-brand-700"
      >
        {action}
      </Link>
    </article>
  );
}

function TextField({ label, name, type = 'text', formData, onChange }) {
  return (
    <label>
      <span className="mb-2 block text-sm font-semibold">{label}</span>
      <input
        type={type}
        name={name}
        value={formData[name]}
        onChange={onChange}
        required
        className="w-full rounded-xl border border-slate-300 px-4 py-3"
      />
    </label>
  );
}

export default RestaurantDashboardPage;

