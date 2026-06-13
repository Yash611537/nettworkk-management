const express = require('express');
const router = express.Router();
const {
  getSummaryStats,
  getEmployeeReport,
  getDailyReport,
  getWeeklyReport,
  getMonthlyReport,
  exportReport,
} = require('../controllers/reportController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roleCheck');

router.get('/stats', protect, authorize('superadmin'), getSummaryStats);
router.get('/export', protect, authorize('superadmin'), exportReport);
router.get('/daily', protect, getDailyReport);
router.get('/weekly', protect, getWeeklyReport);
router.get('/monthly', protect, getMonthlyReport);
router.get('/employee/:id', protect, getEmployeeReport);

module.exports = router;
