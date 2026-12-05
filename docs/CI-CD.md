# Kịch bản CI/CD 8 bước – Renbop Bridal

Tài liệu mô tả pipeline tích hợp và triển khai liên tục của hệ thống Renbop Bridal (React + Spring Boot), chạy trên GitHub Actions. Tệp cấu hình: `.github/workflows/ci.yml`.

Pipeline đi theo vòng đời DevOps 8 bước mà phần lớn dự án thực tế dùng: **Plan → Code → Build → Test → Release → Deploy → Operate → Monitor**. Mỗi bước là một job riêng; job sau chỉ chạy khi job trước đạt. Vì vậy một lỗi bị chặn ngay tại bước phát hiện ra nó và không lan sang các bước sau.

## 1. Sơ đồ tổng quát

```
 push / pull request / hằng đêm / bấm Run workflow
        │
 1. Plan ──► 2. Code ──► 3. Build ──┬──► 4a. Test đơn vị (JUnit) ──┐
                                    └──► 4b. Test Playwright ──────┤
                                                                   ▼
             8. Monitor ◄── 7. Operate ◄── 6. Deploy ◄── 5. Release
             (luôn chạy)    (production)   (staging)     (chỉ push / thẻ v*)
```

| Sự kiện | Bước được chạy |
|---|---|
| Mở / cập nhật pull request | 1 → 4, rồi 8. Mã chưa được duyệt nên không phát hành |
| Push lên `main` hoặc `ci-setup` | Đủ 8 bước |
| Gắn thẻ phiên bản `v*` (vd. `v1.0.0`) | Đủ 8 bước, thêm việc tạo GitHub Release kèm .jar và dist |
| Lịch hằng đêm 07:00 (giờ Việt Nam) | 1 → 4, rồi 8; tự tạo issue nếu hỏng |
| Bấm Run workflow | Đủ 8 bước; có tuỳ chọn tạo lại ảnh chuẩn SC11 |

## 2. Chi tiết từng bước

### Bước 1 – Plan (Kế hoạch và quy ước)

- **Mục đích:** mỗi thay đổi phải truy vết được: ai làm, trên nhánh nào, liên quan issue / phiếu lỗi nào.
- **Việc làm:**
  - Kiểm tra tiêu đề pull request và thông điệp commit theo **Conventional Commits** (`feat`, `fix`, `test`, `ci`…). Sai quy ước thì chặn ở pull request, chỉ cảnh báo khi push.
  - Ghi sự kiện, nhánh, commit, người kích hoạt và các issue được nhắc tới (`#12`) lên trang lượt chạy.
- **Tệp hỗ trợ:**
  - `.github/pull_request_template.md`: danh sách tự kiểm tra trước khi xin duyệt.
  - `.github/ISSUE_TEMPLATE/bug_report.yml`: mẫu phiếu lỗi gồm mức độ nghiêm trọng, độ ưu tiên, phân loại BUG/KB/CF/PERF/SEC, bước tái hiện, kết quả mong đợi và thực tế.

### Bước 2 – Code (Phân tích tĩnh và bảo mật mã nguồn)

| Kiểm tra | Công cụ | Quy tắc |
|---|---|---|
| Phân tích tĩnh frontend | ESLint | Có lỗi thì chặn; cảnh báo chỉ được ghi lại |
| Kiểm tra kiểu bộ kiểm thử | TypeScript `tsc --noEmit` | Có lỗi thì chặn |
| Lỗ hổng thư viện | `npm audit` | Không chặn; ghi số lỗ hổng theo mức độ |
| Bí mật bị lộ trong mã và toàn bộ lịch sử git | gitleaks | Không chặn; liệt kê tệp nghi vấn (đã ẩn giá trị) |

### Bước 3 – Build (Biên dịch và đóng gói)

- Backend dùng `mvn package` để tạo `renbo-bridal-backend-1.0.0.jar`. Frontend dùng `npm run build` để tạo `dist/`, với địa chỉ API của môi trường staging.
- Ghi kích thước và mã băm SHA-256 của sản phẩm build.
- Nguyên tắc **build một lần, triển khai nhiều nơi:** bước 4–7 dùng lại đúng tệp này, không biên dịch lại. Nhờ vậy thứ được kiểm thử chính là thứ được triển khai.

### Bước 4 – Test (Kiểm thử)

