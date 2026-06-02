const mongoose = require('mongoose');

const shipmentSchema = new mongoose.Schema({
  shipmentNumber: { type: String, required: true, unique: true },
  shipmentDate: { type: Date, required: true },
  shipmentStatus: { type: String, required: true, enum: ['Pending', 'In Transit', 'Delivered', 'Cancelled'] },
  destination: { type: String, required: true },
  supplierCode: { type: String, required: true }
}, { timestamps: true });

module.exports = mongoose.model('Shipment', shipmentSchema);
