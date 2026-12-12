import { Router } from 'express';
import { createRules, createSwap, listSwaps, updateStatus } from '../controllers/swap.js';
import { protect } from '../middleware/auth.js';
const router = Router();
router.use(protect);
router.post('/', createRules, createSwap);
router.get('/', listSwaps);
router.put('/:id/status', updateStatus);
export default router;
