const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const UserType = require('../models/UserType');

exports.register = async (req, res) => {
  try {
    const {
      username,
      email,
      password,
      usertypeid,
      firstname,
      lastname,
      address,
      gender,
      age,
      contactNumber,
      recomendedJob,
      status
    } = req.body;

    if (await User.findOne({ email })) {
      return res.status(400).json({ message: 'Email already exists' });
    }
    if (await User.findOne({ username })) {
      return res.status(400).json({ message: 'Username already exists' });
    }

    let assignedUserTypeId = usertypeid;
    if (!usertypeid) {
      const defaultUserType = await UserType.findOne({ usertype: "User", status: "active" });
      if (!defaultUserType) {
        return res.status(400).json({ message: "Default user type not found" });
      }
      assignedUserTypeId = defaultUserType._id;
    }

    const hashed = await bcrypt.hash(password, 10);

    const user = new User({
      username,
      email,
      password: hashed,
      usertypeid: assignedUserTypeId,
      firstname,
      lastname,
      address,
      gender,
      age,
      contactNumber,
      recomendedJob: 'None',
      status
    });

    await user.save();
    res.status(201).json({ message: 'User registered' });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.registerSeller = async (req, res) => {
  try {
    const {
      username,
      email,
      password,
      firstname,
      lastname,
      address,
      gender,
      age,
      contactNumber,
      recomendedJob,
    } = req.body;

    if (await User.findOne({ email })) {
      return res.status(400).json({ message: 'Email already exists' });
    }
    if (await User.findOne({ username })) {
      return res.status(400).json({ message: 'Username already exists' });
    }

    const sellerUserType = await UserType.findOne({ usertype: "Seller", status: "active" });
    if (!sellerUserType) {
      return res.status(400).json({ message: "Seller user type not found" });
    }

    const hashed = await bcrypt.hash(password, 10);

    const user = new User({
      username,
      email,
      password: hashed,
      usertypeid: sellerUserType._id,
      firstname,
      lastname,
      address,
      gender,
      age,
      contactNumber,
      recomendedJob: 'None',
      status: "active"
    });

    await user.save();
    res.status(201).json({ message: 'Seller registered' });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};


exports.login = async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).populate('usertypeid');
  if (!user) return res.status(404).json({ message: 'User not found' });

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) return res.status(400).json({ message: 'Invalid credentials' });

  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '1d' });

  const usertype = user.usertypeid ? user.usertypeid.usertype : null;

  res.json({
    token,
    user: {
      _id: user._id,
      username: user.username,
      email: user.email,
      usertype: usertype,
      status: user.status
    }
  });
};

