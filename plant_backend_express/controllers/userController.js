const User = require('../models/User');

exports.getAllUsers = async (req, res) => {
  const users = await User.find().populate('usertypeid');
  res.json(users);
};

exports.updateUser = async (req, res) => {
  const user = await User.findByIdAndUpdate(req.params.id, req.body);
  res.json(user);
};

exports.deleteUser = async (req, res) => {
  await User.findByIdAndDelete(req.params.id);
  res.json({ message: 'User deleted' });
};

exports.getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).populate('usertypeid');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};