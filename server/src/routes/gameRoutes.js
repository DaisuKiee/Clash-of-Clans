import express from 'express';
import { getGoldPass, getNews } from '../controllers/gameController.js';

const router = express.Router();

// Public global game data
router.get('/goldpass', getGoldPass);
router.get('/news', getNews);

export default router;
