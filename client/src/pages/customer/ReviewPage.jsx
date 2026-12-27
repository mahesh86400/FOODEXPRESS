import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { PageSkeleton } from '../../components/loading/Skeleton';
import {
  clearSelectedOrder,
  loadOrderById,
} from '../../redux/orderSlice';
import { clearReview, submitReview } from '../../redux/reviewSlice';
import { DEMO_REVIEW_COMMENT } from '../../utils/demoData';

function ReviewPage() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { selectedOrder, loading: orderLoading } = useSelector(
    (state) => state.order,
  );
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

  if (orderLoading || !selectedOrder) {
    return <PageSkeleton cards={2} />;
  }

  if (selectedOrder.status !== 'delivered') {
    return (
      <main className="grid min-h-screen place-items-center bg-slate-50 px-5 text-center">
        <div>
          <h1 className="text-2xl font-bold">Review unavailable</h1>
          <p className="mt-3 text-slate-600">
            Reviews can be submitted only after delivery.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="grid min-h-screen place-items-center bg-slate-50 px-5 py-10">
      <section className="w-full max-w-xl rounded-2xl bg-white p-6 shadow-sm">
        <h1 className="text-3xl font-bold">Rate your order</h1>
        <p className="mt-2 text-slate-600">
          Share your experience with {selectedOrder.restaurant?.name}.
        </p>
        <form onSubmit={handleSubmit} className="mt-8">
          <label className="block">
            <span className="mb-3 block text-sm font-semibold">Rating</span>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setRating(value)}
                  className={`h-11 w-11 rounded-lg text-lg ${
                    rating >= value
                      ? 'bg-brand-600 text-white'
                      : 'border border-slate-300'
                  }`}
                >
                  ★
                </button>
              ))}
            </div>
          </label>
          <label className="mt-6 block">
            <span className="mb-2 block text-sm font-semibold">Comment</span>
            <textarea
              value={comment}
              onChange={(event) => setComment(event.target.value)}
              rows={5}
              maxLength={500}
              className="w-full rounded-xl border border-slate-300 px-4 py-3"
            />
          </label>
          {error && (
            <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={loading}
            className="mt-6 w-full rounded-xl bg-brand-600 px-5 py-3 font-semibold text-white disabled:opacity-60"
          >
            {loading ? 'Submitting...' : 'Submit review'}
          </button>
        </form>
      </section>
    </main>
  );
}

export default ReviewPage;

