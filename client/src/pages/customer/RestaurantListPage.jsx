import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useSearchParams } from 'react-router-dom';
import FoodSearchCard from '../../components/customer/FoodSearchCard';
import RestaurantCard from '../../components/customer/RestaurantCard';
import { CardGridSkeleton } from '../../components/loading/Skeleton';
import {
  loadRestaurants,
  searchFoodItems,
} from '../../redux/customerSlice';
import { loadCart } from '../../redux/cartSlice';
import { DEMO_SEARCH_TEXT } from '../../utils/demoData';

const cuisineFilters = [
  'All',
  'Biryani',
  'Pizza',
  'Burger',
  'Chinese',
  'South Indian',
  'North Indian',
];

function RestaurantListPage() {
  const dispatch = useDispatch();
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchText, setSearchText] = useState(
    searchParams.get('search') || DEMO_SEARCH_TEXT,
  );
  const {
    restaurants,
    restaurantLoading,
    restaurantError,
    foodSearchResults,
    foodSearchLoading,
    foodSearchError,
  } = useSelector((state) => state.customer);
  const { user } = useSelector((state) => state.auth);
  const { loaded: cartLoaded } = useSelector((state) => state.cart);
  const search = searchParams.get('search') || '';
  const cuisine = searchParams.get('cuisine') || '';

  useEffect(() => {
    dispatch(loadRestaurants({ search, cuisine }));
    if (search) {
      dispatch(searchFoodItems({ search }));
    }
  }, [dispatch, search, cuisine]);

  useEffect(() => {
    if (user && !cartLoaded) {
      dispatch(loadCart());
    }
  }, [cartLoaded, dispatch, user]);

  function handleSearch(event) {
    event.preventDefault();
    const nextParams = new URLSearchParams(searchParams);

    if (searchText.trim()) {
      nextParams.set('search', searchText.trim());
    } else {
      nextParams.delete('search');
    }

    setSearchParams(nextParams);
  }

  function handleCuisineFilter(value) {
    const nextParams = new URLSearchParams(searchParams);

    if (value === 'All') {
      nextParams.delete('cuisine');
    } else {
      nextParams.set('cuisine', value);
    }

    setSearchParams(nextParams);
  }

  return (
    <main className="min-h-screen bg-slate-50 px-5 py-10">
      <section className="mx-auto max-w-6xl">
        <h1 className="text-3xl font-bold">Find your next meal</h1>
        <p className="mt-2 text-slate-600">
          Search restaurants and dishes from approved local partners.
        </p>

        <form onSubmit={handleSearch} className="mt-8 flex flex-col gap-3 sm:flex-row">
          <input
            value={searchText}
            onChange={(event) => setSearchText(event.target.value)}
            placeholder="Search restaurants or food..."
            className="flex-1 rounded-xl border border-slate-300 bg-white px-5 py-3"
          />
          <button
            type="submit"
            className="rounded-xl bg-brand-600 px-6 py-3 font-semibold text-white"
          >
            Search
          </button>
        </form>

        <div className="mt-5 flex flex-wrap gap-2">
          {cuisineFilters.map((filter) => (
            <button
              key={filter}
              type="button"
              onClick={() => handleCuisineFilter(filter)}
              className={`rounded-full px-4 py-2 text-sm font-semibold ${
                (cuisine || 'All') === filter
                  ? 'bg-slate-900 text-white'
                  : 'border border-slate-300 bg-white'
              }`}
            >
              {filter}
            </button>
          ))}
        </div>

        {search && (
          <section className="mt-10">
            <h2 className="text-2xl font-bold">Food search results</h2>
            {foodSearchLoading && <CardGridSkeleton count={2} />}
            {foodSearchError && <p className="mt-4 text-red-600">{foodSearchError}</p>}
            {!foodSearchLoading && foodSearchResults.length === 0 && (
              <p className="mt-4 text-slate-500">No matching food found.</p>
            )}
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              {foodSearchResults.map((food) => (
                <FoodSearchCard key={food._id} food={food} />
              ))}
            </div>
          </section>
        )}

        <section className="mt-10">
          <h2 className="text-2xl font-bold">Restaurants</h2>
          {restaurantLoading && <CardGridSkeleton count={3} />}
          {restaurantError && <p className="mt-4 text-red-600">{restaurantError}</p>}
          {!restaurantLoading && restaurants.length === 0 && (
            <div className="mt-5 rounded-2xl border border-dashed p-10 text-center text-slate-500">
              No restaurants match your filters yet.
            </div>
          )}
          <div className="mt-5 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {restaurants.map((restaurant) => (
              <RestaurantCard key={restaurant._id} restaurant={restaurant} />
            ))}
          </div>
        </section>
      </section>
    </main>
  );
}

export default RestaurantListPage;

