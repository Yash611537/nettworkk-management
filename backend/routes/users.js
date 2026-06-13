const express = require('express');
const router = express.Router();
const {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
  getUserStats,
} = require('../controllers/userController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roleCheck');

router
  .route('/')
  .get(protect, authorize('superadmin'), getAllUsers)
  .post(protect, authorize('superadmin'), createUser);

router
  .route('/:id')
  .get(protect, getUserById)
  .put(protect, authorize('superadmin'), updateUser)
  .delete(protect, authorize('superadmin'), deleteUser);

router.get('/:id/stats', protect, getUserStats);

module.exports = router;
