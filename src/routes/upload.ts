import { Router, Response, NextFunction } from 'express';
import { uploadSingle, uploadMultiple, uploadToVercelBlob, uploadMultipleToVercelBlob, createImageResponse } from '../utils/imageUpload';
import { AuthRequest, ApiResponse } from '../types';
import { authenticateToken } from '../middleware/auth';

const router = Router();

// Upload single image
router.post('/single', authenticateToken, uploadSingle, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.file) {
      const response: ApiResponse = {
        success: false,
        message: 'No image file provided',
        error: 'NO_FILE'
      };
      return res.status(400).json(response);
    }

    // Upload to Vercel Blob
    const uploadResult = await uploadToVercelBlob(req.file, 'uploads');

    const response: ApiResponse = {
      success: true,
      message: 'Image uploaded successfully',
      data: createImageResponse(uploadResult)
    };

    res.status(201).json(response);

  } catch (error) {
    console.error('Single image upload error:', error);
    next(error);
  }
});

// Upload multiple images
router.post('/multiple', authenticateToken, uploadMultiple, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.files || !Array.isArray(req.files) || req.files.length === 0) {
      const response: ApiResponse = {
        success: false,
        message: 'No image files provided',
        error: 'NO_FILES'
      };
      return res.status(400).json(response);
    }

    // Upload to Vercel Blob
    const uploadResults = await uploadMultipleToVercelBlob(req.files, 'uploads');

    const response: ApiResponse = {
      success: true,
      message: `${uploadResults.length} images uploaded successfully`,
      data: uploadResults.map(createImageResponse)
    };

    res.status(201).json(response);

  } catch (error) {
    console.error('Multiple images upload error:', error);
    next(error);
  }
});

// Upload news featured image
router.post('/news-featured', authenticateToken, uploadSingle, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.file) {
      const response: ApiResponse = {
        success: false,
        message: 'No image file provided',
        error: 'NO_FILE'
      };
      return res.status(400).json(response);
    }

    // Upload to Vercel Blob in news folder
    const uploadResult = await uploadToVercelBlob(req.file, 'news/featured');

    const response: ApiResponse = {
      success: true,
      message: 'News featured image uploaded successfully',
      data: createImageResponse(uploadResult)
    };

    res.status(201).json(response);

  } catch (error) {
    console.error('News featured image upload error:', error);
    next(error);
  }
});

// Upload avatar image
router.post('/avatar', authenticateToken, uploadSingle, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.file) {
      const response: ApiResponse = {
        success: false,
        message: 'No image file provided',
        error: 'NO_FILE'
      };
      return res.status(400).json(response);
    }

    // Upload to Vercel Blob in avatars folder
    const uploadResult = await uploadToVercelBlob(req.file, 'avatars');

    const response: ApiResponse = {
      success: true,
      message: 'Avatar uploaded successfully',
      data: createImageResponse(uploadResult)
    };

    res.status(201).json(response);

  } catch (error) {
    console.error('Avatar upload error:', error);
    next(error);
  }
});

export default router;