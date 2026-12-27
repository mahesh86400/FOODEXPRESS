import mongoose from 'mongoose';

const foodSchema = new mongoose.Schema(
  {
    restaurant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Restaurant',
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Food name is required'],
      trim: true,
      minlength: 2,
      maxlength: 150,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: '',
    },
    category: {
      type: String,
      required: [true, 'Food category is required'],
      enum: [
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
      ],
    },
    price: {
      type: Number,
      required: [true, 'Food price is required'],
      min: 1,
    },
    discountedPrice: {
      type: Number,
      min: 0,
    },
    image: {
      type: String,
      default: '',
    },
    isVeg: {
      type: Boolean,
      default: true,
    },
    ingredients: {
      type: [String],
      default: [],
    },
    preparationTime: {
      type: Number,
      required: [true, 'Preparation time is required'],
      min: 5,
      max: 180,
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    reviewCount: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  { timestamps: true },
);

foodSchema.index({ restaurant: 1, category: 1, isAvailable: 1 });
foodSchema.index({ name: 'text', description: 'text' });

const Food = mongoose.model('Food', foodSchema);

export default Food;

