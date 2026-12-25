import { Router } from 'express';
import {
  addToCart,
  getCart,
  removeCartItem,
  updateCartItem,
} from '../controllers/cart.controller.js';

const router = Router();

router.get('/', getCart);
router.post('/add', addToCart);
router.patch('/item', updateCartItem);
router.delete('/item/:productId', removeCartItem);

export default router;
