const mongoose = require('mongoose');

const cropSchema = new mongoose.Schema({
  userid: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  cropname: String,
  totalkg: Number,
  priceperkg: Number,
  gradinglevel: String,
  description: String,
  images: [String],
});

module.exports = mongoose.model('Crop', cropSchema);
