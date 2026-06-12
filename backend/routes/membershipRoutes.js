import express from 'express';
import {
  createMembership,
  getAllMemberships,
  getMyMemberships,
  updateMembershipDetails,
} from '../controllers/membershipController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.route('/')
  .post(createMembership)
  .get(authorize('admin'), getAllMemberships);

router.get('/my', authorize('member'), getMyMemberships);
router.put('/:id', authorize('admin'), updateMembershipDetails);

export default router;
