import { Router } from 'express';
import {
  createNews,
  getNews,
  getNewsById,
  getNewsBySlug,
  updateNews,
  deleteNews,
  getMyNews,
  searchNews,
  getNewsStats
} from '../controllers/newsController';
import { authenticateToken, requireRole, optionalAuth } from '../middleware/auth';
import { validateNewsInput } from '../middleware/validation';

const router = Router();

// Public routes
router.get('/', optionalAuth, getNews);
router.get('/search', optionalAuth, searchNews);
router.get('/slug/:slug', optionalAuth, getNewsBySlug);

// Protected routes - require authentication
router.post('/', authenticateToken, validateNewsInput, createNews);
router.get('/my/news', authenticateToken, getMyNews);
router.get('/stats', authenticateToken, getNewsStats);

// Parameterized routes (must be last)
router.get('/:id', optionalAuth, getNewsById);
router.put('/:id', authenticateToken, updateNews);
router.delete('/:id', authenticateToken, deleteNews);
router.delete('/:id/force', authenticateToken, requireRole(['ADMIN', 'EDITOR']), deleteNews);

export default router;