import { useEffect, useState } from 'react';
import { Clock, Pencil, Trash2, Upload } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import VegBadge from '../../components/VegBadge';
import { PageSkeleton } from '../../components/loading/Skeleton';
import {
  changeAvailability,
  clearFoodError,
  loadMyFoods,
  removeFood,
  saveFood,
  uploadImage,
} from '../../redux/foodSlice';
import { getImageUrl } from '../../utils/imageUrl';
import { DEMO_FOOD_FORM } from '../../utils/demoData';

const categories = [
  'Biryani',
  'Pizza',
  'Burger',
  'Chinese',
  'South Indian',
  'North Indian',
  'Desserts',
  'Beverages',
  'Snacks',
  'Other',
];

const emptyForm = DEMO_FOOD_FORM;

function FoodDashboardPage() {
  const dispatch = useDispatch();
  const { foods, loading, loaded, error } = useSelector((state) => state.food);
  const [formData, setFormData] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [localError, setLocalError] = useState('');
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    if (!loaded) {
      dispatch(loadMyFoods());
    }
  }, [dispatch, loaded]);

  useEffect(() => {
    return () => dispatch(clearFoodError());
  }, [dispatch]);

  function handleChange(event) {
    const value =
      event.target.type === 'checkbox'
        ? event.target.checked
        : event.target.value;
    setFormData({ ...formData, [event.target.name]: value });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setLocalError('');
    setFeedback('');

    const price = Number(formData.price);
    const hasDiscount =
      formData.discountedPrice !== '' && formData.discountedPrice !== null;
    const discountedPrice = hasDiscount ? Number(formData.discountedPrice) : null;

    if (hasDiscount && discountedPrice >= price) {
      setLocalError('Discounted price must be lower than the regular price.');
      return;
    }

    const foodData = {
      name: formData.name,
      description: formData.description,
      category: formData.category,
      price,
      discountedPrice: editingId ? discountedPrice : (hasDiscount ? discountedPrice : undefined),
      preparationTime: Number(formData.preparationTime),
      ingredients: formData.ingredients
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean),
      isVeg: formData.isVeg,
      isAvailable: formData.isAvailable,
    };

    try {
      await dispatch(saveFood({ foodId: editingId, foodData })).unwrap();
      setFeedback(editingId ? 'Food item updated.' : 'Food item added to menu.');
      setEditingId(null);
      setFormData(emptyForm);
    } catch {
      // Displayed via Redux error state
    }
  }

  function handleEdit(food) {
    setLocalError('');
    setFeedback('');
    setEditingId(food._id);
    setFormData({
      name: food.name,
      description: food.description || '',
      category: food.category,
      price: String(food.price),
      discountedPrice:
        food.discountedPrice !== undefined && food.discountedPrice !== null
          ? String(food.discountedPrice)
          : '',
      preparationTime: String(food.preparationTime),
      ingredients: (food.ingredients || []).join(', '),
      isVeg: Boolean(food.isVeg),
      isAvailable: Boolean(food.isAvailable),
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleCancelEdit() {
    setEditingId(null);
    setLocalError('');
    setFormData(emptyForm);
  }

  function handleImageChange(foodId, event) {
    if (event.target.files[0]) {
      dispatch(uploadImage({ foodId, file: event.target.files[0] }));
      event.target.value = '';
    }
  }

  if (!loaded && loading) {
    return <PageSkeleton cards={3} />;
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 dark:bg-slate-950 sm:px-6 sm:py-10">
      <section className="mx-auto max-w-6xl">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-950 dark:text-white">
          Manage food menu
        </h1>
        <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
          Add dishes, upload photos, update prices, and control availability.
        </p>

        <form
          onSubmit={handleSubmit}
          className="fe-card mt-7 grid gap-4 p-6 md:grid-cols-2"
        >
          <div className="flex items-center justify-between md:col-span-2">
            <h2 className="text-lg font-extrabold text-slate-950 dark:text-white">
              {editingId ? 'Edit menu item' : 'Add new menu item'}
            </h2>
            {editingId && (
              <button
                type="button"
                onClick={handleCancelEdit}
                className="text-sm font-semibold text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white"
              >
                Cancel edit
              </button>
            )}
          </div>
          <TextField label="Food name" name="name" formData={formData} onChange={handleChange} />
          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-300">
              Category
            </span>
            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
              className="fe-input"
            >
              {categories.map((category) => (
                <option key={category}>{category}</option>
              ))}
            </select>
          </label>
          <TextField label="Regular price (₹)" name="price" type="number" min="1" formData={formData} onChange={handleChange} />
          <TextField label="Discounted price (optional)" name="discountedPrice" type="number" min="0" formData={formData} onChange={handleChange} required={false} />
          <TextField label="Preparation time (minutes)" name="preparationTime" type="number" min="5" formData={formData} onChange={handleChange} />
          <TextField label="Ingredients (comma separated)" name="ingredients" formData={formData} onChange={handleChange} required={false} />
          <label className="block md:col-span-2">
            <span className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-300">
              Description
            </span>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={3}
              className="fe-input"
            />
          </label>
          <label className="flex cursor-pointer items-center gap-3 text-sm font-medium text-slate-700 dark:text-slate-300">
            <input type="checkbox" name="isVeg" checked={formData.isVeg} onChange={handleChange} />
            Vegetarian dish
          </label>
          <label className="flex cursor-pointer items-center gap-3 text-sm font-medium text-slate-700 dark:text-slate-300">
            <input type="checkbox" name="isAvailable" checked={formData.isAvailable} onChange={handleChange} />
            Available for orders
          </label>

          {(localError || error) && (
            <div role="alert" className="fe-alert-error md:col-span-2">
              {localError || error}
            </div>
          )}
          {feedback && !error && !localError && (
            <div role="status" className="fe-alert-success md:col-span-2">
              {feedback}
            </div>
          )}

          <div className="flex gap-3 md:col-span-2">
            <button type="submit" disabled={loading} className="fe-btn-primary">
              {loading ? 'Saving...' : editingId ? 'Save changes' : 'Add food item'}
            </button>
            {editingId && (
              <button type="button" onClick={handleCancelEdit} className="fe-btn-secondary">
                Cancel
              </button>
            )}
          </div>
        </form>

        <div className="mt-9 grid gap-5 md:grid-cols-2">
          {foods.map((food) => {
            const hasDiscount =
              food.discountedPrice !== undefined &&
              food.discountedPrice !== null &&
              Number(food.discountedPrice) < Number(food.price);

            return (
              <article key={food._id} className="fe-card flex flex-col overflow-hidden">
                {food.image && (
                  <img
                    src={getImageUrl(food.image)}
                    alt={food.name}
                    loading="lazy"
                    className="h-44 w-full object-cover"
                  />
                )}
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <VegBadge isVeg={food.isVeg} />
                        <span className="text-[11px] font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">
                          {food.category}
                        </span>
                      </div>
                      <h2 className="mt-1.5 text-lg font-extrabold text-slate-950 dark:text-white">
                        {food.name}
                      </h2>
                      {food.description && (
                        <p className="mt-1 line-clamp-2 text-sm text-slate-600 dark:text-slate-400">
                          {food.description}
                        </p>
                      )}
                      <div className="mt-3 flex flex-wrap items-baseline gap-2">
                        <strong className="text-lg font-extrabold text-slate-950 dark:text-white">
                          ₹{hasDiscount ? food.discountedPrice : food.price}
                        </strong>
                        {hasDiscount && (
                          <span className="text-sm text-slate-400 line-through">
                            ₹{food.price}
                          </span>
                        )}
                        <span className="ml-1 inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                          <Clock size={12} />
                          {food.preparationTime} min
                        </span>
                      </div>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-bold ${
                        food.isAvailable
                          ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                          : 'bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                      }`}
                    >
                      {food.isAvailable ? 'Available' : 'Hidden'}
                    </span>
                  </div>

                  <div className="mt-auto flex flex-wrap gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={() => handleEdit(food)}
                      className="fe-btn-secondary !px-3 !py-1.5 !text-xs"
                    >
                      <Pencil size={13} />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        dispatch(
                          changeAvailability({
                            foodId: food._id,
                            isAvailable: !food.isAvailable,
                          }),
                        )
                      }
                      className="fe-btn-secondary !px-3 !py-1.5 !text-xs"
                    >
                      {food.isAvailable ? 'Mark unavailable' : 'Mark available'}
                    </button>
                    <label className="fe-btn-secondary cursor-pointer !px-3 !py-1.5 !text-xs">
                      <Upload size={13} />
                      Image
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={(event) => handleImageChange(food._id, event)}
                        className="hidden"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => dispatch(removeFood(food._id))}
                      className="inline-flex items-center gap-1 rounded-xl border border-rose-200 px-3 py-1.5 text-xs font-bold text-rose-600 transition hover:bg-rose-50 dark:border-rose-900/60 dark:text-rose-400 dark:hover:bg-rose-950/40"
                    >
                      <Trash2 size={13} />
                      Delete
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {foods.length === 0 && (
          <div className="fe-card mt-8 border-dashed p-10 text-center text-sm text-slate-500 dark:text-slate-400">
            No food items yet. Add your first dish using the form above.
          </div>
        )}
      </section>
    </main>
  );
}

function TextField({ label, name, type = 'text', formData, onChange, required = true, min }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-300">
        {label}
      </span>
      <input
        type={type}
        name={name}
        value={formData[name]}
        min={min}
        onChange={onChange}
        required={required}
        className="fe-input"
      />
    </label>
  );
}

export default FoodDashboardPage;
