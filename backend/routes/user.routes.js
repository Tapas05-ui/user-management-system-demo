const express = require('express');
const router = express.Router();
const {
  getUsers,
  getUser,
  createUser,
  updateUser,
  deleteUser,
  getMyProfile,
} = require('../controllers/user.controller');
const { protect, authorize } = require('../middleware/auth.middleware');
const {
  createUserValidation,
  updateUserValidation,
  mongoIdValidation,
} = require('../middleware/validate.middleware');

// All routes require authentication
router.use(protect);

// Own profile (any role)
router.get('/profile/me', getMyProfile);

// Admin & Manager
router.get('/', authorize('admin', 'manager'), getUsers);

// Admin only
router.post('/', authorize('admin'), createUserValidation, createUser);

// Single user (access control handled inside controller)
router.get('/:id', mongoIdValidation, getUser);
router.put('/:id', mongoIdValidation, updateUserValidation, updateUser);

// Admin only — soft delete
router.delete('/:id', mongoIdValidation, authorize('admin'), deleteUser);

module.exports = router;
