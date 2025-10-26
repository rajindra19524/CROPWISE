const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  username: { type: String, unique: true, required: true },
  email:    { type: String, unique: true, required: true },
  password: String,
  usertypeid: { type: mongoose.Schema.Types.ObjectId, ref: 'UserType' },
  firstname: String,
  lastname: String,
  address: String,
  gender: String,
  age: Number,
  contactNumber: String,
  recomendedJob: String,
  status: { type: String, enum: ['active', 'inactive'], default: 'active' },
});

module.exports = mongoose.model('User', userSchema);
