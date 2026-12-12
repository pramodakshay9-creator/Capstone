import { Router } from 'express';
import {
  getAdminOverview,
  listAllConfigurations,
  listAllMessages,
  listAllUsers,
  messageStatusSchema,
  roleUpdateSchema,
  updateMessageStatus,
  updateUserRole,
} from '../controllers/adminController.ts';
import { authenticate, requireAdmin } from '../middleware/auth.ts';
import { validateBody } from '../middleware/sanitize.ts';
import { asyncHandler } from '../utils/asyncHandler.ts';

const router = Router();

router.use(authenticate, requireAdmin);

router.get('/overview', asyncHandler(getAdminOverview));
router.get('/users', asyncHandler(listAllUsers));
router.put('/users/:id/role', validateBody(roleUpdateSchema), asyncHandler(updateUserRole));
router.get('/configurations', asyncHandler(listAllConfigurations));
router.get('/messages', asyncHandler(listAllMessages));
router.put('/messages/:id', validateBody(messageStatusSchema), asyncHandler(updateMessageStatus));

export default router;
