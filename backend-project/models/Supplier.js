const mongoose = require('mongoose');

const supplierSchema = new mongoose.Schema({
  supplierCode: { type: String, required: true, unique: true },
  supplierName: { type: String, required: true },
  telephone: { type: String, required: true },
  address: { type: String, required: true },
  email: { type: String, required: true }
}, { timestamps: true });

module.exports = mongoose.model('Supplier', supplierSchema);
