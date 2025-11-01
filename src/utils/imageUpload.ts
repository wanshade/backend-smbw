import { put } from '@vercel/blob';
import { Request } from 'express';
import multer from 'multer';

// Configure multer for memory storage
const storage = multer.memoryStorage();

// File filter for images
const fileFilter = (req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  // Accept common image file types
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed'));
  }
};

// Configure multer
export const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
    files: 5 // Maximum 5 files
  }
});

// Single image upload middleware
export const uploadSingle = upload.single('image');

// Multiple images upload middleware
export const uploadMultiple = upload.array('images', 5);

// Upload image to Vercel Blob
export const uploadToVercelBlob = async (
  file: Express.Multer.File,
  folder: string = 'images'
): Promise<{ url: string; filename: string }> => {
  try {
    // Generate unique filename
    const timestamp = Date.now();
    const randomString = Math.random().toString(36).substring(2);
    const extension = file.originalname.split('.').pop();
    const filename = `${folder}/${timestamp}-${randomString}.${extension}`;

    // Upload to Vercel Blob
    const blob = await put(filename, file.buffer, {
      access: 'public',
      contentType: file.mimetype,
      token: process.env.BLOB_READ_WRITE_TOKEN,
    });

    return {
      url: blob.url,
      filename: blob.pathname
    };
  } catch (error) {
    console.error('Error uploading to Vercel Blob:', error);
    throw new Error('Failed to upload image');
  }
};

// Upload multiple images to Vercel Blob
export const uploadMultipleToVercelBlob = async (
  files: Express.Multer.File[],
  folder: string = 'images'
): Promise<Array<{ url: string; filename: string }>> => {
  try {
    const uploadPromises = files.map(file => uploadToVercelBlob(file, folder));
    return await Promise.all(uploadPromises);
  } catch (error) {
    console.error('Error uploading multiple images to Vercel Blob:', error);
    throw new Error('Failed to upload images');
  }
};

// Validate image file
export const validateImageFile = (file: Express.Multer.File): boolean => {
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
  const maxSize = 5 * 1024 * 1024; // 5MB

  return allowedTypes.includes(file.mimetype) && file.size <= maxSize;
};

// Generate image response object
export const createImageResponse = (uploadResult: { url: string; filename: string }) => {
  return {
    url: uploadResult.url,
    filename: uploadResult.filename,
    uploadedAt: new Date().toISOString()
  };
};