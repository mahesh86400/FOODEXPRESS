import mongoose from 'mongoose';

const statusHistorySchema = new mongoose.Schema(
  {
    status: {
      type: String,
      required: true,
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false },
);

const deliverySchema = new mongoose.Schema(
  {
    order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Order',
      required: true,
      unique: true,
    },
    partner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    restaurant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Restaurant',
      required: true,
    },
    pickupAddress: {
      addressLine: {
        type: String,
        required: true,
      },
      city: {
        type: String,
        required: true,
      },
      state: {
        type: String,
        required: true,
      },
      pincode: {
        type: String,
        required: true,
      },
      location: {
        latitude: Number,
        longitude: Number,
      },
    },
    deliveryAddress: {
      label: String,
      addressLine: {
        type: String,
        required: true,
      },
      city: {
        type: String,
        required: true,
      },
      state: {
        type: String,
        required: true,
      },
      pincode: {
        type: String,
        required: true,
      },
      location: {
        latitude: Number,
        longitude: Number,
      },
    },
    status: {
      type: String,
      enum: ['assigned', 'picked_up', 'out_for_delivery', 'delivered'],
      default: 'assigned',
      index: true,
    },
    statusHistory: {
      type: [statusHistorySchema],
      default: [],
    },
    earnings: {
      type: Number,
      default: 0,
      min: 0,
    },
    pickedUpAt: Date,
    outForDeliveryAt: Date,
    deliveredAt: Date,
  },
  { timestamps: true },
);

deliverySchema.index({ partner: 1, status: 1, createdAt: -1 });

const Delivery = mongoose.model('Delivery', deliverySchema);

export default Delivery;

