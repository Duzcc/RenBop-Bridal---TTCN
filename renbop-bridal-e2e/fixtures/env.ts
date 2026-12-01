import 'dotenv/config';

export const ENV = {
  baseUrl: process.env.BASE_URL ?? 'http://localhost:5173',
  apiUrl: process.env.API_URL ?? 'http://localhost:8080',
  db: {
    host: process.env.DB_HOST ?? 'localhost',
    port: Number(process.env.DB_PORT ?? 5433),
    database: process.env.DB_NAME ?? 'renbop_bridal',
    user: process.env.DB_USER ?? 'renbop',
    password: process.env.DB_PASSWORD ?? 'renbop123',
  },
  redis: {
    host: process.env.REDIS_HOST ?? 'localhost',
    port: Number(process.env.REDIS_PORT ?? 6379),
  },
  noXff: process.env.NO_XFF === '1',
  // v4: RATE_PROFILE=relaxed – backend chạy với ngưỡng nới (xem README, mục "Chạy nhanh"); bỏ giãn cách,
  // bỏ qua nhóm @rate-limit (nhóm này chạy riêng với cấu hình production bằng npm run test:rate-limit)
  relaxed: process.env.RATE_PROFILE === 'relaxed',
};

export const ACCOUNTS = {
  admin: { email: process.env.ADMIN_EMAIL ?? 'admin@renbop.com', password: process.env.ADMIN_PASSWORD ?? 'Admin2026!' },
  staff: { email: process.env.STAFF_EMAIL ?? 'tranvanduc@renbo.vn', password: process.env.STAFF_PASSWORD ?? 'Staff@123' },
  customer: { email: process.env.CUSTOMER_EMAIL ?? 'customer1@rbridal.vn', password: process.env.CUSTOMER_PASSWORD ?? '123456' },
  // Tài khoản dành riêng cho các ca khoá tài khoản (TC10, TC11) để không ảnh hưởng ca khác
  lockTest: { email: 'customer2@rbridal.vn', password: '123456' },
  belowLock: { email: 'customer3@rbridal.vn', password: '123456' },
  // Khách hàng thứ hai, dùng cho ca kiểm tra truy cập đơn của người khác (TC46)
  other: { email: 'customer4@rbridal.vn', password: '123456' },
};

export const STORAGE = {
  admin: '.auth/admin.json',
  customer: '.auth/customer.json',
  staff: '.auth/staff.json',
};
