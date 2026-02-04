import express from 'express';
import {
    adminLogin,
    getAdminProfile,
    updateAdminProfile,
    adminForgotPassword,
    adminVerifyOtp,
    adminResetPassword
} from '../controllers/authController.js';
import { authenticateAdmin } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.post('/login', adminLogin);

// Profile routes
router.get('/profile', authenticateAdmin, getAdminProfile);
router.put('/profile', authenticateAdmin, updateAdminProfile);

// Password Reset Routes
router.post('/forgot-password', adminForgotPassword);
router.post('/verify-otp', adminVerifyOtp);
router.post('/reset-password', adminResetPassword);

export default router;
