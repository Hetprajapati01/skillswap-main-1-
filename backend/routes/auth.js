import { Router } from 'express';
import { login, loginRules, me, register, registerRules } from '../controllers/auth.js';
import { protect } from '../middleware/auth.js';
const router = Router();
router.post('/register', registerRules, register);
router.post('/login', loginRules, login);
router.get('/me', protect, me);
export default router;
