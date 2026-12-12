import { Router } from 'express';
import {
  adminSetupSchema,
  forgotPassword,
  forgotPasswordSchema,
  getAdminSetupStatus,
  login,
  loginSchema,
  logout,
  refresh,
  resetPassword,
  resetPasswordSchema,
  setupFirstAdmin,
  signup,
  signupSchema,
} from '../controllers/authController.ts';
import { verifyCookieCsrf } from '../middleware/auth.ts';
import { authRateLimiter, passwordResetLimiter } from '../middleware/rateLimit.ts';
import { validateBody } from '../middleware/sanitize.ts';
import { asyncHandler } from '../utils/asyncHandler.ts';

const router = Router();

router.post('/signup', authRateLimiter, validateBody(signupSchema), asyncHandler(signup));
router.post('/login', authRateLimiter, validateBody(loginSchema), asyncHandler(login));
router.post('/refresh', authRateLimiter, verifyCookieCsrf, asyncHandler(refresh));
router.post('/logout', verifyCookieCsrf, asyncHandler(logout));
router.post(
  '/forgot-password',
  passwordResetLimiter,
  validateBody(forgotPasswordSchema),
  asyncHandler(forgotPassword)
);
router.post(
  '/reset-password',
  passwordResetLimiter,
  validateBody(resetPasswordSchema),
  asyncHandler(resetPassword)
);

router.get('/admin-status', asyncHandler(getAdminSetupStatus));
router.post(
  '/setup-admin',
  authRateLimiter,
  validateBody(adminSetupSchema),
  asyncHandler(setupFirstAdmin)
);

export default router;
