import { Router } from 'express';
import { OrderController } from '../controllers/orderController.js';
import { AuthMiddleware } from '../middlewares/authMiddleware.js';

const router = Router();

// API công khai tính trước giá đơn hàng
router.post('/calculate', OrderController.calculateOrderPrice);

// API công khai kiểm tra trạng thái thanh toán đơn hàng (dùng cho polling QR)
router.get('/:id/payment-status', OrderController.getPaymentStatus);

// Các endpoint đơn hàng cho khách hàng (Yêu cầu đăng nhập)
router.post('/', AuthMiddleware.verifyToken, OrderController.createOrder);
router.get('/my-orders', AuthMiddleware.verifyToken, OrderController.getMyOrders);
router.get('/:id', AuthMiddleware.verifyToken, OrderController.getOrderById);
router.get('/order-code/:orderCode', AuthMiddleware.verifyToken, OrderController.getOrderIdbyOrderCode);
router.patch('/:id/refund-info', AuthMiddleware.verifyToken, OrderController.updateRefundInfo);

export default router;
