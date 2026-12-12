import { Router } from 'express';
import {
  createConfiguration,
  deleteConfiguration,
  getConfiguration,
  listUserConfigurations,
  saveConfigSchema,
  updateConfiguration,
} from '../controllers/configController.ts';
import { authenticate } from '../middleware/auth.ts';
import { validateBody } from '../middleware/sanitize.ts';
import { asyncHandler } from '../utils/asyncHandler.ts';

const router = Router();

router.use(authenticate);
router.post('/', validateBody(saveConfigSchema), asyncHandler(createConfiguration));
router.get('/', asyncHandler(listUserConfigurations));
router.get('/:id', asyncHandler(getConfiguration));
router.put('/:id', validateBody(saveConfigSchema), asyncHandler(updateConfiguration));
router.delete('/:id', asyncHandler(deleteConfiguration));

export default router;
