const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,

  Gender: String,
  Education_Level: String,
  Years_of_Experience: Number,
  Preferred_Task: String,
  Language: String,
  Region: String,
  Physical_Fitness: String,
  Certification: String,
  Availability: String,
  Transport_Access: String,
  Digital_Literacy: String,

  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },

  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Job', jobSchema);
