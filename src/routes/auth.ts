import { Router } from 'express';
import { register, login, getProfile, updateProfile, updatePassword, logout } from '../controllers/authController';
import { authenticateToken } from '../middleware/auth';
import { validateRegisterInput, validateLoginInput } from '../middleware/validation';

const router = Router();

// Public routes
router.post('/register', validateRegisterInput, register);
router.post('/login', validateLoginInput, login);

// Protected routes
router.get('/profile', authenticateToken, getProfile);
router.put('/profile', authenticateToken, updateProfile);
router.put('/password', authenticateToken, updatePassword);
router.post('/logout', authenticateToken, logout);

export default router;