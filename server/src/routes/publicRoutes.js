import { Router } from 'express';
import { addComment, feed, instituteByCode, listComments, setLike } from '../controllers/publicController.js';
import { optionalAuth } from '../middleware/auth.js';

const router = Router();

router.get('/feed', optionalAuth, feed);
router.put('/videos/:id/like', optionalAuth, setLike);
router.get('/videos/:id/comments', listComments);
router.post('/videos/:id/comments', optionalAuth, addComment);
router.get('/institutes/:code', instituteByCode);

export default router;
