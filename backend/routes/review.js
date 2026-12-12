import { Router } from 'express';
import { createReview, reviewRules } from '../controllers/review.js';
import { getReviews } from '../controllers/user.js';
import { protect } from '../middleware/auth.js';
const router = Router();
router.post('/', protect, reviewRules, createReview);
router.get('/user/:userId', getReviews);
export default router;