- **4a – Kiểm thử đơn vị JUnit 5:** chạy `mvn test` với PostgreSQL và Redis dựng bằng service container.
- **4b – Kiểm thử tự động Playwright (UI + API):** chạy song song với 4a.
  - Khởi động tệp .jar của bước 3 và frontend.
  - Chạy 78 ca chức năng ở chế độ nhanh (87 lần thực thi, vì TC68 có 10 bộ dữ liệu).
  - Khởi động lại backend với cấu hình production rồi chạy 2 ca giới hạn tần suất (TC14, TC40).
  - Lưu báo cáo HTML, trace, ảnh và log làm artifact 30 ngày.

### Bước 5 – Release (Đóng gói image và phát hành)

- Đóng gói 2 image Docker từ chính sản phẩm của bước 3:
  - `Dockerfile.ci` của backend chạy .jar trên JRE 21, dưới người dùng không phải root, có HEALTHCHECK.
  - `Dockerfile` của frontend dùng Nginx phục vụ `dist/`, có định tuyến SPA, bộ nhớ đệm và header bảo mật.
- Quét lỗ hổng image bằng **Trivy** (mức Cao và Nghiêm trọng).
- Đẩy lên **GitHub Container Registry** với 2 thẻ:
  - `sha-<7 ký tự commit>`: bất biến, dùng để triển khai và quay lui.
  - Tên nhánh hoặc phiên bản: thẻ phụ.
- Lưu gói `renbop-release-<lượt>` (.jar, dist.zip, VERSION.txt, báo cáo Trivy). Khi gắn thẻ `v*`, tạo thêm **GitHub Release** kèm ghi chú phát hành tự sinh.

### Bước 6 – Deploy (Triển khai staging)

- Kéo đúng image `sha-…` vừa phát hành và khởi động cả hệ thống bằng `deploy/compose.staging.yml` (PostgreSQL, Redis, backend, frontend). Lệnh chờ đến khi mọi dịch vụ báo *healthy*.
- Chạy **kiểm thử khói** `deploy/smoke-test.sh` gồm 8 ca:

| Mã | Ca kiểm thử khói |
|---|---|
| ST01 | `/actuator/health` trả UP (gồm CSDL, Redis) |
| ST02 | `GET /api/products` trả 200 |
| ST03 | `GET /api/categories` trả 200 |
| ST04 | Đăng nhập tài khoản quản trị thành công |
| ST05 | API quản trị từ chối (401/403) khi chưa đăng nhập |
| ST06 | Trang chủ trả về khung ứng dụng React |
| ST07 | Tải thẳng `/admin` trả 200 (định tuyến SPA) |
| ST08 | Bản build frontend gọi đúng địa chỉ API của môi trường |

- Nếu hỏng: ghi log mọi dịch vụ, gỡ môi trường, không cho đi tiếp sang bước 7.

### Bước 7 – Operate (Vận hành, production mô phỏng)

- Job gắn với environment `production`. Muốn bắt buộc **duyệt tay** trước khi lên production, vào *Settings → Environments → production → Required reviewers* và chọn người duyệt (ví dụ trưởng nhóm).
- Hạng mục vận hành được kiểm tra tự động:
  - Health tổng hợp và probe liveness / readiness.
  - **Sao lưu CSDL** (`pg_dump`) rồi **thử khôi phục** vào một CSDL mới, đối chiếu số bản ghi các bảng users, categories, products, orders. Một bản sao lưu chỉ có giá trị khi đã khôi phục được.
  - **Khởi động lại backend**, đo thời gian phục hồi và xác nhận dữ liệu còn nguyên.
  - Chạy lại kiểm thử khói sau khi khởi động lại.
- Bản sao lưu và log vận hành được lưu làm artifact 7 ngày.

### Bước 8 – Monitor (Giám sát và báo cáo)

- Luôn chạy, kể cả khi bước trước hỏng. Tổng hợp kết quả và thời gian của từng bước.
- Tính các chỉ số theo bộ **DORA** trên nhánh:
  - Thời gian toàn pipeline.
  - Tần suất bàn giao thành công trong 7 ngày.
  - Tỷ lệ lượt hỏng (change failure rate).
- **Báo động:** pipeline hỏng trên `main` hoặc ở lượt hằng đêm thì tự tạo issue kèm đường dẫn lượt chạy.
- **Theo dõi thư viện:** `.github/dependabot.yml` quét npm (frontend, bộ kiểm thử), Maven, GitHub Actions và Docker theo tuần / tháng, rồi tự mở pull request cập nhật. Mỗi pull request đó lại đi qua bước 1–4.

## 3. Kết quả chạy thực tế (lượt #8, 05/12/2026, commit 04872ab, nhánh ci-setup)

