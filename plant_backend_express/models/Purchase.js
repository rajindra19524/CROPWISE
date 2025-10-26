const mongoose = require('mongoose');

const purchaseSchema = new mongoose.Schema({
  userid: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  cropid: { type: mongoose.Schema.Types.ObjectId, ref: 'Crop' },
  totalprice: Number,
  totalkg: Number,
  status : String,
});

module.exports = mongoose.model('Purchase', purchaseSchema);
