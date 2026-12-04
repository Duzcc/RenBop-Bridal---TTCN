# renbop-bridal-e2e — Bộ kiểm thử tự động Renbop Bridal

Bộ kiểm thử Playwright cho bài tập lớn **Kiểm thử và Đảm bảo chất lượng phần mềm**.
Gồm 78 ca kiểm thử (TC01–TC78, 87 lần thực thi vì TC68 chạy 10 bộ dữ liệu) thuộc 17 kịch bản (SC01–SC17): 39 ca giao diện (E2E) và 39 ca API.
TC42–TC48 bổ sung ở bản v2 (biên/ngoại lệ); TC49–TC78 bổ sung ở bản v3: giao diện di động (SC10), so sánh ảnh giao diện (SC11),
khả năng truy cập WCAG 2.1 AA bằng axe-core (SC12), giả lập lỗi mạng/API (SC13), hợp đồng dữ liệu API bằng JSON Schema (SC14),
kiểm thử hướng dữ liệu từ `data/register-cases.json` (SC15), bảng quyết định đăng nhập (SC16), chuyển trạng thái đơn hàng (SC17).
Tiêu đề mỗi test bắt đầu bằng mã TC, thẻ `@SCxx` dùng để lọc theo kịch bản.

## 1. Yêu cầu

- Node.js 22 LTS
- Hệ thống Renbop Bridal đang chạy: PostgreSQL (5433), Redis (6379), backend (8080), frontend (5173)

```bash
# Terminal 1 – CSDL và Redis
cd renbop-bridal-backend
docker compose up -d postgres redis      # chỉ 2 dịch vụ; tránh dựng thêm container backend chiếm cổng 8080

# Terminal 2 – backend (lần đầu Flyway tạo bảng, DatabaseSeeder nạp dữ liệu)
./mvnw spring-boot:run

# Terminal 3 – frontend
cd renbop-bridal && npm install && npm run dev
```

## 2. Cài đặt bộ test

```bash
cd renbop-bridal-e2e
npm install
npx playwright install chromium          # thêm firefox webkit nếu chạy đa trình duyệt
cp .env.example .env                     # sửa nếu cổng / mật khẩu khác
```

## 3. Chạy

| Mục đích | Lệnh |
|---|---|
| Toàn bộ (setup + API + giao diện Chromium) | `npx playwright test` |
| Chỉ API | `npm run test:api` |
| Chỉ giao diện | `npm run test:ui` |
| Theo kịch bản / mã TC | `npx playwright test --grep @SC02` · `npx playwright test -g "TC10"` |
| Có hiện trình duyệt / chế độ UI | `npx playwright test --headed` · `npx playwright test --ui` |
| Đa trình duyệt (Firefox, WebKit) | `npm run test:cross` |
| Xem báo cáo HTML | `npm run report` |
| Bảng kết quả theo TC + thống kê | `npm run summary` (ghi `results/summary.csv`) |

### 3.0. Chạy trên Google Chrome thật (thay cho Chromium đi kèm)

Mặc định nhóm E2E chạy trên Chromium do Playwright tải về. Muốn dùng Google Chrome đã cài trên máy:

```bash
npm run test:chrome            # chạy ẩn (headless) 42 ca E2E + 3 bước setup trên Chrome
npm run test:chrome:headed     # mở cửa sổ Chrome để xem từng thao tác
# chạy 1 kịch bản và xem trực tiếp, ví dụ giỏ hàng:
CHROME=1 npx playwright test sc07 --project=e2e-chrome --headed
```

Lần đầu, 3 ca so sánh ảnh (TC52–TC54) báo thiếu ảnh chuẩn cho dự án `e2e-chrome`. Tạo một lần bằng
`CHROME=1 npx playwright test sc11 --project=e2e-chrome --update-snapshots` rồi chạy lại.
Nhóm API (`--project=api`) không dùng trình duyệt nên không đổi.

### 3.0b. Trang tổng hợp kết quả (bảng + biểu đồ) cho báo cáo

Sau mỗi lần chạy:

```bash
npm run dashboard
```

