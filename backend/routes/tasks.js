const express = require('express');
const router = express.Router();
const {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
  addTaskUpdate,
  getTaskUpdates,
} = require('../controllers/taskController');
const { protect } = require('../middleware/auth');

router.route('/').get(protect, getTasks).post(protect, createTask);

router
  .route('/:id')
  .get(protect, getTaskById)
  .put(protect, updateTask)
  .delete(protect, deleteTask);

router
  .route('/:id/updates')
  .get(protect, getTaskUpdates)
  .post(protect, addTaskUpdate);

module.exports = router;
