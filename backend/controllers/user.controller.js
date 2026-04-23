const User = require('../models/user.model');
const bcrypt = require('bcryptjs');

// @desc    Get all users (paginated, searchable, filterable)
// @route   GET /api/users
// @access  Admin, Manager
const getUsers = async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const skip = (page - 1) * limit;

  const filter = {};

  if (req.query.role) filter.role = req.query.role;
  if (req.query.status) filter.status = req.query.status;
  if (req.query.search) {
    filter.$or = [
      { name: { $regex: req.query.search, $options: 'i' } },
      { email: { $regex: req.query.search, $options: 'i' } },
    ];
  }

  // Managers cannot see admin users
  if (req.user.role === 'manager') {
    filter.role = { $ne: 'admin' };
  }

  const [users, total] = await Promise.all([
    User.find(filter)
      .populate('createdBy', 'name email')
      .populate('updatedBy', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    User.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: users,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  });
};

// @desc    Get single user
// @route   GET /api/users/:id
// @access  Admin, Manager (any user), User (own profile only)
const getUser = async (req, res) => {
  const user = await User.findById(req.params.id)
    .populate('createdBy', 'name email')
    .populate('updatedBy', 'name email');

  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found' });
  }

  // Regular users can only see their own profile
  if (req.user.role === 'user' && req.user._id.toString() !== req.params.id) {
    return res.status(403).json({ success: false, message: 'Access denied' });
  }

  // Managers cannot see admin profiles
  if (req.user.role === 'manager' && user.role === 'admin') {
    return res.status(403).json({ success: false, message: 'Access denied' });
  }

  res.json({ success: true, data: user });
};

// @desc    Create user
// @route   POST /api/users
// @access  Admin only
const createUser = async (req, res) => {
  const { name, email, password, role, status } = req.body;

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    return res.status(400).json({ success: false, message: 'Email already in use' });
  }

  const user = await User.create({
    name,
    email,
    password,
    role: role || 'user',
    status: status || 'active',
    createdBy: req.user._id,
    updatedBy: req.user._id,
  });

  res.status(201).json({ success: true, message: 'User created', data: user.toSafeObject() });
};

// @desc    Update user
// @route   PUT /api/users/:id
// @access  Admin (any), Manager (non-admin), User (own profile, no role change)
const updateUser = async (req, res) => {
  const user = await User.findById(req.params.id);

  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found' });
  }

  const { role: requestorRole, _id: requestorId } = req.user;
  const isOwnProfile = requestorId.toString() === req.params.id;

  // Regular user: own profile only, cannot change role
  if (requestorRole === 'user') {
    if (!isOwnProfile) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }
    if (req.body.role) {
      return res.status(403).json({ success: false, message: 'Cannot change your own role' });
    }
  }

  // Manager: cannot update admin users, cannot change roles
  if (requestorRole === 'manager') {
    if (user.role === 'admin') {
      return res.status(403).json({ success: false, message: 'Cannot update admin users' });
    }
    if (req.body.role) {
      return res.status(403).json({ success: false, message: 'Managers cannot change roles' });
    }
  }

  const { name, email, password, role, status } = req.body;

  if (name) user.name = name;
  if (email) user.email = email;
  if (role && requestorRole === 'admin') user.role = role;
  if (status && requestorRole === 'admin') user.status = status;
  if (password) user.password = password; // pre-save hook re-hashes

  user.updatedBy = requestorId;

  await user.save();

  res.json({ success: true, message: 'User updated', data: user.toSafeObject() });
};

// @desc    Delete (soft deactivate) user
// @route   DELETE /api/users/:id
// @access  Admin only
const deleteUser = async (req, res) => {
  const user = await User.findById(req.params.id);

  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found' });
  }

  // Prevent admin from deleting themselves
  if (req.user._id.toString() === req.params.id) {
    return res.status(400).json({ success: false, message: 'Cannot delete your own account' });
  }

  user.status = 'inactive';
  user.updatedBy = req.user._id;
  await user.save({ validateBeforeSave: false });

  res.json({ success: true, message: 'User deactivated successfully' });
};

// @desc    Get own profile
// @route   GET /api/users/profile/me
// @access  Private (all roles)
const getMyProfile = async (req, res) => {
  const user = await User.findById(req.user._id)
    .populate('createdBy', 'name email')
    .populate('updatedBy', 'name email');
  res.json({ success: true, data: user });
};

module.exports = { getUsers, getUser, createUser, updateUser, deleteUser, getMyProfile };
