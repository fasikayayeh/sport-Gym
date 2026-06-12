import express from 'express';
import {
  scanAttendance,
  getAllAttendance,
  getMyAttendance,
} from '../controllers/attendanceController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.post('/scan', authorize('admin'), scanAttendance);
router.get('/', authorize('admin', 'trainer'), getAllAttendance);
router.get('/my', authorize('member'), getMyAttendance);

export default router;
