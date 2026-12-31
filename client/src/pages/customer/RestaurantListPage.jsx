import { useEffect, useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { useSearchParams } from 'react-router-dom';
import PublicHeader from '../../components/PublicHeader';
import FoodSearchCard from '../../components/customer/FoodSearchCard';
import RestaurantCard from '../../components/customer/RestaurantCard';
import { CardGridSkeleton } from '../../components/loading/Skeleton';
import {
  loadRestaurants,
  searchFoodItems,
} from '../../redux/customerSlice';
import { loadCart } from '../../redux/cartSlice';

const cuisineFilters = [
  'All',
  'Biryani',
  'Pizza',
  'Burger',
  'Chinese',
  'South Indian',
  'North Indian',
  'Desserts',
  'Beverages',
];

function RestaurantListPage() {
  const dispatch = useDispatch();
  const [searchParams, setSearchParams] = useSearchParams();
  const search = searchParams.get('search') || '';
  const cuisine = searchParams.get('cuisine') || '';
  const [searchText, setSearchText] = useState(search);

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

  // Keep input synced with URL when navigating from HomePage or back/forward
  useEffect(() => {
    setSearchText(search);
  }, [search]);

  useEffect(() => {
    dispatch(loadRestaurants({ search, cuisine }));
    if (search) {
      dispatch(searchFoodItems({ search }));
    }
  }, [dispatch, search, cuisine]);

  useEffect(() => {
    if (user?.role === 'customer' && !cartLoaded) {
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

  function handleClearFilters() {
    setSearchText('');
    setSearchParams({});
  }

  const hasActiveFilters = Boolean(search || cuisine);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      {!user && <PublicHeader />}
      <main className="px-4 py-8 sm:px-6 sm:py-10">
      <section className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">
              Explore menus
            </p>
            <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-950 dark:text-white">
              Find your next meal
            </h1>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
              Search restaurants and dishes from approved local partners.
            </p>
          </div>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleClearFilters}
              className="fe-btn-secondary !py-2"
            >
              <X size={15} />
              Clear filters
            </button>
          )}
        </div>

        <form onSubmit={handleSearch} className="mt-6 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search
              size={18}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              value={searchText}
              onChange={(event) => setSearchText(event.target.value)}
              placeholder="Search restaurants or dishes..."
              aria-label="Search restaurants or dishes"
              className="fe-input pl-11 pr-10"
            />
            {searchText && (
              <button
                type="button"
                aria-label="Clear search text"
                onClick={() => {
                  setSearchText('');
                  const nextParams = new URLSearchParams(searchParams);
                  nextParams.delete('search');
                  setSearchParams(nextParams);
                }}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              >
                <X size={16} />
              </button>
            )}
          </div>
          <button type="submit" className="fe-btn-primary px-7">
            Search
          </button>
        </form>

        <div className="mt-5 flex items-center gap-2 overflow-x-auto pb-1">
          <span className="inline-flex shrink-0 items-center gap-1.5 pr-1 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <SlidersHorizontal size={13} />
            Cuisine
          </span>
          {cuisineFilters.map((filter) => {
            const active = (cuisine || 'All') === filter;
            return (
              <button
                key={filter}
                type="button"
                aria-pressed={active}
                onClick={() => handleCuisineFilter(filter)}
                className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-semibold transition ${
                  active
                    ? 'bg-slate-900 text-white shadow-sm dark:bg-brand-600'
                    : 'border border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                {filter}
              </button>
            );
          })}
        </div>

        {search && (
          <section className="mt-10">
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="text-xl font-extrabold text-slate-950 dark:text-white">
                Dishes matching &ldquo;{search}&rdquo;
              </h2>
              {!foodSearchLoading && (
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {foodSearchResults.length} found
                </span>
              )}
            </div>
            {foodSearchLoading && <CardGridSkeleton count={2} />}
            {foodSearchError && (
              <p role="alert" className="fe-alert-error mt-4">
                {foodSearchError}
              </p>
            )}
            {!foodSearchLoading && !foodSearchError && foodSearchResults.length === 0 && (
              <p className="mt-4 rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">
                No matching dishes found for &ldquo;{search}&rdquo;.
              </p>
            )}
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              {foodSearchResults.map((food) => (
                <FoodSearchCard key={food._id} food={food} />
              ))}
            </div>
          </section>
        )}

        <section className="mt-10">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="text-xl font-extrabold text-slate-950 dark:text-white">
              {cuisine ? `${cuisine} restaurants` : 'Restaurants'}
            </h2>
            {!restaurantLoading && (
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                {restaurants.length} available
              </span>
            )}
          </div>
          {restaurantLoading && <CardGridSkeleton count={3} />}
          {restaurantError && (
            <p role="alert" className="fe-alert-error mt-4">
              {restaurantError}
            </p>
          )}
          {!restaurantLoading && !restaurantError && restaurants.length === 0 && (
            <div className="mt-5 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center dark:border-slate-700 dark:bg-slate-900">
              <p className="font-bold text-slate-800 dark:text-slate-200">
                No restaurants match your filters yet
              </p>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Try clearing the search or picking a different cuisine.
              </p>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="fe-btn-primary mt-5"
                >
                  Show all restaurants
                </button>
              )}
            </div>
          )}
          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {restaurants.map((restaurant) => (
              <RestaurantCard key={restaurant._id} restaurant={restaurant} />
            ))}
          </div>
        </section>
      </section>
      </main>
    </div>
  );
}

export default RestaurantListPage;
