import { Router } from 'express';
import {
  changePassword,
  changePasswordSchema,
  getMe,
  updateMe,
  updateProfileSchema,
} from '../controllers/userController.ts';
import { authenticate } from '../middleware/auth.ts';
import { validateBody } from '../middleware/sanitize.ts';
import { asyncHandler } from '../utils/asyncHandler.ts';

const router = Router();

router.use(authenticate);
router.get('/me', asyncHandler(getMe));
router.put('/me', validateBody(updateProfileSchema), asyncHandler(updateMe));
router.put(
  '/change-password',
  validateBody(changePasswordSchema),
  asyncHandler(changePassword)
);

export default router;
