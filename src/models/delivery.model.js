import mongoose from 'mongoose';
import addressSchema from './AddressSchema.js';

const deliverySchema = new mongoose.Schema({
  trackingNumber: { type: String, unique: true, required: true },
  status: {
    type: String,
    enum: ['PENDING', 'PICKED_UP', 'IN_TRANSIT', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED', 'DELAYED'],
    default: 'PENDING'
  },
  
  // Relationships (References)
  driver: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  dispatcher: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },

  // Embedded Data (Snapshots)
  pickupAddress: addressSchema,
  dropoffAddress: addressSchema,

  packages: [{
    weight: Number,
    description: String
  }],

  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}, { timestamps: true });

const Delivery = mongoose.model('Delivery', deliverySchema);
export default Delivery;