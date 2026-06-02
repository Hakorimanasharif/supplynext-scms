const express = require('express');
const Shipment = require('../models/Shipment');
const auth = require('../middleware/auth');
const router = express.Router();

router.get('/', auth, async (req, res) => {
  try {
    const shipments = await Shipment.find().sort({ createdAt: -1 });
    res.json(shipments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', auth, async (req, res) => {
  try {
    const shipment = new Shipment(req.body);
    await shipment.save();
    res.status(201).json(shipment);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.get('/reports', auth, async (req, res) => {
  try {
    const { type } = req.query;
    const now = new Date();
    let startDate;

    switch (type) {
      case 'daily':
        startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        break;
      case 'weekly':
        const dayOfWeek = now.getDay();
        startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - dayOfWeek);
        break;
      case 'monthly':
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        break;
      default:
        startDate = new Date(0);
    }

    const shipments = await Shipment.find({ shipmentDate: { $gte: startDate } }).sort({ shipmentDate: -1 });
    const suppliers = await require('../models/Supplier').find();
    const deliveries = await require('../models/Delivery').find({ deliveryDate: { $gte: startDate } });

    const totalShipments = shipments.length;
    const totalDeliveries = deliveries.length;
    const totalSuppliers = suppliers.length;

    res.json({
      type,
      period: { start: startDate, end: now },
      shipments,
      deliveries,
      totalShipments,
      totalDeliveries,
      totalSuppliers
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
