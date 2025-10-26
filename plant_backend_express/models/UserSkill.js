const mongoose = require('mongoose');

const userSkillSchema = new mongoose.Schema({
  userid: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  Education_Level: String,
  Years_of_Experience: String,
  Preferred_Task: String,
  Language: String,
  Region: String,
  Physical_Fitness: String,
  Certification: String,
  Availability: String,
  Transport_Access: String,
  Digital_Literacy: String,
});

module.exports = mongoose.model('UserSkill', userSkillSchema);
