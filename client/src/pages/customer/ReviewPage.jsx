import { useEffect, useState } from 'react';
import { ArrowLeft, Star } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { PageSkeleton } from '../../components/loading/Skeleton';
import {
  clearSelectedOrder,
  loadOrderById,
} from '../../redux/orderSlice';
import { clearReview, submitReview } from '../../redux/reviewSlice';
import { DEMO_REVIEW_COMMENT } from '../../utils/demoData';

const ratingLabels = ['', 'Poor', 'Fair', 'Good', 'Very good', 'Excellent!'];

function ReviewPage() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const {
    selectedOrder,
    loading: orderLoading,
    error: orderError,
  } = useSelector((state) => state.order);
  const { review, loading, error } = useSelector((state) => state.review);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState(DEMO_REVIEW_COMMENT);

  useEffect(() => {
    dispatch(loadOrderById(id));
    return () => {
      dispatch(clearSelectedOrder());
      dispatch(clearReview());
    };
  }, [dispatch, id]);

  useEffect(() => {
    if (review) {
      navigate('/orders', { replace: true });
    }
  }, [navigate, review]);

  function handleSubmit(event) {
    event.preventDefault();
    dispatch(
      submitReview({
        orderId: id,
        rating,
        comment,
      }),
    );
  }

  if (orderError && !selectedOrder) {
    return (
      <main className="grid min-h-[75vh] place-items-center bg-slate-50 px-5 text-center dark:bg-slate-950">
        <div className="fe-card max-w-md p-8">
          <p className="fe-alert-error">{orderError}</p>
          <Link to="/orders" className="fe-btn-primary mt-5">
            <ArrowLeft size={16} />
            Back to orders
          </Link>
        </div>
      </main>
    );
  }

  if (orderLoading || !selectedOrder) {
    return <PageSkeleton cards={2} />;
  }

  if (selectedOrder.status !== 'delivered') {
    return (
      <main className="grid min-h-[75vh] place-items-center bg-slate-50 px-5 text-center dark:bg-slate-950">
        <div className="fe-card max-w-md p-8">
          <h1 className="text-2xl font-extrabold text-slate-950 dark:text-white">
            Review unavailable
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Reviews can be submitted only after your order is delivered.
          </p>
          <Link to="/orders" className="fe-btn-primary mt-5">
            <ArrowLeft size={16} />
            Back to orders
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="grid min-h-[80vh] place-items-center bg-slate-50 px-4 py-10 dark:bg-slate-950">
      <section className="fe-card w-full max-w-xl p-6 sm:p-8">
        <Link
          to="/orders"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-brand-600 dark:text-slate-400 dark:hover:text-brand-400"
        >
          <ArrowLeft size={15} />
          Back to orders
        </Link>

        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-950 dark:text-white">
          Rate your order
        </h1>
        <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
          Share your experience with{' '}
          <strong className="text-slate-900 dark:text-white">
            {selectedOrder.restaurant?.name}
          </strong>
          .
        </p>

        <form onSubmit={handleSubmit} className="mt-7 space-y-6">
          <div>
            <span className="mb-3 block text-sm font-semibold text-slate-700 dark:text-slate-300">
              How was your meal?
            </span>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  type="button"
                  aria-label={`Rate ${value} out of 5 stars`}
                  aria-pressed={rating === value}
                  onClick={() => setRating(value)}
                  className={`grid h-12 w-12 place-items-center rounded-xl border transition ${
                    rating >= value
                      ? 'border-amber-400 bg-amber-50 text-amber-500 dark:border-amber-500/70 dark:bg-amber-950/40 dark:text-amber-400'
                      : 'border-slate-200 text-slate-300 hover:border-slate-300 dark:border-slate-700 dark:text-slate-600'
                  }`}
                >
                  <Star size={22} fill={rating >= value ? 'currentColor' : 'none'} />
                </button>
              ))}
              <span className="ml-2 text-sm font-bold text-brand-700 dark:text-brand-400">
                {ratingLabels[rating]}
              </span>
            </div>
          </div>

          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-300">
              Comment
            </span>
            <textarea
              value={comment}
              onChange={(event) => setComment(event.target.value)}
              rows={4}
              maxLength={500}
              placeholder="Tell others what you loved..."
              className="fe-input"
            />
            <span className="mt-1 block text-right text-xs text-slate-400">
              {comment.length}/500
            </span>
          </label>

          {error && (
            <p role="alert" className="fe-alert-error">
              {error}
            </p>
          )}

          <button type="submit" disabled={loading} className="fe-btn-primary w-full">
            {loading ? 'Submitting...' : 'Submit review'}
          </button>
        </form>
      </section>
    </main>
  );
}

export default ReviewPage;
