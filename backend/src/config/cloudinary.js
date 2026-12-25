import { v2 as cloudinary } from 'cloudinary';

/**
 * Configure Cloudinary SDK from environment variables.
 */
export function configureCloudinary() {
  const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = process.env;

  if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
    console.warn('[Cloudinary] Missing credentials in .env. Image uploads will fail until configured.');
    return false;
  }

  cloudinary.config({
    cloud_name: CLOUDINARY_CLOUD_NAME,
    api_key: CLOUDINARY_API_KEY,
    api_secret: CLOUDINARY_API_SECRET,
    secure: true,
  });

  console.log('[Cloudinary] Configured successfully');
  return true;
}

/**
 * Upload a file buffer to Cloudinary.
 * @param {Buffer} fileBuffer
 * @param {string} folder
 * @returns {Promise<import('cloudinary').UploadApiResponse>}
 */
export function uploadBufferToCloudinary(fileBuffer, folder = 'kagaz-gully') {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'image',
        transformation: [{ quality: 'auto', fetch_format: 'auto' }],
      },
      (error, result) => {
        if (error) return reject(error);
        return resolve(result);
      }
    );

    stream.end(fileBuffer);
  });
}

/**
 * Upload a PDF buffer to Cloudinary as a raw file.
 * @param {Buffer} fileBuffer
 * @param {string} folder
 * @returns {Promise<import('cloudinary').UploadApiResponse>}
 */
export function uploadPdfBufferToCloudinary(
  fileBuffer,
  folder = 'kagaz-gully/pdfs'
) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'raw',
        format: 'pdf',
      },
      (error, result) => {
        if (error) return reject(error);
        return resolve(result);
      }
    );

    stream.end(fileBuffer);
  });
}

/**
 * Upload a video buffer to Cloudinary.
 * @param {Buffer} fileBuffer
 * @param {string} folder
 * @returns {Promise<import('cloudinary').UploadApiResponse>}
 */
export function uploadVideoBufferToCloudinary(
  fileBuffer,
  folder = 'kagaz-gully/videos'
) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'video',
      },
      (error, result) => {
        if (error) return reject(error);
        return resolve(result);
      }
    );

    stream.end(fileBuffer);
  });
}

export { cloudinary };
