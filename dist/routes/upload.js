"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const imageUpload_1 = require("../utils/imageUpload");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
// Upload single image
router.post('/single', auth_1.authenticateToken, imageUpload_1.uploadSingle, async (req, res, next) => {
    try {
        if (!req.file) {
            const response = {
                success: false,
                message: 'No image file provided',
                error: 'NO_FILE'
            };
            return res.status(400).json(response);
        }
        // Upload to Vercel Blob
        const uploadResult = await (0, imageUpload_1.uploadToVercelBlob)(req.file, 'uploads');
        const response = {
            success: true,
            message: 'Image uploaded successfully',
            data: (0, imageUpload_1.createImageResponse)(uploadResult)
        };
        res.status(201).json(response);
    }
    catch (error) {
        console.error('Single image upload error:', error);
        next(error);
    }
});
// Upload multiple images
router.post('/multiple', auth_1.authenticateToken, imageUpload_1.uploadMultiple, async (req, res, next) => {
    try {
        if (!req.files || !Array.isArray(req.files) || req.files.length === 0) {
            const response = {
                success: false,
                message: 'No image files provided',
                error: 'NO_FILES'
            };
            return res.status(400).json(response);
        }
        // Upload to Vercel Blob
        const uploadResults = await (0, imageUpload_1.uploadMultipleToVercelBlob)(req.files, 'uploads');
        const response = {
            success: true,
            message: `${uploadResults.length} images uploaded successfully`,
            data: uploadResults.map(imageUpload_1.createImageResponse)
        };
        res.status(201).json(response);
    }
    catch (error) {
        console.error('Multiple images upload error:', error);
        next(error);
    }
});
// Upload news featured image
router.post('/news-featured', auth_1.authenticateToken, imageUpload_1.uploadSingle, async (req, res, next) => {
    try {
        if (!req.file) {
            const response = {
                success: false,
                message: 'No image file provided',
                error: 'NO_FILE'
            };
            return res.status(400).json(response);
        }
        // Upload to Vercel Blob in news folder
        const uploadResult = await (0, imageUpload_1.uploadToVercelBlob)(req.file, 'news/featured');
        const response = {
            success: true,
            message: 'News featured image uploaded successfully',
            data: (0, imageUpload_1.createImageResponse)(uploadResult)
        };
        res.status(201).json(response);
    }
    catch (error) {
        console.error('News featured image upload error:', error);
        next(error);
    }
});
// Upload avatar image
router.post('/avatar', auth_1.authenticateToken, imageUpload_1.uploadSingle, async (req, res, next) => {
    try {
        if (!req.file) {
            const response = {
                success: false,
                message: 'No image file provided',
                error: 'NO_FILE'
            };
            return res.status(400).json(response);
        }
        // Upload to Vercel Blob in avatars folder
        const uploadResult = await (0, imageUpload_1.uploadToVercelBlob)(req.file, 'avatars');
        const response = {
            success: true,
            message: 'Avatar uploaded successfully',
            data: (0, imageUpload_1.createImageResponse)(uploadResult)
        };
        res.status(201).json(response);
    }
    catch (error) {
        console.error('Avatar upload error:', error);
        next(error);
    }
});
exports.default = router;
//# sourceMappingURL=upload.js.map