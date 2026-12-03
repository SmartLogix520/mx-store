import mongoose from 'mongoose';
const { Schema } = mongoose;
const productSchema = new Schema({
  name: { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  durations: [{ label: String, price: Number }],
  active: { type: Boolean, default: true }
}, { timestamps: true });
const orderSchema = new Schema({
  name: { type: String, required: true, trim: true },
  phone: { type: String, required: true, trim: true },
  email: String, note: String,
  productId: String, product: String, duration: String, price: Number,
  payment: String,
  status: { type: String, enum: ['new', 'paid', 'delivered', 'cancelled'], default: 'new' }
}, { timestamps: true });
export const Product = mongoose.models.Product || mongoose.model('Product', productSchema);
export const Order = mongoose.models.Order || mongoose.model('Order', orderSchema);
