import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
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

  function handleSubmit(event) {
    event.preventDefault();
    const foodData = {
      name: formData.name,
      description: formData.description,
      category: formData.category,
      price: Number(formData.price),
      discountedPrice: formData.discountedPrice
        ? Number(formData.discountedPrice)
        : undefined,
      preparationTime: Number(formData.preparationTime),
      ingredients: formData.ingredients
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean),
      isVeg: formData.isVeg,
      isAvailable: formData.isAvailable,
    };

    dispatch(saveFood({ foodId: editingId, foodData }));
  }

  function handleEdit(food) {
    setEditingId(food._id);
    setFormData({
      name: food.name,
      description: food.description || '',
      category: food.category,
      price: food.price,
      discountedPrice: food.discountedPrice || '',
      preparationTime: food.preparationTime,
      ingredients: (food.ingredients || []).join(', '),
      isVeg: food.isVeg,
      isAvailable: food.isAvailable,
    });
  }

  function handleCancelEdit() {
    setEditingId(null);
    setFormData(emptyForm);
  }

  function handleImageChange(foodId, event) {
    if (event.target.files[0]) {
      dispatch(uploadImage({ foodId, file: event.target.files[0] }));
    }
  }

  if (!loaded) {
    return <PageSkeleton cards={3} />;
  }

  return (
    <main className="min-h-screen bg-slate-50 px-5 py-10">
      <section className="mx-auto max-w-6xl">
        <h1 className="text-3xl font-bold">Manage food menu</h1>
        <p className="mt-2 text-slate-600">
          Add items, edit details, upload images, and control availability.
        </p>

        <form
          onSubmit={handleSubmit}
          className="mt-8 grid gap-5 rounded-2xl bg-white p-6 shadow-sm md:grid-cols-2"
        >
          <TextField label="Food name" name="name" formData={formData} onChange={handleChange} />
          <label>
            <span className="mb-2 block text-sm font-semibold">Category</span>
            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
              className="w-full rounded-xl border border-slate-300 px-4 py-3"
            >
              {categories.map((category) => (
                <option key={category}>{category}</option>
              ))}
            </select>
          </label>
          <TextField label="Regular price" name="price" type="number" formData={formData} onChange={handleChange} />
          <TextField label="Discounted price (optional)" name="discountedPrice" type="number" formData={formData} onChange={handleChange} required={false} />
          <TextField label="Preparation time (minutes)" name="preparationTime" type="number" formData={formData} onChange={handleChange} />
          <TextField label="Ingredients (comma separated)" name="ingredients" formData={formData} onChange={handleChange} required={false} />
          <label className="md:col-span-2">
            <span className="mb-2 block text-sm font-semibold">Description</span>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={3}
              className="w-full rounded-xl border border-slate-300 px-4 py-3"
            />
          </label>
          <label className="flex items-center gap-3">
            <input type="checkbox" name="isVeg" checked={formData.isVeg} onChange={handleChange} />
            Vegetarian
          </label>
          <label className="flex items-center gap-3">
            <input type="checkbox" name="isAvailable" checked={formData.isAvailable} onChange={handleChange} />
            Available for orders
          </label>
          {error && (
            <div className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 md:col-span-2">
              {error}
            </div>
          )}
          <div className="flex gap-3 md:col-span-2">
            <button
              type="submit"
              disabled={loading}
              className="rounded-xl bg-brand-600 px-5 py-3 font-semibold text-white disabled:opacity-60"
            >
              {loading ? 'Saving...' : editingId ? 'Save changes' : 'Add food'}
            </button>
            {editingId && (
              <button type="button" onClick={handleCancelEdit} className="rounded-xl border px-5 py-3">
                Cancel edit
              </button>
            )}
          </div>
        </form>

        <div className="mt-10 grid gap-5 md:grid-cols-2">
          {foods.map((food) => (
            <article key={food._id} className="rounded-2xl bg-white p-5 shadow-sm">
              {food.image && (
                <img
                  src={getImageUrl(food.image)}
                  alt={food.name}
                  className="mb-4 h-40 w-full rounded-xl object-cover"
                />
              )}
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold">{food.name}</h2>
                  <p className="text-sm text-slate-500">{food.category}</p>
                  <p className="mt-2 font-semibold">₹{food.price}</p>
                </div>
                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${food.isAvailable ? 'bg-green-100 text-green-700' : 'bg-slate-200 text-slate-600'}`}>
                  {food.isAvailable ? 'Available' : 'Unavailable'}
                </span>
              </div>
              <div className="mt-5 flex flex-wrap gap-2">
                <button type="button" onClick={() => handleEdit(food)} className="rounded-lg border px-3 py-2 text-sm">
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
                  className="rounded-lg border px-3 py-2 text-sm"
                >
                  Toggle availability
                </button>
                <label className="cursor-pointer rounded-lg border px-3 py-2 text-sm">
                  Upload image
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
                  className="rounded-lg border border-red-200 px-3 py-2 text-sm text-red-600"
                >
                  Delete
                </button>
              </div>
            </article>
          ))}
        </div>

        {foods.length === 0 && (
          <div className="mt-10 rounded-2xl border border-dashed p-10 text-center text-slate-500">
            No food items yet. Add your first item using the form above.
          </div>
        )}
      </section>
    </main>
  );
}

function TextField({ label, name, type = 'text', formData, onChange, required = true }) {
  return (
    <label>
      <span className="mb-2 block text-sm font-semibold">{label}</span>
      <input
        type={type}
        name={name}
        value={formData[name]}
        onChange={onChange}
        required={required}
        className="w-full rounded-xl border border-slate-300 px-4 py-3"
      />
    </label>
  );
}

export default FoodDashboardPage;

