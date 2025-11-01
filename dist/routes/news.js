"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const newsController_1 = require("../controllers/newsController");
const auth_1 = require("../middleware/auth");
const validation_1 = require("../middleware/validation");
const router = (0, express_1.Router)();
// Public routes
router.get('/', auth_1.optionalAuth, newsController_1.getNews);
router.get('/search', auth_1.optionalAuth, newsController_1.searchNews);
router.get('/slug/:slug', auth_1.optionalAuth, newsController_1.getNewsBySlug);
// Protected routes - require authentication
router.post('/', auth_1.authenticateToken, validation_1.validateNewsInput, newsController_1.createNews);
router.get('/my/news', auth_1.authenticateToken, newsController_1.getMyNews);
router.get('/stats', auth_1.authenticateToken, newsController_1.getNewsStats);
// Parameterized routes (must be last)
router.get('/:id', auth_1.optionalAuth, newsController_1.getNewsById);
router.put('/:id', auth_1.authenticateToken, newsController_1.updateNews);
router.delete('/:id', auth_1.authenticateToken, newsController_1.deleteNews);
router.delete('/:id/force', auth_1.authenticateToken, (0, auth_1.requireRole)(['ADMIN', 'EDITOR']), newsController_1.deleteNews);
exports.default = router;
//# sourceMappingURL=news.js.map