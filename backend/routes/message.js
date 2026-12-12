import { Router } from 'express';
import { getMessages, messageRules, sendMessage } from '../controllers/message.js';
import { protect } from '../middleware/auth.js';
const router = Router();
router.use(protect);
router.get('/:swapId', getMessages);
router.post('/:swapId', messageRules, sendMessage);
export default router;
