import { useEffect } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Minus,
  Plus,
  ShoppingBag,
  Store,
  Trash2,
} from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { PageSkeleton } from '../../components/loading/Skeleton';
import {
  changeCartQuantity,
  emptyCart,
  loadCart,
  removeFromCart,
} from '../../redux/cartSlice';
import { getImageUrl } from '../../utils/imageUrl';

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
    dispatch(changeCartQuantity({ foodId: item.food, quantity: quantity - 1 }));
  }

  if (!loaded) {
    return <PageSkeleton cards={3} />;
  }

  if (!cart || cart.items.length === 0) {
    return (
      <main className="grid min-h-[80vh] place-items-center bg-slate-50 px-5 text-center dark:bg-slate-950">
        <div className="fe-card max-w-md p-10">
          <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-brand-50 text-brand-600 dark:bg-brand-950/60 dark:text-brand-400">
            <ShoppingBag size={30} />
          </div>
          <h1 className="mt-5 text-2xl font-extrabold text-slate-950 dark:text-white">
            Your cart is empty
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Looks like you haven&apos;t added any delicious food yet.
          </p>
          <Link to="/restaurants" className="fe-btn-primary mt-6">
            Explore restaurants
            <ArrowRight size={16} />
          </Link>
        </div>
      </main>
    );
  }

  const itemCount = cart.items.reduce(
    (total, item) => total + Number(item.quantity || 0),
    0,
  );

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 dark:bg-slate-950 sm:px-6 sm:py-10">
      <section className="mx-auto max-w-4xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-950 dark:text-white">
              Your cart
            </h1>
            <p className="mt-1.5 flex items-center gap-1.5 text-sm text-slate-600 dark:text-slate-400">
              <Store size={15} className="text-brand-600 dark:text-brand-400" />
              Ordering from{' '}
              <strong className="text-slate-900 dark:text-white">
                {cart.restaurant?.name || 'Restaurant'}
              </strong>{' '}
              · {itemCount} item{itemCount === 1 ? '' : 's'}
            </p>
          </div>
          {restaurantId && (
            <Link to={`/restaurants/${restaurantId}`} className="fe-btn-secondary">
              <ArrowLeft size={15} />
              Back to menu
            </Link>
          )}
        </div>

        <div className="mt-7 space-y-3.5">
          {cart.items.map((item) => (
            <article
              key={item.food}
              className="fe-card flex flex-wrap items-center justify-between gap-4 p-4 sm:p-5"
            >
              <div className="flex min-w-0 flex-1 items-center gap-4">
                {item.image ? (
                  <img
                    src={getImageUrl(item.image)}
                    alt={item.name}
                    className="h-16 w-16 shrink-0 rounded-xl bg-slate-100 object-cover dark:bg-slate-800"
                  />
                ) : (
                  <div className="grid h-16 w-16 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-950/60 dark:text-brand-400">
                    <ShoppingBag size={22} />
                  </div>
                )}
                <div className="min-w-0">
                  <h2 className="truncate text-base font-extrabold text-slate-950 dark:text-white">
                    {item.name}
                  </h2>
                  <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
                    ₹{item.price} each · Line total:{' '}
                    <strong className="text-slate-800 dark:text-slate-200">
                      ₹{Number(item.price) * Number(item.quantity)}
                    </strong>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-slate-700 dark:bg-slate-800">
                  <button
                    type="button"
                    onClick={() => handleDecreaseQuantity(item)}
                    disabled={loading}
                    aria-label={`Decrease quantity of ${item.name}`}
                    className="grid h-8 w-8 place-items-center rounded-lg bg-white text-slate-700 shadow-sm transition hover:bg-slate-100 disabled:opacity-40 dark:bg-slate-900 dark:text-slate-200"
                  >
                    <Minus size={14} />
                  </button>
                  <span className="min-w-6 text-center text-sm font-bold text-slate-900 dark:text-white">
                    {item.quantity}
                  </span>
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
                    aria-label={`Increase quantity of ${item.name}`}
                    className="grid h-8 w-8 place-items-center rounded-lg bg-brand-600 text-white shadow-sm transition hover:bg-brand-700 disabled:opacity-40"
                  >
                    <Plus size={14} />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => dispatch(removeFromCart(item.food))}
                  disabled={loading}
                  aria-label={`Remove ${item.name}`}
                  className="grid h-9 w-9 place-items-center rounded-xl text-slate-400 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-40 dark:hover:bg-red-950/40 dark:hover:text-red-400"
                >
                  <Trash2 size={17} />
                </button>
              </div>
            </article>
          ))}
        </div>

        {error && (
          <p role="alert" className="fe-alert-error mt-5">
            {error}
          </p>
        )}

        <div className="fe-card mt-7 p-6">
          <div className="flex items-center justify-between text-sm text-slate-600 dark:text-slate-400">
            <span>Items subtotal ({itemCount})</span>
            <span className="font-semibold text-slate-900 dark:text-white">
              ₹{cart.totalAmount}
            </span>
          </div>
          <div className="mt-2 flex items-center justify-between text-sm text-slate-500 dark:text-slate-400">
            <span>Delivery fee &amp; taxes (5%)</span>
            <span>Calculated at checkout</span>
          </div>
          <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4 text-xl font-extrabold text-slate-950 dark:border-slate-800 dark:text-white">
            <span>Subtotal</span>
            <span>₹{cart.totalAmount}</span>
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/checkout" className="fe-btn-primary flex-1 sm:flex-none">
              Continue to checkout
              <ArrowRight size={16} />
            </Link>
            <button
              type="button"
              onClick={() => dispatch(emptyCart())}
              disabled={loading}
              className="fe-btn-secondary hover:border-red-200 hover:bg-red-50 hover:text-red-700 dark:hover:border-red-900/60 dark:hover:bg-red-950/40 dark:hover:text-red-300"
            >
              <Trash2 size={15} />
              Clear cart
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}

export default CartPage;
