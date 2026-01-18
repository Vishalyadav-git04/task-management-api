import express from 'express';
import { createTask, getTasks, updateTask, deleteTask, getTaskStats } from '../../controllers/v1/taskController.js';
import { protect } from '../../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect); // All task routes require auth 

router.route('/')
  .post(createTask)
  .get(getTasks);

router.get('/stats', getTaskStats);

router.route('/:id')
  .put(updateTask)
  .delete(deleteTask);

export default router;