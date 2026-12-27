import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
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
    if (user && !cartLoaded) {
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

    dispatch(
      changeCartQuantity({ foodId, quantity: numericQuantity - 1 }),
    );
  }

  function handleIncreaseQuantity(foodId, quantity) {
    dispatch(
      changeCartQuantity({ foodId, quantity: Number(quantity) + 1 }),
    );
  }

  function handleAddToCart(foodId) {
    if (!user) {
      navigate('/login');
      return;
    }

    dispatch(addToCart({ foodId, quantity: 1 }));
  }

  if (detailsLoading || !selectedRestaurant) {
    if (detailsError) {
      return (
        <main className="grid min-h-screen place-items-center px-5 text-center text-red-600">
          {detailsError}
        </main>
      );
    }

    return <PageSkeleton cards={2} />;
  }

  const imageUrl = getImageUrl(selectedRestaurant.image, fallbackImage);
  const cartItemCount = cart?.items.reduce(
    (count, item) => count + Number(item.quantity),
    0,
  );

  return (
    <main className="min-h-screen bg-slate-50">
      <img src={imageUrl} alt={selectedRestaurant.name} className="h-72 w-full object-cover" />
      <section className="mx-auto max-w-5xl px-5 py-10">
        <div className="rounded-2xl bg-white p-6 shadow-sm">
          <h1 className="text-3xl font-bold">{selectedRestaurant.name}</h1>
          <p className="mt-2 text-slate-600">{selectedRestaurant.description}</p>
          <div className="mt-5 flex flex-wrap gap-5 text-sm text-slate-600">
            <span>Rating: {selectedRestaurant.rating || 'New'}</span>
            <span>{selectedRestaurant.deliveryTime} min delivery</span>
            <span>₹{selectedRestaurant.priceForTwo} for two</span>
          </div>
          <p className="mt-4 text-sm text-slate-500">
            {selectedRestaurant.address?.addressLine}, {selectedRestaurant.address?.city}
          </p>
        </div>

        <div className="mt-10 flex items-center justify-between gap-4">
          <h2 className="text-2xl font-bold">Menu</h2>
          {cartItemCount > 0 && (
            <button
              type="button"
              onClick={() => navigate('/cart')}
              className="rounded-xl bg-brand-600 px-5 py-3 font-semibold text-white"
            >
              Go to cart ({cartItemCount})
            </button>
          )}
        </div>
        {menu.length === 0 && (
          <div className="mt-5 rounded-2xl border border-dashed p-10 text-center text-slate-500">
            This restaurant has no available food items yet.
          </div>
        )}
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {menu.map((food) => {
            const cartItem = cart?.items.find((item) => item.food === food._id);

            return (
              <article
                key={food._id}
                className="rounded-2xl bg-white p-5 shadow-sm"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold uppercase text-brand-600">
                      {food.category}
                    </p>
                    <h3 className="mt-1 text-lg font-bold">{food.name}</h3>
                    <p className="mt-2 text-sm text-slate-600">
                      {food.description}
                    </p>
                    <p className="mt-3 font-bold">
                      ₹{food.discountedPrice ?? food.price}
                    </p>
                  </div>
                  {food.image && (
                    <img
                      src={getImageUrl(food.image)}
                      alt={food.name}
                      className="h-24 w-24 rounded-xl object-cover"
                    />
                  )}
                </div>
                {cartItem ? (
                  <div className="mt-5 flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        handleDecreaseQuantity(
                          cartItem.food,
                          cartItem.quantity,
                        )
                      }
                      disabled={cartLoading}
                      className="h-9 w-9 rounded-lg border disabled:opacity-40"
                    >
                      -
                    </button>
                    <span className="min-w-6 text-center font-semibold">
                      {cartItem.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        handleIncreaseQuantity(
                          cartItem.food,
                          cartItem.quantity,
                        )
                      }
                      disabled={cartLoading || cartItem.quantity >= 20}
                      className="h-9 w-9 rounded-lg border disabled:opacity-40"
                    >
                      +
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleAddToCart(food._id)}
                    disabled={cartLoading}
                    className="mt-5 rounded-xl bg-brand-600 px-4 py-2 font-semibold text-white disabled:opacity-60"
                  >
                    {addingFoodId === food._id
                      ? 'Adding...'
                      : 'Add to cart'}
                  </button>
                )}
              </article>
            );
          })}
        </div>
        {cartError && (
          <p className="mt-5 rounded-xl bg-red-50 px-4 py-3 text-red-700">
            {cartError}
          </p>
        )}
      </section>
    </main>
  );
}

export default RestaurantDetailsPage;

