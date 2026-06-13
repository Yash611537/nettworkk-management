const express = require('express');
const router = express.Router();
const {
  getLeaves,
  getLeaveById,
  applyLeave,
  updateLeaveStatus,
  updateLeave,
  deleteLeave,
} = require('../controllers/leaveController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roleCheck');

router.route('/').get(protect, getLeaves).post(protect, applyLeave);

router
  .route('/:id')
  .get(protect, getLeaveById)
  .put(protect, updateLeave)
  .delete(protect, deleteLeave);

router.put('/:id/status', protect, authorize('superadmin'), updateLeaveStatus);

module.exports = router;
