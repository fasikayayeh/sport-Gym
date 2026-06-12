import express from 'express';
import {
  createDietPlan,
  getMemberDietPlans,
  getMyDietPlans,
  deleteDietPlan,
} from '../controllers/dietController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.post('/', authorize('trainer'), createDietPlan);
router.get('/member/:memberId', getMemberDietPlans);
router.get('/my', authorize('member'), getMyDietPlans);
router.delete('/:id', authorize('trainer', 'admin'), deleteDietPlan);

export default router;
