import express from 'express';
import {
  getMembers,
  getMemberLifetimeHistory,
  createMember,
  updateMember,
  deleteMember,
} from '../controllers/memberController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.route('/')
  .get(authorize('admin'), getMembers)
  .post(authorize('admin'), createMember);

router.route('/:id')
  .put(authorize('admin'), updateMember)
  .delete(authorize('admin'), deleteMember);

router.get('/:id/history', getMemberLifetimeHistory);

export default router;
