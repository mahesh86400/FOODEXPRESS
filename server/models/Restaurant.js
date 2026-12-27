import mongoose from 'mongoose';

const restaurantSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    name: {
      type: String,
      required: [true, 'Restaurant name is required'],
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
    cuisineTypes: {
      type: [String],
      required: [true, 'At least one cuisine type is required'],
      validate: {
        validator(value) {
          return value.length > 0;
        },
        message: 'At least one cuisine type is required',
      },
    },
    phone: {
      type: String,
      required: [true, 'Restaurant phone is required'],
      trim: true,
      match: [/^[6-9]\d{9}$/, 'Please enter a valid 10-digit phone number'],
    },
    email: {
      type: String,
      required: [true, 'Restaurant email is required'],
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email'],
    },
    address: {
      addressLine: {
        type: String,
        required: [true, 'Address line is required'],
        trim: true,
        maxlength: 250,
      },
      city: {
        type: String,
        required: [true, 'City is required'],
        trim: true,
        maxlength: 100,
      },
      state: {
        type: String,
        required: [true, 'State is required'],
        trim: true,
        maxlength: 100,
      },
      pincode: {
        type: String,
        required: [true, 'Pincode is required'],
        trim: true,
        match: [/^\d{6}$/, 'Pincode must contain 6 digits'],
      },
      location: {
        latitude: Number,
        longitude: Number,
      },
    },
    image: {
      type: String,
      default: '',
    },
    coverImage: {
      type: String,
      default: '',
    },
    priceForTwo: {
      type: Number,
      required: [true, 'Price for two is required'],
      min: 1,
    },
    deliveryTime: {
      type: Number,
      required: [true, 'Delivery time is required'],
      min: 10,
      max: 180,
    },
    deliveryFee: {
      type: Number,
      default: 0,
      min: 0,
    },
    minimumOrder: {
      type: Number,
      default: 0,
      min: 0,
    },
    openingHours: {
      open: {
        type: String,
        default: '09:00',
        match: [/^\d{2}:\d{2}$/, 'Opening time must use HH:MM format'],
      },
      close: {
        type: String,
        default: '23:00',
        match: [/^\d{2}:\d{2}$/, 'Closing time must use HH:MM format'],
      },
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
    approvalStatus: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
    },
    approvedAt: Date,
    isOpen: {
      type: Boolean,
      default: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true },
);

restaurantSchema.index({ name: 'text', cuisineTypes: 'text' });
restaurantSchema.index({ cuisineTypes: 1 });
restaurantSchema.index({ approvalStatus: 1, isActive: 1, rating: -1 });
restaurantSchema.index({ 'address.location.latitude': 1, 'address.location.longitude': 1 });

const Restaurant = mongoose.model('Restaurant', restaurantSchema);

export default Restaurant;

