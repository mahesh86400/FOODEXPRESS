import { Clock, Utensils } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  addToCart,
  changeCartQuantity,
  removeFromCart,
} from '../../redux/cartSlice';
import { getImageUrl } from '../../utils/imageUrl';

const fallbackImage =
  'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80';

function FoodSearchCard({ food }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const { loading, addingFoodId, cart } = useSelector((state) => state.cart);
  const imageUrl = getImageUrl(food.image, fallbackImage);
  const cartItem = cart?.items.find((item) => item.food === food._id);

  function handleDecreaseQuantity() {
    const quantity = Number(cartItem.quantity);

    if (quantity <= 1) {
      dispatch(removeFromCart(cartItem.food));
      return;
    }

    dispatch(
      changeCartQuantity({
        foodId: cartItem.food,
        quantity: quantity - 1,
      }),
    );
  }

  function handleIncreaseQuantity() {
    dispatch(
      changeCartQuantity({
        foodId: cartItem.food,
        quantity: Number(cartItem.quantity) + 1,
      }),
    );
  }

  function handleAddToCart() {
    if (!user) {
      navigate('/login');
      return;
    }

    dispatch(addToCart({ foodId: food._id, quantity: 1 }));
  }

  return (
    <article className="flex gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <img
        src={imageUrl}
        alt={food.name}
        className="h-24 w-24 rounded-xl object-cover"
      />
      <div>
        <p className="text-xs font-semibold uppercase text-brand-600">{food.category}</p>
        <h3 className="mt-1 font-bold">{food.name}</h3>
        <p className="mt-1 flex items-center gap-1 text-sm text-slate-500">
          <Utensils size={14} />
          {food.restaurant?.name}
        </p>
        <p className="mt-2 flex items-center justify-between gap-4 text-sm">
          <strong>₹{food.discountedPrice ?? food.price}</strong>
          <span className="flex items-center gap-1 text-slate-500">
            <Clock size={14} />
            {food.preparationTime} min
          </span>
        </p>
        {cartItem ? (
          <div className="mt-4 flex items-center gap-3">
            <button
              type="button"
              onClick={handleDecreaseQuantity}
              disabled={loading}
              className="h-9 w-9 rounded-lg border disabled:opacity-40"
            >
              -
            </button>
            <span className="min-w-6 text-center font-semibold">
              {cartItem.quantity}
            </span>
            <button
              type="button"
              onClick={handleIncreaseQuantity}
              disabled={loading || cartItem.quantity >= 20}
              className="h-9 w-9 rounded-lg border disabled:opacity-40"
            >
              +
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={handleAddToCart}
            disabled={loading}
            className="mt-4 rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
          >
            {addingFoodId === food._id ? 'Adding...' : 'Add to cart'}
          </button>
        )}
      </div>
    </article>
  );
}

export default FoodSearchCard;

