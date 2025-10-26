const UserType = require('../models/UserType');

// Create
exports.createUserType = async (req, res) => {
  try {
    const userType = new UserType(req.body);
    await userType.save();
    res.status(201).json(userType);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// Read all
exports.getAllUserTypes = async (req, res) => {
  const types = await UserType.find();
  res.json(types);
};

// Update
exports.updateUserType = async (req, res) => {
  try {
    const userType = await UserType.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(userType);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// Delete
exports.deleteUserType = async (req, res) => {
  await UserType.findByIdAndDelete(req.params.id);
  res.json({ message: 'UserType deleted' });
};
