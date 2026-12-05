import {    Router } from 'express';
import { RankTierController } from '../controllers/rankTierController.js';

const router = Router();

// Route công khai lấy danh sách bậc rank của một tựa game
router.get('/', RankTierController.getRankTiers);

export default router;