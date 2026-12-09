# 🎮 CAYGAME PRO — Nền Tảng Dịch Vụ Cày Thuê Rank Esports
URL:https://www.caythuepro.games/
>
> **Bài tập lớn Lập trình Web (WEB04 — Nhóm 1 - Lớp RIPT1306-20261-04)**  
> Ứng dụng web full-stack cung cấp dịch vụ cày thuê rank cho các tựa game Esports (Liên Quân Mobile, LMHT, Valorant, CS2, Đấu Trường Chân Lý, Tốc Chiến), hỗ trợ tính giá động theo bậc rank, đăng nhập bằng **JWT (Access/Refresh Token Rotation)** & **Google OAuth2**, thanh toán tự động qua **VietQR + SePay Webhook**, và trang quản trị dành cho Admin/Booster.

---

## 👥 Thành Viên Nhóm 1 - Lớp RIPT1306-20261-04

| Thành viên | Nhánh Git chính | Phụ trách chính |
| :--- | :--- | :--- |
| **Phùng Hoàng Khoa**(`B25DCCC112`) | `feat/auth-game-infra` | Hạ tầng dự án, xác thực `JWT` (`Access/Refresh Token`) & `Google OAuth2`, Model && API quản lý `Game`, `Cloudinary/Multer`, `VietQR` & `SePay` Webhook, Layout & Route Guards` |
| **Lê Hùng Hậu (`B25DCCC106`)** | `feat/order-review-stats` | Model & API Đơn hàng (`Order`) + Đánh giá (`Review`), thuật toán tính giá, `Checkout`, `MyOrders`, `OrderDetail`, `Dashboard` & Admin quản lý `đơn hàng/đánh giá` |
| **Trần Văn Thái(`B25DCCC214`)** | `feat/rank-service-home` | Model & API Bậc Rank (`RankTier`) + Dịch vụ (`Service`), Trang chủ (`HomePage`), Chi tiết game (`GameDetailPage`), Admin quản lý `RankTier & Service`, script `seed.ts` |

---

## ✨ Tính Năng Chính

### 1. Khách hàng (Client)
- **Khám phá & chọn dịch vụ:** Xem danh sách game, chọn gói dịch vụ, bậc rank hiện tại và bậc rank mục tiêu.
- **Tính giá tự động:** Tính tổng tiền theo các bậc rank (`costToNext`) cộng thêm tùy chọn mở rộng (ví dụ: *Cày siêu tốc +35%*, *Chỉ định tướng tủ +25%*, có thể cấu hình linh hoạt từ Admin).
- **Đăng nhập & bảo mật:** Đăng ký/đăng nhập email + mật khẩu, đăng nhập nhanh bằng **Google OAuth2**, tự động gia hạn phiên bằng **Refresh Token Rotation**.
- **Thanh toán tự động VietQR + SePay:** Tạo mã QR kèm nội dung chuyển khoản `NAP <transferCode>`, tự động kiểm tra trạng thái thanh toán mỗi 3 giây và xác nhận khi SePay Webhook gửi thông báo.
- **Theo dõi đơn hàng, hoàn tiền & đánh giá:** Tra cứu mã đơn ngay tại trang chủ, xem tiến độ (`pending`, `in_progress`, `completed`, `canceled`), xem ảnh bàn giao, gửi thông tin ngân hàng hoàn tiền nếu đơn bị hủy, và đánh giá 1–5 sao khi đơn hoàn thành.

### 2. Quản trị viên (Admin / Booster)
- **Dashboard thống kê:** Tổng doanh thu, số đơn chờ xử lý, đang cày, hoàn thành và danh sách đơn gần nhất.
- **Quản lý Game, RankTier & Service:** Thêm/sửa/ẩn/xóa game (có kiểm tra ràng buộc), cấu hình bảng giá bậc rank, tùy chỉnh danh sách `customOptions` cho từng dịch vụ.
- **Quản lý Đơn hàng & Hoàn tiền:** Xem tài khoản game, cập nhật trạng thái đơn, tải ảnh bằng chứng hoàn thành/hoàn tiền lên Cloudinary.
- **Quản lý Đánh giá:** Xem và xóa đánh giá không phù hợp.

---

## 🛠️ Công Nghệ Sử Dụng

| Tầng | Công nghệ |
| :--- | :--- |
| **Frontend** | React 19, TypeScript, Vite 8, React Router DOM v7, Zustand, Tailwind CSS v4, Axios, Lucide React, `@react-oauth/google` |
| **Backend** | Node.js (ESM), Express 5, TypeScript, MongoDB & Mongoose 9, JWT (`jsonwebtoken`), `bcryptjs`, `google-auth-library`, Multer, Cloudinary |
| **Thanh toán** | VietQR & SePay Banking Webhook |
| **Triển khai** | Vercel (Frontend), Render (Backend), MongoDB Atlas |

---

## 📁 Cấu Trúc Thư Mục

```text
BTL_WEB04_Nhom1_GamingPlatform/
├── backend/
│   ├── src/
│   │   ├── config/          # Kết nối MongoDB, Cloudinary
│   │   ├── controllers/     # Auth, Game, RankTier, Service, Order, Payment, Review
│   │   ├── middlewares/     # Xác thực JWT/RBAC, Upload Multer, Xử lý lỗi
│   │   ├── models/          # Mongoose Schemas (User, Game, RankTier, Service, Order, Review)
│   │   ├── routes/          # Định tuyến API (/api/*, /api/admin/*, /api/hooks/*)
│   │   ├── types/           # Kiểu dữ liệu TypeScript & mở rộng Express Request
│   │   ├── utils/           # Tính giá (calculatePrice) & sinh mã VietQR
│   │   ├── seed.ts          # Khởi tạo dữ liệu mẫu
│   │   └── server.ts        # Điểm khởi chạy máy chủ Express
│   ├── .env.example
│   └── package.json
└── frontend/
    ├── src/
    │   ├── api/             # Axios Client & Interceptor tự động refresh token
    │   ├── components/      # Layout, Route Guards, GoogleSignInButton, VietQRPaymentCard
    │   ├── pages/
    │   │   ├── client/      # Home, GameDetail, Checkout, MyOrders, OrderDetail, Login, Register
    │   │   └── admin/       # Dashboard, ManageGames, ManageRankTiers, ManageServices, ManageOrders, ManageReviews
    │   ├── store/           # Zustand stores (useAuthStore, useBookingStore)
    │   └── types/           # TypeScript interfaces
    ├── .env.example
    ├── vercel.json
    └── package.json
