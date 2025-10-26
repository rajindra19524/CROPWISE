const Purchase = require('../models/Purchase');

// Create
exports.createPurchase = async (req, res) => {
  try {
    const purchase = new Purchase(req.body);
    await purchase.save();
    res.status(201).json(purchase);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// Read all
exports.getAllPurchases = async (req, res) => {
  const purchases = await Purchase.find().populate('userid cropid');
  res.json(purchases);
};

// Read by user id
exports.getPurchasesByUser = async (req, res) => {
  const purchases = await Purchase.find({ userid: req.params.userid }).populate('cropid');
  res.json(purchases);
};

// Read by crop id
exports.getPurchasesByCrop = async (req, res) => {
  const purchases = await Purchase.find({ cropid: req.params.cropid }).populate('userid');
  res.json(purchases);
};

// Update
exports.updatePurchase = async (req, res) => {
  try {
    const purchase = await Purchase.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(purchase);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// Delete
exports.deletePurchase = async (req, res) => {
  await Purchase.findByIdAndDelete(req.params.id);
  res.json({ message: 'Purchase deleted' });
};