Lệnh tạo `results/dashboard.html` (mở bằng trình duyệt) và các ảnh `results/charts/*.png` để chèn Word:
01 tổng quan, 02 theo kịch bản, 03 theo trình duyệt, 04 ca chạy lâu nhất, 05 bảng thống kê, 06 nhận xét, 07 chi tiết.
Thêm nhãn môi trường: `node scripts/dashboard.mjs --png --env "macOS · Google Chrome" --title "Lượt 9"`.

### 3.0c. Allure Report (biểu đồ, phân loại lỗi, lịch sử xu hướng)

Cần Java (dùng chung JDK 21 của backend). Sau khi `npm install`:

```bash
npm run test:fast              # hoặc npm test / npm run test:chrome – kết quả Allure ghi vào allure-results/
npm run test:rate-limit        # (tuỳ chọn) gộp thêm 2 ca @rate-limit vào cùng báo cáo
npm run allure:report          # sinh allure-report/ (giữ lịch sử để vẽ xu hướng qua các lần chạy)
npm run allure:open            # mở báo cáo trên trình duyệt
```

Trang Categories phân loại lỗi theo đề bài: lỗi môi trường – Blocked, ảnh khác ảnh chuẩn, vi phạm truy cập,
Fail, Broken, Not run. Một tệp duy nhất để gửi kèm: `node scripts/allure-report.mjs --single` → `allure-report-single/index.html`.

### 3.1. Chạy nhanh (v4) – khoảng 2–3 phút thay vì khoảng 12 phút

Phần lớn thời gian của `npx playwright test` là **chờ hạn mức 5 lần đăng nhập/phút** (backend chỉ tính theo IP thật).
Ở môi trường kiểm thử chức năng có thể nới ngưỡng, rồi kiểm tra riêng ngưỡng production:

```bash
# 1) Backend với ngưỡng nới (chỉ dùng khi kiểm thử, KHÔNG dùng cho production)
cd ../renbop-bridal-backend
./mvnw spring-boot:run -Dspring-boot.run.jvmArguments="-Dapp.rate-limit.auth-per-minute=1000 -Dapp.rate-limit.api-per-minute=1000"
# 2) 76 ca chức năng, chỉ lưu trace/ảnh khi có ca lỗi
npm run test:fast
# 3) Khởi động lại backend bình thường (5/phút, 100/phút) rồi chạy 2 ca giới hạn tần suất (TC14, TC40, nhãn @rate-limit)
npm run test:rate-limit
```

`global-setup` tự kiểm tra: nếu chạy `test:fast` mà backend vẫn giới hạn 5/phút, bộ test dừng ngay với thông báo rõ ràng.
Biến môi trường: `RATE_PROFILE=relaxed`, `EVIDENCE=failures`, `WORKERS=n` (không khuyến nghị >1: các ca dùng chung tài khoản khách hàng nên giỏ hàng bị ghi chồng).

Sau mỗi lần chạy, sao chép `playwright-report/`, `test-results/`, `results/` vào `evidence/run-<ngày>-<lần>/` để lưu minh chứng.

### 3.2. Script chạy một lệnh (macOS)

| Lệnh | Việc làm | Minh chứng |
|---|---|---|
| `bash scripts/run-mac.sh` | Tải đủ tệp từ iCloud, cài gói + trình duyệt, build backend, chạy 4 lượt: Chromium + API, Google Chrome, Firefox + WebKit, nhóm `@rate-limit`; dashboard + Allure (20–30 phút) | `../evidence/run-11-macos/` |
| `bash scripts/thu-cong.sh [nhãn]` | Build và khởi động backend (ngưỡng nới) để chạy bộ Postman `../kiem-thu-thu-cong/Renbop_API_thu_cong.postman_collection.json`; chạy kế hoạch tải JMeter `Renbop_tai_API.jmx` (cần lệnh `jmeter`) | `../evidence/thu-cong-postman-jmeter/` |
| `bash scripts/demo.sh` | Trình diễn: khởi động hệ thống, chạy có giao diện 5 ca TC01, TC20, TC32–TC34 (chậm 0,4 s/thao tác), chạy 37 ca API, mở báo cáo HTML; dừng chờ Enter giữa các phần | `../evidence/demo/` |

