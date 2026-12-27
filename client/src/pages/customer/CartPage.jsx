import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { PageSkeleton } from '../../components/loading/Skeleton';
import {
  changeCartQuantity,
  emptyCart,
  loadCart,
  removeFromCart,
} from '../../redux/cartSlice';

function CartPage() {
  const dispatch = useDispatch();
  const { cart, loading, loaded, error } = useSelector((state) => state.cart);
  const restaurantId =
    typeof cart?.restaurant === 'object'
      ? cart.restaurant._id
      : cart?.restaurant;

  useEffect(() => {
    if (!loaded) {
      dispatch(loadCart());
    }
  }, [dispatch, loaded]);

  function handleDecreaseQuantity(item) {
    const quantity = Number(item.quantity);

    if (quantity <= 1) {
      dispatch(removeFromCart(item.food));
      return;
    }

    dispatch(
      changeCartQuantity({
        foodId: item.food,
        quantity: quantity - 1,
      }),
    );
  }

  if (!loaded) {
    return <PageSkeleton cards={3} />;
  }

  if (!cart || cart.items.length === 0) {
    return (
      <main className="grid min-h-screen place-items-center bg-slate-50 px-5 text-center">
        <div>
          <h1 className="text-3xl font-bold">Your cart is empty</h1>
          <p className="mt-3 text-slate-600">Add delicious food from a restaurant.</p>
          <Link
            to="/restaurants"
            className="mt-6 inline-block rounded-xl bg-brand-600 px-5 py-3 font-semibold text-white"
          >
            Explore restaurants
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 px-5 py-10">
      <section className="mx-auto max-w-4xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-3xl font-bold">Your cart</h1>
          {restaurantId && (
            <Link
              to={`/restaurants/${restaurantId}`}
              className="rounded-xl border border-slate-300 bg-white px-4 py-2 font-semibold"
            >
              Back to menu
            </Link>
          )}
        </div>
        <p className="mt-2 text-slate-600">
          Ordering from <strong>{cart.restaurant?.name}</strong>
        </p>

        <div className="mt-8 space-y-4">
          {cart.items.map((item) => (
            <article key={item.food} className="flex items-center justify-between gap-5 rounded-2xl bg-white p-5 shadow-sm">
              <div>
                <h2 className="font-bold">{item.name}</h2>
                <p className="mt-1 text-sm text-slate-500">₹{item.price} each</p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => handleDecreaseQuantity(item)}
                  disabled={loading}
                  className="h-9 w-9 rounded-lg border disabled:opacity-40"
                >
                  -
                </button>
                <span className="min-w-6 text-center font-semibold">{item.quantity}</span>
                <button
                  type="button"
                  onClick={() =>
                    dispatch(
                      changeCartQuantity({
                        foodId: item.food,
                        quantity: Number(item.quantity) + 1,
                      }),
                    )
                  }
                  disabled={loading || item.quantity >= 20}
                  className="h-9 w-9 rounded-lg border disabled:opacity-40"
                >
                  +
                </button>
                <button
                  type="button"
                  onClick={() => dispatch(removeFromCart(item.food))}
                  className="ml-3 text-sm text-red-600"
                >
                  Remove
                </button>
              </div>
            </article>
          ))}
        </div>

        {error && (
          <p className="mt-5 rounded-xl bg-red-50 px-4 py-3 text-red-700">{error}</p>
        )}

        <div className="mt-8 rounded-2xl bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between text-xl font-bold">
            <span>Total</span>
            <span>₹{cart.totalAmount}</span>
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/checkout"
              className="rounded-xl bg-brand-600 px-5 py-3 font-semibold text-white"
            >
              Continue to checkout
            </Link>
            <button
              type="button"
              onClick={() => dispatch(emptyCart())}
              className="rounded-xl border px-5 py-3"
            >
              Clear cart
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}

export default CartPage;