```

---

## 🚀 Hướng Dẫn Cài Đặt & Chạy Local

### Yêu cầu môi trường
- **Node.js** `>= 20` (khuyến nghị Node 22/24) và **npm**
- **MongoDB** (cài local hoặc dùng [MongoDB Atlas](https://www.mongodb.com/atlas))
- *(Tùy chọn)* Tài khoản **Cloudinary** (tải ảnh), **Google Cloud Console** (Google Sign-In), **SePay** (webhook tự động xác nhận chuyển khoản)

### Bước 1: Clone dự án
```bash
git clone https://github.com/B25DCCC112-PhungHoangKhoa/BTL_WEB04_Nhom1_GamingPlatform.git
cd BTL_WEB04_Nhom1_GamingPlatform
```

### Bước 2: Cấu hình và chạy Backend
```bash
cd backend
npm install
cp .env.example .env
```

Mở `backend/.env` và điền thông tin cấu hình của bạn:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/esports_rank_db

JWT_SECRET=your_super_secret_jwt_key_here
JWT_REFRESH_SECRET=your_super_secret_jwt_refresh_key_here
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

# Cloudinary (tải ảnh game, dịch vụ, ảnh bàn giao)
CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret

# VietQR & SePay Webhook
BANK_BIN=970422
BANK_ACCOUNT_NO=0987654321
BANK_ACCOUNT_NAME=NGUYEN VAN A
BANK_NAME=MB Bank
BANK_BRANCH=Ha Noi
SEPAY_API_KEY=your_sepay_webhook_api_key

# Google OAuth2 (tùy chọn)
GOOGLE_CLIENT_ID=your_google_client_id.apps.googleusercontent.com
```

*(Tùy chọn)* Nạp dữ liệu mẫu vào MongoDB (tạo 6 game, bậc rank, dịch vụ, đơn hàng, đánh giá và 2 tài khoản demo):
```bash
npx tsx src/seed.ts
```

Khởi chạy Backend (chế độ phát triển):
```bash
npm run dev
```
Backend mặc định chạy tại `http://localhost:5000` (kiểm tra nhanh tại `GET http://localhost:5000/health`).

### Bước 3: Cấu hình và chạy Frontend
Mở một terminal mới:
```bash
cd frontend
npm install
cp .env.example .env
```

Mở `frontend/.env` và đảm bảo trỏ đúng cổng Backend:
```env
VITE_API_BASE_URL=http://localhost:5000/api
VITE_GOOGLE_CLIENT_ID=your_google_client_id.apps.googleusercontent.com
```

Khởi chạy Frontend:
```bash
npm run dev
```
Mở trình duyệt tại `http://localhost:5173`.

---

## 🔑 Tài Khoản Demo (Sau khi chạy `seed.ts`)

| Vai trò | Email | Mật khẩu |
| :--- | :--- | :--- |
| **Admin** | `admin@gmail.com` | `123456` |
| **Client** | `client@gmail.com` | `123456` |

---

## 📜 Các Lệnh Thường Dùng

### Backend (`/backend`)
- `npm run dev` — Chạy server phát triển với `tsx watch`
- `npm run typecheck` — Kiểm tra kiểu TypeScript (`tsc --noEmit`)
- `npm run build` — Biên dịch TypeScript ra thư mục `dist/`
- `npm start` — Chạy bản production (`node dist/server.js`)
- `npx tsx src/seed.ts` — Xóa dữ liệu cũ và tạo lại dữ liệu mẫu

### Frontend (`/frontend`)
- `npm run dev` — Chạy Vite dev server
- `npm run build` — Kiểm tra TypeScript và build production (`tsc -b && vite build`)
- `npm run preview` — Xem trước bản build production
- `npm run lint` — Chạy ESLint

---

## 🌐 Ghi Chú Triển Khai (Render & Vercel)

- **Backend trên Render:**
  - **Root Directory:** `backend`
  - **Build Command:** `npm install --include=dev && npm run build`
  - **Start Command:** `npm start`
  - Khai báo đầy đủ biến môi trường tương ứng với `backend/.env`.
- **Frontend trên Vercel:**
  - **Root Directory:** `frontend`
  - **Build Command:** `npm run build` | **Output Directory:** `dist`
  - Khai báo `VITE_API_BASE_URL` (trỏ tới Render `/api`) và `VITE_GOOGLE_CLIENT_ID`.
  - Nếu dùng Google OAuth, thêm URL Vercel và `http://localhost:5173` vào **Authorized JavaScript origins** trong Google Cloud Console.
