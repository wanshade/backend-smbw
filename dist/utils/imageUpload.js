"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createImageResponse = exports.validateImageFile = exports.uploadMultipleToVercelBlob = exports.uploadToVercelBlob = exports.uploadMultiple = exports.uploadSingle = exports.upload = void 0;
const blob_1 = require("@vercel/blob");
const multer_1 = __importDefault(require("multer"));
// Configure multer for memory storage
const storage = multer_1.default.memoryStorage();
// File filter for images
const fileFilter = (req, file, cb) => {
    // Accept common image file types
    if (file.mimetype.startsWith('image/')) {
        cb(null, true);
    }
    else {
        cb(new Error('Only image files are allowed'));
    }
};
// Configure multer
exports.upload = (0, multer_1.default)({
    storage,
    fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024, // 5MB limit
        files: 5 // Maximum 5 files
    }
});
// Single image upload middleware
exports.uploadSingle = exports.upload.single('image');
// Multiple images upload middleware
exports.uploadMultiple = exports.upload.array('images', 5);
// Upload image to Vercel Blob
const uploadToVercelBlob = async (file, folder = 'images') => {
    try {
        // Generate unique filename
        const timestamp = Date.now();
        const randomString = Math.random().toString(36).substring(2);
        const extension = file.originalname.split('.').pop();
        const filename = `${folder}/${timestamp}-${randomString}.${extension}`;
        // Upload to Vercel Blob
        const blob = await (0, blob_1.put)(filename, file.buffer, {
            access: 'public',
            contentType: file.mimetype,
            token: process.env.BLOB_READ_WRITE_TOKEN,
        });
        return {
            url: blob.url,
            filename: blob.pathname
        };
    }
    catch (error) {
        console.error('Error uploading to Vercel Blob:', error);
        throw new Error('Failed to upload image');
    }
};
exports.uploadToVercelBlob = uploadToVercelBlob;
// Upload multiple images to Vercel Blob
const uploadMultipleToVercelBlob = async (files, folder = 'images') => {
    try {
        const uploadPromises = files.map(file => (0, exports.uploadToVercelBlob)(file, folder));
        return await Promise.all(uploadPromises);
    }
    catch (error) {
        console.error('Error uploading multiple images to Vercel Blob:', error);
        throw new Error('Failed to upload images');
    }
};
exports.uploadMultipleToVercelBlob = uploadMultipleToVercelBlob;
// Validate image file
const validateImageFile = (file) => {
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    const maxSize = 5 * 1024 * 1024; // 5MB
    return allowedTypes.includes(file.mimetype) && file.size <= maxSize;
};
exports.validateImageFile = validateImageFile;
// Generate image response object
const createImageResponse = (uploadResult) => {
    return {
        url: uploadResult.url,
        filename: uploadResult.filename,
        uploadedAt: new Date().toISOString()
    };
};
exports.createImageResponse = createImageResponse;
//# sourceMappingURL=imageUpload.js.map