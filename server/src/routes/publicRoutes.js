import { Router } from 'express';
import { home, instituteByCode, videoPreview } from '../controllers/publicController.js';

const router = Router();

router.get('/home', home);
router.get('/videos/:id', videoPreview);
router.get('/institutes/:code', instituteByCode);

export default router;
