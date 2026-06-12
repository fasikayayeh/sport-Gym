import express from 'express';
import {
  getTrainers,
  getAssignedMembers,
  updateTrainerByAdmin,
} from '../controllers/trainerController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/', getTrainers);
router.get('/members', authorize('trainer'), getAssignedMembers);
router.put('/:id', authorize('admin'), updateTrainerByAdmin);

export default router;
