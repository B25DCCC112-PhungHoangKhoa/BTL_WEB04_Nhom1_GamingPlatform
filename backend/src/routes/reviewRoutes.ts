import { Router } from 'express';
import { ReviewController } from '../controllers/reviewController.js';
import { AuthMiddleware } from '../middlewares/authMiddleware.js';

const router = Router();

// Danh sách đánh giá công khai
router.get('/', ReviewController.getReviews);

// Khách hàng gửi đánh giá cho đơn hàng đã hoàn thành
router.post('/', AuthMiddleware.verifyToken, ReviewController.createReview);

export default router;
