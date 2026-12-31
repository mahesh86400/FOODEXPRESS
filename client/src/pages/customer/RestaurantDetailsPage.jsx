import { useEffect } from 'react';
import {
  ArrowLeft,
  Clock,
  MapPin,
  Minus,
  Plus,
  ShoppingBag,
  Star,
} from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate, useParams } from 'react-router-dom';
import PublicHeader from '../../components/PublicHeader';
import VegBadge from '../../components/VegBadge';
import { PageSkeleton } from '../../components/loading/Skeleton';
import {
  addToCart,
  changeCartQuantity,
  clearCartError,
  loadCart,
  removeFromCart,
} from '../../redux/cartSlice';
import {
  clearSelectedRestaurant,
  loadRestaurantDetails,
} from '../../redux/customerSlice';
import { getImageUrl } from '../../utils/imageUrl';

const fallbackImage =
  'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80';

function getItemFoodId(item) {
  return typeof item.food === 'object' ? item.food?._id : item.food;
}

function RestaurantDetailsPage() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const {
    selectedRestaurant,
    menu,
    detailsLoading,
    detailsError,
  } = useSelector((state) => state.customer);
  const { user } = useSelector((state) => state.auth);
  const {
    loading: cartLoading,
    error: cartError,
    addingFoodId,
    cart,
    loaded: cartLoaded,
  } = useSelector((state) => state.cart);

  useEffect(() => {
    dispatch(loadRestaurantDetails(id));
    return () => dispatch(clearSelectedRestaurant());
  }, [dispatch, id]);

  useEffect(() => {
    if (user?.role === 'customer' && !cartLoaded) {
      dispatch(loadCart());
    }
  }, [cartLoaded, dispatch, user]);

  useEffect(() => {
    return () => dispatch(clearCartError());
  }, [dispatch]);

  function handleDecreaseQuantity(foodId, quantity) {
    const numericQuantity = Number(quantity);
    if (numericQuantity <= 1) {
      dispatch(removeFromCart(foodId));
      return;
    }
    dispatch(changeCartQuantity({ foodId, quantity: numericQuantity - 1 }));
  }

  function handleIncreaseQuantity(foodId, quantity) {
    dispatch(changeCartQuantity({ foodId, quantity: Number(quantity) + 1 }));
  }

  function handleAddToCart(foodId) {
    if (!user) {
      navigate('/login');
      return;
    }
    if (user.role !== 'customer') {
      return;
    }
    dispatch(addToCart({ foodId, quantity: 1 }));
  }

  if (detailsLoading || !selectedRestaurant) {
    if (detailsError) {
      return (
        <main className="grid min-h-[75vh] place-items-center bg-slate-50 px-5 text-center dark:bg-slate-950">
          <div className="fe-card max-w-md p-8">
            <p className="fe-alert-error">{detailsError}</p>
            <Link to="/restaurants" className="fe-btn-primary mt-5">
              <ArrowLeft size={16} />
              Back to restaurants
            </Link>
          </div>
        </main>
      );
    }
    return <PageSkeleton cards={2} />;
  }

  const imageUrl = getImageUrl(selectedRestaurant.image, fallbackImage);
  const canOrder = !user || user.role === 'customer';
  const cartItemCount =
    cart?.items?.reduce((count, item) => count + Number(item.quantity), 0) || 0;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      {!user && <PublicHeader />}
      <main className="pb-24">
      <div className="relative h-64 w-full overflow-hidden bg-slate-900 sm:h-80">
        <img
          src={imageUrl}
          alt={selectedRestaurant.name}
          className="h-full w-full object-cover opacity-80"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-slate-950/20" />
        <div className="absolute left-0 right-0 top-4 mx-auto max-w-5xl px-4 sm:px-6">
          <Link
            to="/restaurants"
            className="inline-flex items-center gap-1.5 rounded-xl bg-white/90 px-3.5 py-2 text-xs font-bold text-slate-900 shadow-sm backdrop-blur-sm transition hover:bg-white"
          >
            <ArrowLeft size={14} />
            All restaurants
          </Link>
        </div>
      </div>

      <section className="mx-auto -mt-16 max-w-5xl px-4 sm:px-6">
        <div className="fe-card relative z-10 p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                {(selectedRestaurant.cuisineTypes || []).map((cuisine) => (
                  <span
                    key={cuisine}
                    className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-bold text-brand-700 dark:bg-brand-950/60 dark:text-brand-300"
                  >
                    {cuisine}
                  </span>
                ))}
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                    selectedRestaurant.isOpen !== false
                      ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                      : 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {selectedRestaurant.isOpen !== false ? 'Open now' : 'Closed'}
                </span>
              </div>
              <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-950 dark:text-white">
                {selectedRestaurant.name}
              </h1>
              {selectedRestaurant.description && (
                <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-400">
                  {selectedRestaurant.description}
                </p>
              )}
            </div>

            <div className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-white shadow-sm">
              <Star size={16} fill="currentColor" />
              <span className="text-base font-extrabold">
                {selectedRestaurant.rating > 0
                  ? Number(selectedRestaurant.rating).toFixed(1)
                  : 'New'}
              </span>
              {selectedRestaurant.reviewCount > 0 && (
                <span className="text-xs text-emerald-100">
                  ({selectedRestaurant.reviewCount})
                </span>
              )}
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 border-t border-slate-100 pt-4 text-sm font-medium text-slate-600 dark:border-slate-800 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <Clock size={15} className="text-brand-600 dark:text-brand-400" />
              {selectedRestaurant.deliveryTime} min delivery
            </span>
            <span>₹{selectedRestaurant.priceForTwo} for two</span>
            <span>
              {selectedRestaurant.deliveryFee > 0
                ? `₹${selectedRestaurant.deliveryFee} delivery fee`
                : 'Free delivery'}
            </span>
            {selectedRestaurant.address?.city && (
              <span className="inline-flex items-center gap-1.5">
                <MapPin size={15} className="text-slate-400" />
                {selectedRestaurant.address.addressLine},{' '}
                {selectedRestaurant.address.city}
              </span>
            )}
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-950 dark:text-white">
              Menu
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {menu.length} item{menu.length === 1 ? '' : 's'} available
            </p>
          </div>
          {canOrder && cartItemCount > 0 && (
            <button
              type="button"
              onClick={() => navigate('/cart')}
              className="fe-btn-primary"
            >
              <ShoppingBag size={16} />
              View cart ({cartItemCount})
            </button>
          )}
        </div>

        {cartError && (
          <p role="alert" className="fe-alert-error mt-5">
            {cartError}
          </p>
        )}

        {user && user.role !== 'customer' && (
          <p className="mt-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-800 dark:border-amber-800/60 dark:bg-amber-950/50 dark:text-amber-300">
            You are viewing this menu as a {user.role}. Sign in with a customer account to place orders.
          </p>
        )}

        {menu.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">
            This restaurant has no available food items yet.
          </div>
        ) : (
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {menu.map((food) => {
              const cartItem = cart?.items?.find(
                (item) => getItemFoodId(item) === food._id,
              );
              const hasDiscount =
                food.discountedPrice !== undefined &&
                food.discountedPrice !== null &&
                Number(food.discountedPrice) < Number(food.price);
              const finalPrice = hasDiscount ? food.discountedPrice : food.price;

              return (
                <article
                  key={food._id}
                  className="fe-card flex flex-col justify-between p-5 transition hover:shadow-lift"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        {food.isVeg !== undefined && <VegBadge isVeg={food.isVeg} />}
                        <p className="text-[11px] font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">
                          {food.category}
                        </p>
                      </div>
                      <h3 className="mt-1.5 text-lg font-extrabold text-slate-950 dark:text-white">
                        {food.name}
                      </h3>
                      {food.description && (
                        <p className="mt-1.5 line-clamp-2 text-sm text-slate-600 dark:text-slate-400">
                          {food.description}
                        </p>
                      )}
                      <div className="mt-3 flex flex-wrap items-baseline gap-2">
                        <span className="text-lg font-extrabold text-slate-950 dark:text-white">
                          ₹{finalPrice}
                        </span>
                        {hasDiscount && (
                          <span className="text-sm text-slate-400 line-through">
                            ₹{food.price}
                          </span>
                        )}
                        {food.preparationTime && (
                          <span className="ml-1 inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                            <Clock size={12} />
                            {food.preparationTime} min
                          </span>
                        )}
                      </div>
                    </div>
                    {food.image && (
                      <img
                        src={getImageUrl(food.image)}
                        alt={food.name}
                        loading="lazy"
                        className="h-24 w-24 shrink-0 rounded-xl bg-slate-100 object-cover dark:bg-slate-800"
                      />
                    )}
                  </div>

                  {canOrder && (
                    <div className="mt-4 flex justify-end border-t border-slate-100 pt-3.5 dark:border-slate-800">
                      {cartItem ? (
                        <div className="inline-flex items-center gap-2.5 rounded-xl border border-brand-200 bg-brand-50 p-1 dark:border-brand-800 dark:bg-brand-950/60">
                          <button
                            type="button"
                            onClick={() =>
                              handleDecreaseQuantity(
                                getItemFoodId(cartItem),
                                cartItem.quantity,
                              )
                            }
                            disabled={cartLoading}
                            aria-label={`Decrease quantity of ${food.name}`}
                            className="grid h-8 w-8 place-items-center rounded-lg bg-white text-brand-700 shadow-sm transition hover:bg-brand-100 disabled:opacity-40 dark:bg-slate-800 dark:text-brand-300"
                          >
                            <Minus size={15} />
                          </button>
                          <span className="min-w-6 text-center text-sm font-extrabold text-brand-800 dark:text-brand-200">
                            {cartItem.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              handleIncreaseQuantity(
                                getItemFoodId(cartItem),
                                cartItem.quantity,
                              )
                            }
                            disabled={cartLoading || cartItem.quantity >= 20}
                            aria-label={`Increase quantity of ${food.name}`}
                            className="grid h-8 w-8 place-items-center rounded-lg bg-brand-600 text-white shadow-sm transition hover:bg-brand-700 disabled:opacity-40"
                          >
                            <Plus size={15} />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleAddToCart(food._id)}
                          disabled={cartLoading || selectedRestaurant.isOpen === false}
                          className="fe-btn-primary !px-5 !py-2"
                        >
                          {addingFoodId === food._id ? 'Adding...' : 'Add to cart'}
                        </button>
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>

      {canOrder && cartItemCount > 0 && (
        <div className="fixed bottom-4 left-4 right-4 z-40 mx-auto max-w-xl sm:hidden">
          <button
            type="button"
            onClick={() => navigate('/cart')}
            className="flex w-full items-center justify-between rounded-2xl bg-brand-600 px-5 py-3.5 text-sm font-bold text-white shadow-lift"
          >
            <span>
              {cartItemCount} item{cartItemCount === 1 ? '' : 's'} in cart
            </span>
            <span className="inline-flex items-center gap-1.5">
              View cart
              <ShoppingBag size={16} />
            </span>
          </button>
        </div>
      )}
      </main>
    </div>
  );
}

export default RestaurantDetailsPage;
