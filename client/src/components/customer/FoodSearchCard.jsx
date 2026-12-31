import { Clock, Minus, Plus, Store } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import {
  addToCart,
  changeCartQuantity,
  removeFromCart,
} from '../../redux/cartSlice';
import { getImageUrl } from '../../utils/imageUrl';
import VegBadge from '../VegBadge';

const fallbackImage =
  'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80';

function getItemFoodId(item) {
  return typeof item.food === 'object' ? item.food?._id : item.food;
}

function FoodSearchCard({ food }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const { loading, addingFoodId, cart } = useSelector((state) => state.cart);
  const imageUrl = getImageUrl(food.image, fallbackImage);
  const cartItem = cart?.items?.find((item) => getItemFoodId(item) === food._id);
  const canOrder = !user || user.role === 'customer';
  const hasDiscount =
    food.discountedPrice !== undefined &&
    food.discountedPrice !== null &&
    Number(food.discountedPrice) < Number(food.price);
  const finalPrice = hasDiscount ? food.discountedPrice : food.price;

  function handleDecreaseQuantity() {
    const quantity = Number(cartItem.quantity);
    if (quantity <= 1) {
      dispatch(removeFromCart(getItemFoodId(cartItem)));
      return;
    }
    dispatch(
      changeCartQuantity({
        foodId: getItemFoodId(cartItem),
        quantity: quantity - 1,
      }),
    );
  }

  function handleIncreaseQuantity() {
    dispatch(
      changeCartQuantity({
        foodId: getItemFoodId(cartItem),
        quantity: Number(cartItem.quantity) + 1,
      }),
    );
  }

  function handleAddToCart() {
    if (!user) {
      navigate('/login');
      return;
    }
    if (user.role !== 'customer') {
      return;
    }
    dispatch(addToCart({ foodId: food._id, quantity: 1 }));
  }

  return (
    <article className="fe-card flex gap-4 p-4 transition hover:shadow-lift">
      <img
        src={imageUrl}
        alt={food.name}
        loading="lazy"
        className="h-28 w-28 shrink-0 rounded-xl bg-slate-100 object-cover dark:bg-slate-800"
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center gap-2">
          {food.isVeg !== undefined && <VegBadge isVeg={food.isVeg} />}
          <p className="truncate text-[11px] font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">
            {food.category}
          </p>
        </div>

        <h3 className="mt-1 truncate text-base font-extrabold text-slate-950 dark:text-white">
          {food.name}
        </h3>

        {food.restaurant?._id ? (
          <Link
            to={`/restaurants/${food.restaurant._id}`}
            className="mt-0.5 inline-flex w-fit items-center gap-1 truncate text-xs font-medium text-slate-500 hover:text-brand-700 dark:text-slate-400 dark:hover:text-brand-400"
          >
            <Store size={12} />
            <span className="truncate">{food.restaurant.name}</span>
          </Link>
        ) : (
          <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-slate-500 dark:text-slate-400">
            <Store size={12} />
            {food.restaurant?.name}
          </p>
        )}

        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-3">
          <div className="flex items-baseline gap-2">
            <strong className="text-base font-extrabold text-slate-950 dark:text-white">
              ₹{finalPrice}
            </strong>
            {hasDiscount && (
              <span className="text-xs text-slate-400 line-through">
                ₹{food.price}
              </span>
            )}
            <span className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
              <Clock size={12} />
              {food.preparationTime}m
            </span>
          </div>

          {canOrder && (
            cartItem ? (
              <div className="inline-flex items-center gap-2 rounded-xl border border-brand-200 bg-brand-50 p-1 dark:border-brand-800 dark:bg-brand-950/60">
                <button
                  type="button"
                  onClick={handleDecreaseQuantity}
                  disabled={loading}
                  aria-label={`Decrease quantity of ${food.name}`}
                  className="grid h-7 w-7 place-items-center rounded-lg bg-white text-brand-700 shadow-sm transition hover:bg-brand-100 disabled:opacity-40 dark:bg-slate-800 dark:text-brand-300"
                >
                  <Minus size={14} />
                </button>
                <span className="min-w-5 text-center text-sm font-bold text-brand-800 dark:text-brand-200">
                  {cartItem.quantity}
                </span>
                <button
                  type="button"
                  onClick={handleIncreaseQuantity}
                  disabled={loading || cartItem.quantity >= 20}
                  aria-label={`Increase quantity of ${food.name}`}
                  className="grid h-7 w-7 place-items-center rounded-lg bg-brand-600 text-white shadow-sm transition hover:bg-brand-700 disabled:opacity-40"
                >
                  <Plus size={14} />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={loading}
                className="rounded-xl bg-brand-600 px-3.5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-brand-700 disabled:opacity-60"
              >
                {addingFoodId === food._id ? 'Adding...' : 'Add'}
              </button>
            )
          )}
        </div>
      </div>
    </article>
  );
}

export default FoodSearchCard;
