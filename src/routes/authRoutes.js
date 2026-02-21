import { login, register, getProfile, updateProfile, uploadProfileImage, sendOtp, verifyOtp, googleAuth } from '../controllers/authController.js';
import { authenticate } from '../middlewares/authMiddleware.js';
import { upload } from '../middlewares/upload.js';
import express from 'express';
const router = express.Router();

router.post('/login', login);
router.post('/register', register);
router.post('/send-otp', sendOtp);
router.post('/verify-otp', verifyOtp);
router.post('/google', googleAuth);

// Profile routes
router.get('/profile', authenticate, getProfile);
router.put('/profile', authenticate, updateProfile);
router.post('/profile-image', authenticate, upload.single('file'), uploadProfileImage);

export default router;

