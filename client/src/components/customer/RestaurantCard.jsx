import { ArrowRight, Clock, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getImageUrl } from '../../utils/imageUrl';

const fallbackImage =
  'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=900&q=80';

function RestaurantCard({ restaurant }) {
  const imageUrl = getImageUrl(restaurant.image, fallbackImage);

  return (
    <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md">
      <Link to={`/restaurants/${restaurant._id}`} aria-label={`View ${restaurant.name} menu`}>
        <img
          src={imageUrl}
          alt={restaurant.name}
          className="h-44 w-full object-cover"
        />
      </Link>
      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold">{restaurant.name}</h2>
            <p className="mt-1 text-sm text-slate-500">
              {(restaurant.cuisineTypes || []).join(', ')}
            </p>
          </div>
          <span className="flex items-center gap-1 rounded-lg bg-green-600 px-2 py-1 text-xs font-bold text-white">
            <Star size={12} fill="currentColor" />
            {restaurant.rating || 'New'}
          </span>
        </div>
        <div className="mt-4 flex items-center justify-between text-sm text-slate-600">
          <span className="flex items-center gap-1">
            <Clock size={15} />
            {restaurant.deliveryTime} min
          </span>
          <span>₹{restaurant.priceForTwo} for two</span>
        </div>
        <Link
          to={`/restaurants/${restaurant._id}`}
          className="mt-5 flex items-center gap-2 font-semibold text-brand-700"
        >
          View menu
          <ArrowRight size={17} />
        </Link>
      </div>
    </article>
  );
}

export default RestaurantCard;