| Bước | Kết quả | Thời gian | Số liệu chính |
|---|---|---|---|
| 1. Plan | ✅ Đạt | 3 giây | Commit đúng quy ước |
| 2. Code | ✅ Đạt | 32 giây | ESLint, TypeScript đạt; npm audit: 1 nghiêm trọng, 12 cao, 9 trung bình, 2 thấp; gitleaks: 0 bí mật |
| 3. Build | ✅ Đạt | 39 giây | .jar 77 MB; dist 89 tệp, 4,5 MB |
| 4a. Test đơn vị | ✅ Đạt | 42 giây | 38/38 ca JUnit đạt |
| 4b. Test Playwright | ✅ Đạt | 4 phút 35 giây | 87/87 lần thực thi chế độ nhanh + 2/2 ca @rate-limit, tỷ lệ đạt 100% |
| 5. Release | ✅ Đạt | 1 phút 21 giây | 2 image lên GHCR; Trivy: backend 18 nghiêm trọng / 48 cao, frontend 3 / 77 |
| 6. Deploy | ✅ Đạt | 41 giây | Hệ thống healthy sau 32 giây; smoke test 8/8 |
| 7. Operate | ✅ Đạt | 53 giây | Sao lưu 20 KB, khôi phục khớp số bản ghi; phục hồi sau khởi động lại 13 giây, giữ nguyên 50 sản phẩm; smoke test 8/8 |
| 8. Monitor | ✅ Đạt | 4 giây | Toàn pipeline 9 phút 1 giây |

## 4. Phát hiện từ pipeline (cần xử lý tiếp)

| Mã | Phát hiện | Bước | Mức độ | Đề xuất |
|---|---|---|---|---|
| KB-06 | Bộ kiểm thử dựng phiên đăng nhập qua API nhưng không ghi khoá `rb_current_user`. Sau commit ca6a49c, frontend chỉ làm mới phiên khi có khoá này, nên bị đưa về `/login` | 4b | Trung bình | Đã sửa trong `fixtures/auth.setup.ts` và TC15 |
| SEC-01 | npm audit: 1 lỗ hổng nghiêm trọng (cross-spawn) và 12 lỗ hổng cao ở thư viện frontend | 2 | Cao | Chạy `npm audit fix`, chạy lại bộ kiểm thử |
| SEC-02 | Trivy: image backend có 18 lỗ hổng nghiêm trọng / 48 cao, image frontend có 3 / 77. Phần lớn nằm trong image nền và thư viện Java | 5 | Cao | Cập nhật image nền và các thư viện Spring Boot; Dependabot sẽ mở pull request |
| OPS-01 | `/actuator/health/liveness` và `/readiness` trả 401 vì Spring Security chỉ mở `/actuator/health`. Kubernetes hoặc load balancer sẽ không đọc được probe | 7 | Trung bình | Thêm `/actuator/health/**` vào danh sách `permitAll` trong `SecurityConfig` |
| MT-03 | Image frontend báo *unhealthy* vì HEALTHCHECK gọi `localhost`, mà trong Alpine `localhost` phân giải ra IPv6 trước trong khi Nginx chỉ nghe IPv4 | 6 | Thấp | Đã sửa: dùng `127.0.0.1` và thêm `listen [::]:80` |
| CF-03 | GHCR từ chối thẻ khi đẩy cả nhóm thẻ ngay sau lần tạo package đầu tiên | 5 | Thấp | Đã sửa: đẩy từng thẻ, dùng manifest đơn, thử lại tối đa 3 lần |

## 5. Cách sử dụng

- **Xem kết quả:** tab **Actions** → chọn lượt chạy. Bảng tóm tắt của 8 bước nằm ngay trên trang; artifact (báo cáo Playwright, JUnit, bảo mật, bản phát hành, sao lưu CSDL) nằm cuối trang.
- **Phát hành phiên bản:** `git tag v1.0.0 && git push origin v1.0.0`.
- **Chạy lại khi giao diện thay đổi có chủ đích:** bấm **Run workflow** và tick “tạo lại ảnh chuẩn”, hoặc ghi `[tao-anh-chuan]` trong commit.
- **Bỏ qua CI cho commit chỉ sửa tài liệu:** ghi `[skip ci]` trong thông điệp commit.
- **Triển khai thử trên máy cá nhân:** đăng nhập GHCR, đặt `BACKEND_IMAGE` và `FRONTEND_IMAGE` bằng thẻ `sha-…` trong tóm tắt bước 5, rồi chạy `docker compose -f deploy/compose.staging.yml up -d --wait` và `bash deploy/smoke-test.sh`.
