const mongoose = require('mongoose');

const deliverySchema = new mongoose.Schema({
  deliveryCode: { type: String, required: true, unique: true },
  deliveryDate: { type: Date, required: true },
  quantityDelivered: { type: Number, required: true },
  deliveryStatus: { type: String, required: true, enum: ['Pending', 'Completed', 'Failed', 'Partial'] },
  shipmentNumber: { type: String, required: true }
}, { timestamps: true });

module.exports = mongoose.model('Delivery', deliverySchema);
