import express from 'express';
import {
  submitPayment,
  verifyPayment,
  getPayments,
  getMyPayments,
  getRevenueReport,
} from '../controllers/paymentController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.route('/')
  .post(submitPayment)
  .get(authorize('admin'), getPayments);

router.put('/:id/status', authorize('admin'), verifyPayment);
router.get('/my', authorize('member'), getMyPayments);
router.get('/reports/revenue', authorize('admin'), getRevenueReport);

export default router;
