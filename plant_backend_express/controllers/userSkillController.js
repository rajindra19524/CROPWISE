const UserSkill = require('../models/UserSkill');

// Create
exports.createUserSkill = async (req, res) => {
  try {
    const userSkill = new UserSkill(req.body);
    await userSkill.save();
    res.status(201).json(userSkill);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// Read all
exports.getAllUserSkills = async (req, res) => {
  const skills = await UserSkill.find().populate('userid');
  res.json(skills);
};

// Read by user id
exports.getSkillsByUser = async (req, res) => {
  const skills = await UserSkill.find({ userid: req.params.userid });
  res.json(skills);
};

// Update
exports.updateUserSkill = async (req, res) => {
  try {
    const userSkill = await UserSkill.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(userSkill);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// Delete
exports.deleteUserSkill = async (req, res) => {
  await UserSkill.findByIdAndDelete(req.params.id);
  res.json({ message: 'UserSkill deleted' });
};
