import { Router } from 'express';
import {
  createVehicle,
  deleteVehicle,
  getVehicle,
  listVehicles,
  updateVehicle,
  vehicleBodySchema,
} from '../controllers/vehicleController.ts';
import { authenticate, requireAdmin } from '../middleware/auth.ts';
import { validateBody } from '../middleware/sanitize.ts';
import { asyncHandler } from '../utils/asyncHandler.ts';

const router = Router();

router.get('/', asyncHandler(listVehicles));
router.get('/:id', asyncHandler(getVehicle));
router.post(
  '/',
  authenticate,
  requireAdmin,
  validateBody(vehicleBodySchema),
  asyncHandler(createVehicle)
);
router.put(
  '/:id',
  authenticate,
  requireAdmin,
  validateBody(vehicleBodySchema.partial()),
  asyncHandler(updateVehicle)
);
router.delete('/:id', authenticate, requireAdmin, asyncHandler(deleteVehicle));

export default router;
