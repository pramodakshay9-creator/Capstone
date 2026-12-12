import { Router } from 'express';
import { contactSchema, submitContact } from '../controllers/contactController.ts';
import { contactRateLimiter } from '../middleware/rateLimit.ts';
import { validateBody } from '../middleware/sanitize.ts';
import { asyncHandler } from '../utils/asyncHandler.ts';

const router = Router();

router.post('/', contactRateLimiter, validateBody(contactSchema), asyncHandler(submitContact));

export default router;
