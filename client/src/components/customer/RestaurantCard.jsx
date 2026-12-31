import { ArrowRight, Clock, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getImageUrl } from '../../utils/imageUrl';

const fallbackImage =
  'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=900&q=80';

function RestaurantCard({ restaurant }) {
  const imageUrl = getImageUrl(restaurant.image, fallbackImage);
  const cuisines = (restaurant.cuisineTypes || []).slice(0, 3);
  const isClosed = restaurant.isOpen === false;

  return (
    <article className="fe-card group flex flex-col overflow-hidden transition duration-200 hover:-translate-y-1 hover:shadow-lift">
      <Link
        to={`/restaurants/${restaurant._id}`}
        aria-label={`View ${restaurant.name} menu`}
        className="relative block aspect-[16/10] w-full overflow-hidden bg-slate-200 dark:bg-slate-800"
      >
        <img
          src={imageUrl}
          alt={restaurant.name}
          loading="lazy"
          className={`h-full w-full object-cover transition duration-300 group-hover:scale-105 ${
            isClosed ? 'grayscale' : ''
          }`}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent" />
        <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-xs font-bold text-slate-900 shadow-sm backdrop-blur-sm">
          <Clock size={12} className="text-brand-600" />
          {restaurant.deliveryTime} min
        </span>
        {isClosed && (
          <span className="absolute right-3 top-3 rounded-full bg-slate-900/85 px-2.5 py-1 text-xs font-bold text-white">
            Closed
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <h2 className="line-clamp-1 text-lg font-extrabold text-slate-950 dark:text-white">
            {restaurant.name}
          </h2>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-emerald-600 px-2 py-0.5 text-xs font-bold text-white shadow-sm">
            <Star size={11} fill="currentColor" />
            {restaurant.rating > 0 ? Number(restaurant.rating).toFixed(1) : 'New'}
          </span>
        </div>

        <p className="mt-1.5 line-clamp-1 text-sm text-slate-500 dark:text-slate-400">
          {cuisines.join(' · ') || 'Local restaurant'}
        </p>

        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3.5 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:text-slate-400">
          <span>₹{restaurant.priceForTwo} for two</span>
          <span>
            {restaurant.deliveryFee > 0
              ? `₹${restaurant.deliveryFee} delivery`
              : 'Free delivery'}
          </span>
        </div>

        <Link
          to={`/restaurants/${restaurant._id}`}
          className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-brand-700 transition group-hover:gap-2.5 dark:text-brand-400"
        >
          View menu
          <ArrowRight size={16} />
        </Link>
      </div>
    </article>
  );
}

export default RestaurantCard;
