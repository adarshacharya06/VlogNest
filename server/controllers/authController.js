const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const generateTokens = (id) => {
const accessToken = jwt.sign({ id }, process.env.JWT_SECRET || 'fallback_dev_jwt_secret_very_long_random_string_for_dev_only_change_in_prod', { expiresIn: '15m' });
const refreshToken = jwt.sign({ id }, process.env.JWT_REFRESH_SECRET || 'fallback_dev_refresh_secret_very_long_random_string_for_dev_only_change_in_prod', { expiresIn: '7d' });
  return { accessToken, refreshToken };
};

exports.register = async (req, res) => {
  try {
    const { username, email, password, fullName } = req.body;
    if (await User.findOne({ $or: [{ email }, { username }] }))
      return res.status(400).json({ message: 'Email or username already exists' });

    const hashed = await bcrypt.hash(password, 12);
    const user = await User.create({ username, email, password: hashed, fullName });
    const { accessToken, refreshToken } = generateTokens(user._id);
    user.refreshToken = refreshToken;
    await user.save();

    res.status(201).json({
      accessToken, refreshToken,
      user: { _id: user._id, username: user.username, fullName: user.fullName, avatar: user.avatar, email: user.email }
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || !(await bcrypt.compare(password, user.password)))
      return res.status(401).json({ message: 'Invalid credentials' });

    const { accessToken, refreshToken } = generateTokens(user._id);
    user.refreshToken = refreshToken;
    await user.save();

    res.json({
      accessToken, refreshToken,
      user: { _id: user._id, username: user.username, fullName: user.fullName, avatar: user.avatar, email: user.email, role: user.role }
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.refresh = async (req, res) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) return res.status(401).json({ message: 'No refresh token' });

const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET || 'fallback_dev_refresh_secret_very_long_random_string_for_dev_only_change_in_prod');
    const user = await User.findById(decoded.id);
    if (!user || user.refreshToken !== refreshToken)
      return res.status(403).json({ message: 'Invalid refresh token' });

    const tokens = generateTokens(user._id);
    user.refreshToken = tokens.refreshToken;
    await user.save();
    res.json(tokens);
  } catch (err) {
    res.status(403).json({ message: 'Token expired or invalid' });
  }
};

exports.logout = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    user.refreshToken = null;
    await user.save();
    res.json({ message: 'Logged out' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
