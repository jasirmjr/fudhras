import { Router } from 'express';
import {
  categoryVideos,
  getVideo,
  listCategories,
  markCompleted,
  unmarkCompleted,
} from '../controllers/libraryController.js';
import { myReview, saveReview } from '../controllers/reviewController.js';
import { requireAuth, requirePurchase } from '../middleware/auth.js';

// Everything here is for members who purchased lifetime access.
const router = Router();
router.use(requireAuth, requirePurchase);

router.get('/categories', listCategories);
router.get('/categories/:slug', categoryVideos);
router.get('/videos/:id', getVideo);
router.post('/videos/:id/complete', markCompleted);
router.delete('/videos/:id/complete', unmarkCompleted);

router.get('/reviews/mine', myReview);
router.post('/reviews', saveReview);

export default router;
