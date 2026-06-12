import express from 'express';
import {
  getAIWorkoutRecommendation,
  getAIDietRecommendation,
} from '../controllers/aiController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/workout', getAIWorkoutRecommendation);
router.get('/workout/:memberId', getAIWorkoutRecommendation);
router.get('/diet', getAIDietRecommendation);
router.get('/diet/:memberId', getAIDietRecommendation);

export default router;
