const mongoose = require('mongoose');

const userTypeSchema = new mongoose.Schema({
  usertype: { type: String, required: true },
  status: { type: String, enum: ['active', 'inactive'], default: 'active' },
});

module.exports = mongoose.model('UserType', userTypeSchema);
