import express from 'express';
import {
  getEquipmentList,
  addEquipment,
  updateEquipment,
  deleteEquipment,
} from '../controllers/equipmentController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);
router.use(authorize('admin')); // Equipment is Admin-only

router.route('/')
  .get(getEquipmentList)
  .post(addEquipment);

router.route('/:id')
  .put(updateEquipment)
  .delete(deleteEquipment);

export default router;
