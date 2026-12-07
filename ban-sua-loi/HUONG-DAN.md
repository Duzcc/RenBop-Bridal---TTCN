# Bản vá mã nguồn hệ thống Renbop Bridal (BTL Kiểm thử)

Mỗi tệp `sua-lan-n.diff` lưu đúng một lần sửa để tái lập phiên bản đã kiểm thử. Áp dụng **theo thứ tự**
tại thư mục gốc TTCN: `git apply ban-sua-loi/sua-lan-n.diff`, sau đó build lại backend
(`cd renbop-bridal-backend && ./mvnw package`) và khởi động lại Vite nếu bản vá có sửa frontend.

| Tệp | Đợt | Nội dung | Kiểm thử lại |
|---|---|---|---|
| `sua-lan-1.diff` | 1 | BUG-01 (giới hạn tần suất dùng IP thật thay X-Forwarded-For), BUG-02 (giá đơn lấy từ CSDL), BUG-07 (/actuator/health công khai) | Lượt 2 |
| `sua-lan-2.diff` | 4 | BUG-08 – BUG-14 (email hoa/thường, ngày thuê, chuyển trạng thái đơn, lỗi máy chủ, đơn trùng, tên truy cập, tương phản); ngưỡng API chung cấu hình được `app.rate-limit.api-per-minute` (mặc định 100) | Lượt 5, 6 |
| `sua-lan-3.diff` | 5 | KB-02, CF-01, CF-02, PERF-01: kiểm thử đơn vị, cấu hình lint, sửa lỗi lint, tách mã theo route, ngưỡng xác thực cấu hình được `app.rate-limit.auth-per-minute` | Lượt 7, 8 |
| `sua-lan-4.diff` | 6 | BUG-03 (DatabaseSeeder tạo admin), BUG-04 (README), BUG-05 (quy tắc mật khẩu giao diện), BUG-06 (thông điệp OTP; 2 ca đơn vị) | Lượt 9b, 9c |
| `sua-lan-5.diff` | 7 | PERF-02: gửi email nền (AsyncConfig, MailDispatcher @Async; 2 ca đơn vị) | Newman, lượt 10a, 10b, Postman lượt 3, JMeter lượt 2 |
| `sua-lan-6.diff` | 8 | KB-03 (chặn Service Worker – playwright.config.ts), KB-04 (cuộn trang trước khi quét axe), BUG-15 (màu chữ) | Lượt 10c – 10f, lượt nhóm 4 |
| `sua-lan-7.diff` | 8 | KB-05 (hiệu ứng rê chuột dải thông báo), gộp biến màu --gold-deep vào --gold-ink | Lượt 10g, lượt nhóm 5 |
| `sua-lan-8.diff` | sau báo cáo | Thanh toán VNPay: Return URL/IPN công khai nhưng xác thực chữ ký HMAC, số tiền lấy từ đơn trong CSDL, khoá bản ghi để không xử lý trùng, giờ GMT+7, URL frontend cấu hình được; 2 lớp test đơn vị | Chưa có trong báo cáo BTL (VNPay ngoài phạm vi) |
| `sua-lan-9.diff` | sau báo cáo | Lỗi phía máy khách trả đúng 4xx thay vì 500: sai phương thức → 405 (header Allow), thiếu tham số → 400, sai Content-Type → 415; GlobalExceptionHandlerTest | Chưa có trong báo cáo BTL |
| `ci.yml` | — | Bản sao của `.github/workflows/ci.yml` (workflow GitHub Actions 4 job: backend, frontend, e2e, release). Tệp thật nằm ở `.github/workflows/` tại gốc kho mã | actionlint; chạy khi đẩy lên GitHub |
| `playwright-e2e.yml` | — | Bản nháp workflow cũ, đã được thay bằng `ci.yml` – giữ lại để đối chiếu | — |
