import { env } from '../config/env.js';
import { logger } from '../config/logger.js';

export async function uploadFile(file, folder = 'hms') {
  if (!env.CLOUDINARY_CLOUD_NAME) {
    logger.warn('Cloudinary not configured - file upload skipped');
    return null;
  }
  const { v2: cloudinary } = await import('cloudinary');
  cloudinary.config({
    cloud_name: env.CLOUDINARY_CLOUD_NAME,
    api_key: env.CLOUDINARY_API_KEY,
    api_secret: env.CLOUDINARY_API_SECRET,
  });
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder, resource_type: 'auto' },
      (err, result) => { if (err) reject(err); else resolve(result.secure_url); }
    );
    stream.end(file.buffer);
  });
}
