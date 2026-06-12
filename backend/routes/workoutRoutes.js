import express from 'express';
import {
  createWorkoutPlan,
  getMemberWorkoutPlans,
  getMyWorkoutPlans,
  deleteWorkoutPlan,
} from '../controllers/workoutController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.post('/', authorize('trainer'), createWorkoutPlan);
router.get('/member/:memberId', getMemberWorkoutPlans);
router.get('/my', authorize('member'), getMyWorkoutPlans);
router.delete('/:id', authorize('trainer', 'admin'), deleteWorkoutPlan);

export default router;
