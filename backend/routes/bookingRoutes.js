import express from 'express';
import {
  createBooking,
  getBookings,
  getMyBookings,
  updateBookingStatus,
} from '../controllers/bookingController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.route('/')
  .post(authorize('member'), createBooking)
  .get(authorize('admin', 'trainer'), getBookings);

router.get('/my', authorize('member'), getMyBookings);
router.put('/:id/status', updateBookingStatus);

export default router;
