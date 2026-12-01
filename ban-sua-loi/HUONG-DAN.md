# Bản vá mã nguồn hệ thống Renbop Bridal (BTL Kiểm thử)

- `sua-lan-1.diff`: sửa BUG-01, BUG-02, BUG-07 (nhóm đã có sẵn trong thư mục TTCN, chưa commit).
- `sua-lan-2.diff`: sửa BUG-08 – BUG-14 và cho phép cấu hình ngưỡng giới hạn API chung
  (`app.rate-limit.api-per-minute`, mặc định 100). Áp dụng SAU sửa lần 1.
- `playwright-e2e.yml`: workflow GitHub Actions – chép vào `.github/workflows/` ở gốc kho mã để chạy bộ kiểm thử mỗi khi push.

Áp dụng (tại thư mục TTCN): `git apply ban-sua-loi/sua-lan-2.diff`, sau đó build lại backend và khởi động lại Vite
(do đổi tailwind.config.js).