Cần trước: Node.js ≥ 20 (`nvm use 22`), Java 21, PostgreSQL và Redis đang chạy. Biến `DEMO_SLOWMO=<ms>` làm chậm từng thao tác cho mọi lệnh `npx playwright test`.

## 4. Bộ test tự làm gì trước khi chạy (`fixtures/global-setup.ts`)

1. Kiểm tra `GET /actuator/health` và trang chủ frontend; dừng ngay nếu SUT chưa chạy.
2. Đưa các tài khoản kiểm thử về tiền điều kiện: `is_verified = true`, `is_2fa_enabled = false`
   (admin@renbop.com, tranvanduc@renbo.vn, customer1–3@rbridal.vn).
3. Nếu chưa có `admin@renbop.com` thì tạo với mật khẩu trong `.env` (bản dựng mới không tự tạo admin).
4. Xoá khoá Redis `login_attempts:*`, `login_locked:*`.

Sau đó project `setup` đăng nhập CUSTOMER và ADMIN (OTP đọc từ cột `users.two_factor_code`) và lưu phiên vào `.auth/`.

## 5. Lưu ý

- Chạy tuần tự (`workers: 1`) vì dữ liệu, Redis và giới hạn tần suất là dùng chung.
- Kết quả chính thức: lượt 1 (bản gốc, v1) 39/41 – BUG-01, BUG-02; lượt 2 41/41; lượt 3 (v2) 46/48 – BUG-08, BUG-09; lượt 4 (v3) 64/78 – BUG-10 – BUG-14 và lỗi kịch bản KB-01;
  lượt 5 (hệ thống sửa lần 2) 77/78 – TC54 lệch ảnh do đổi màu có chủ đích; lượt 6 (sau duyệt ảnh chuẩn) 78/78. Minh chứng trong `../evidence/`.
- Ảnh chuẩn so sánh giao diện nằm ở `tests/e2e/sc11-visual.spec.ts-snapshots/`; khi giao diện thay đổi có chủ đích, duyệt ảnh khác biệt rồi chạy
  `npx playwright test -g @SC11 --update-snapshots=all`. Ảnh chuẩn phụ thuộc hệ điều hành (tên tệp có hậu tố -linux / -darwin).
- Bản v3.1: `paceAuthCalls()` lưu trạng thái xô (sửa KB-01).
- Bản v2: mỗi ca ghi giá trị thực tế bằng `actual()` (hiện trong báo cáo HTML và cột Actual của `results/summary.csv`); giãn cách đăng nhập theo token bucket; token API lấy qua `/api/auth/refresh`.
- Bước kiểm tra backend chỉ cần `/actuator/health` phản hồi HTTP (bản gốc trả 401 – BUG-07).
- API đăng nhập/đăng ký bị giới hạn 5 yêu cầu/phút. Các hàm chuẩn bị dữ liệu gửi header `X-Forwarded-For`
  khác nhau để không bị chặn (backend đang tin header này – xem TC40). Các lần đăng nhập qua giao diện
  được giãn cách tự động (`paceAuthCalls`). Nếu backend đã sửa lỗi này, đặt `NO_XFF=1` trong `.env`.
- Dữ liệu do bộ test tạo có tiền tố `AT-` và được dọn ở cuối mỗi ca khi có thể.
- TC40 và TC41 được thiết kế theo quy tắc nghiệp vụ; nếu hệ thống chưa đáp ứng, các ca này sẽ **Fail** – đó là lỗi của hệ thống, không phải lỗi kịch bản.

## 6. Cấu trúc

```
fixtures/   env.ts, db.ts (PostgreSQL), redis.ts, api.ts (tiện ích API, dữ liệu), global-setup.ts, auth.setup.ts
pages/      Page Object: LoginPage, RegisterPage, CartPage, admin/CategoriesPage, admin/ProductsPage
tests/e2e/  sc01 … sc09 – kiểm thử giao diện
tests/api/  sc01 … sc08 – kiểm thử API
scripts/    summary.mjs – thống kê kết quả theo mã TC
```
