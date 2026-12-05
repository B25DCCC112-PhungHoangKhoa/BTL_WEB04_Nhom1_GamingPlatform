import express, { type Application } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { Database } from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import gameRoutes from './routes/gameRoutes.js';
import rankTierRoutes from './routes/rankTierRoutes.js';
import serviceRoutes from './routes/serviceRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import reviewRoutes from './routes/reviewRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import { ErrorMiddleware } from './middlewares/errorMiddleware.js';
import paymentRoutes from './routes/paymentRoutes.js';
dotenv.config();

const app: Application = express();
const PORT = process.env.PORT || 3000;

// Kết nối cơ sở dữ liệu
Database.connect();

// Middleware toàn cục
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Kiểm tra trạng thái máy chủ (Health Check)
app.get('/health', (_req, res) => {
  res.status(200).json({
    status: 'ok',
    timestamp: new Date().toISOString()
  });
});

// Route quản trị (nhóm dưới /api/admin/* và bảo vệ bởi AuthMiddleware)
app.use('/api/admin', adminRoutes);

// Route thanh toán & Webhook
app.use('/api/payment', paymentRoutes);
app.use('/api/hooks', paymentRoutes);
app.use('/hooks', paymentRoutes);

// Route API công khai & khách hàng

app.use('/api/auth', authRoutes);
app.use('/api/games', gameRoutes);
app.use('/api/rank-tiers', rankTierRoutes);
app.use('/api/services', serviceRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/reviews', reviewRoutes);

// Xử lý 404 và lỗi toàn cục
app.use(ErrorMiddleware.notFoundHandler);
app.use(ErrorMiddleware.errorHandler);

// Khởi động máy chủ
app.listen(PORT, () => {
  console.log(`[Server] Server is running on port ${PORT}`);
});

export default app;
