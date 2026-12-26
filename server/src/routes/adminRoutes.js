import { Router } from 'express';
import { requireAdmin, requireAuth } from '../middleware/auth.js';
import { categoryUpload, videoUpload } from '../middleware/upload.js';
import { overview } from '../controllers/admin/statsController.js';
import { listOrders, listUsers, updateUser } from '../controllers/admin/usersController.js';
import {
  createCategory,
  deleteCategory,
  listCategories,
  updateCategory,
} from '../controllers/admin/categoriesController.js';
import { createVideo, deleteVideo, listVideos, updateVideo } from '../controllers/admin/videosController.js';
import {
  createInstitute,
  deleteInstitute,
  listInstitutes,
  updateInstitute,
} from '../controllers/admin/institutesController.js';
import { deleteReview, listReviews, setVisibility } from '../controllers/admin/reviewsController.js';
import { getSettings, updateSettings } from '../controllers/admin/settingsController.js';
import { deleteComment, listComments } from '../controllers/admin/commentsController.js';

const router = Router();
router.use(requireAuth, requireAdmin);

router.get('/stats', overview);

router.get('/users', listUsers);
router.patch('/users/:id', updateUser);
router.get('/orders', listOrders);

router.get('/categories', listCategories);
router.post('/categories', categoryUpload, createCategory);
router.put('/categories/:id', categoryUpload, updateCategory);
router.delete('/categories/:id', deleteCategory);

router.get('/videos', listVideos);
router.post('/videos', videoUpload, createVideo);
router.put('/videos/:id', videoUpload, updateVideo);
router.delete('/videos/:id', deleteVideo);

router.get('/institutes', listInstitutes);
router.post('/institutes', createInstitute);
router.put('/institutes/:id', updateInstitute);
router.delete('/institutes/:id', deleteInstitute);

router.get('/reviews', listReviews);
router.patch('/reviews/:id', setVisibility);
router.delete('/reviews/:id', deleteReview);

router.get('/comments', listComments);
router.delete('/comments/:id', deleteComment);

router.get('/settings', getSettings);
router.put('/settings', updateSettings);

export default router;
