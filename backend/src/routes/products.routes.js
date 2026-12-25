import { Router } from 'express';
import {
  createProduct,
  deleteProduct,
  getAdminProducts,
  getProductBySlug,
  getPublicProducts,
  updateProduct,
} from '../controllers/products.controller.js';
import { requireApiKey } from '../middleware/requireApiKey.js';
import { uploadLimiter } from '../middleware/rateLimiter.js';
import { uploadProductMedia } from '../middleware/upload.js';

const router = Router();

const productUploadFields = uploadProductMedia.fields([
  { name: 'image', maxCount: 1 },
  { name: 'detailImages', maxCount: 10 },
  { name: 'pdf', maxCount: 1 },
]);

router.get('/', getPublicProducts);
router.get('/admin', requireApiKey, getAdminProducts);
router.get('/:slug', getProductBySlug);
router.post('/', uploadLimiter, requireApiKey, productUploadFields, createProduct);
router.patch('/:id', uploadLimiter, requireApiKey, productUploadFields, updateProduct);
router.delete('/:id', uploadLimiter, requireApiKey, deleteProduct);

export default router;
