import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema(
  {
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    restaurant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Restaurant',
      required: true,
      index: true,
    },
    order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Order',
      required: true,
    },
    rating: {
      type: Number,
      required: [true, 'Rating is required'],
      min: 1,
      max: 5,
    },
    comment: {
      type: String,
      trim: true,
      maxlength: 500,
      default: '',
    },
    images: {
      type: [String],
      default: [],
    },
  },
  { timestamps: true },
);

reviewSchema.index({ order: 1, customer: 1 }, { unique: true });
reviewSchema.index({ restaurant: 1, rating: -1, createdAt: -1 });

const Review = mongoose.model('Review', reviewSchema);

export default Review;

