import express from 'express';
import {
  addProgressLog,
  getMemberProgressLogs,
  getMyProgressLogs,
} from '../controllers/progressController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';
import upload from '../middleware/uploadMiddleware.js';

const router = express.Router();

router.use(protect);

router.post('/', upload.single('progressPhoto'), addProgressLog);
router.get('/member/:memberId', getMemberProgressLogs);
router.get('/my', authorize('member'), getMyProgressLogs);

export default router;
