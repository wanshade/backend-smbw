import { Router } from 'express';
import {
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  createUser,
  getUserStats
} from '../controllers/userController';
import { authenticateToken, requireRole } from '../middleware/auth';

const router = Router();

// All user management routes require admin role
router.use(authenticateToken, requireRole(['ADMIN']));

// Statistics
router.get('/stats', getUserStats);

// CRUD operations
router.get('/', getAllUsers);
router.get('/:id', getUserById);
router.post('/', createUser);
router.put('/:id', updateUser);
router.delete('/:id', deleteUser);

export default router;