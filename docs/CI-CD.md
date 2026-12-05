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
| Phân tích tĩnh frontend | ESLint `--max-warnings 0` | Có lỗi hoặc cảnh báo thì chặn. Chỗ bỏ qua quy tắc có chủ đích phải ghi lý do ngay tại dòng (`eslint-disable-next-line … -- lý do`) |
| Kiểm tra kiểu bộ kiểm thử | TypeScript `tsc --noEmit` | Có lỗi thì chặn |
| Lỗ hổng thư viện | `npm audit --omit=dev` | Chặn khi có lỗ hổng mức Cao hoặc Nghiêm trọng |
| Bí mật bị lộ trong mã và toàn bộ lịch sử git | gitleaks | Chặn khi phát hiện (liệt kê tệp nghi vấn, đã ẩn giá trị) hoặc khi không chạy được |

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
- Quét lỗ hổng image bằng **Trivy** (mức Cao và Nghiêm trọng, thử lại 3 lần khi lỗi mạng). **Chặn** khi còn lỗ hổng Cao hoặc Nghiêm trọng đã có bản vá; bảng tóm tắt liệt kê từng CVE và phiên bản sửa.
- CVE đã đánh giá là không khai thác được ghi trong `.trivyignore`, mỗi dòng có lý do và hạn `exp:` (quá hạn Trivy tự quét lại); danh sách này cũng hiện trong bảng tóm tắt.
- Đẩy lên **GitHub Container Registry** với 2 thẻ:
  - `sha-<7 ký tự commit>`: bất biến, dùng để triển khai và quay lui.
  - Tên nhánh hoặc phiên bản: thẻ phụ.
- Lưu gói `renbop-release-<lượt>` (.jar, dist.zip, VERSION.txt, báo cáo Trivy). Khi gắn thẻ `v*`, tạo thêm **GitHub Release** kèm ghi chú phát hành tự sinh.

### Bước 6 – Deploy (Triển khai staging)

- Kéo đúng image `sha-…` vừa phát hành và khởi động cả hệ thống bằng `deploy/compose.staging.yml` (PostgreSQL, Redis, backend, frontend). Lệnh chờ đến khi mọi dịch vụ báo *healthy*.
- Chạy **kiểm thử khói** `deploy/smoke-test.sh` gồm 9 ca:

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
| ST09 | `/actuator/health/liveness`, `/readiness` trả UP không cần đăng nhập (probe cho Kubernetes, load balancer) |

- Nếu hỏng: ghi log mọi dịch vụ, gỡ môi trường, không cho đi tiếp sang bước 7.

### Bước 7 – Operate (Vận hành, production mô phỏng)

- Job gắn với environment `production`. Muốn bắt buộc **duyệt tay** trước khi lên production, vào *Settings → Environments → production → Required reviewers* và chọn người duyệt (ví dụ trưởng nhóm).
- Hạng mục vận hành được kiểm tra tự động:
  - Health tổng hợp và probe liveness / readiness (bắt buộc HTTP 200, UP).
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

## 3. Kết quả chạy thực tế (lượt #16, 05/12/2026, commit 3ce84f8, nhánh ci-setup, sau sửa lần 8)

| Bước | Kết quả | Thời gian | Số liệu chính |
|---|---|---|---|
| 1. Plan | ✅ Đạt | 4 giây | Commit đúng quy ước |
| 2. Code | ✅ Đạt | 32 giây | ESLint 0 lỗi, 0 cảnh báo; TypeScript đạt; npm audit 0 lỗ hổng ở mọi mức; gitleaks 0 bí mật |
| 3. Build | ✅ Đạt | 51 giây | .jar 76 MB (Spring Boot 3.5.16); dist 89 tệp, 4,5 MB |
| 4a. Test đơn vị | ✅ Đạt | 41 giây | 38/38 ca JUnit đạt |
| 4b. Test Playwright | ✅ Đạt | 4 phút 57 giây | 87/87 lần thực thi chế độ nhanh + 2/2 ca @rate-limit, tỷ lệ đạt 100% |
| 5. Release | ✅ Đạt | 1 phút 26 giây | 2 image lên GHCR; Trivy 0 lỗ hổng Cao, Nghiêm trọng có bản vá ở cả 2 image; 2 CVE chấp nhận có thời hạn |
| 6. Deploy | ✅ Đạt | 43 giây | Hệ thống healthy sau 29 giây; smoke test 9/9 |
| 7. Operate | ✅ Đạt | 55 giây | Probe HTTP 200; sao lưu 20 KB, khôi phục khớp số bản ghi; phục hồi sau khởi động lại 10 giây, giữ nguyên 50 sản phẩm; smoke test 9/9 |
| 8. Monitor | ✅ Đạt | 4 giây | Toàn pipeline 9 phút 47 giây |

Lượt #8 (trước sửa lần 8) cũng đạt cả 8 bước nhưng các kiểm tra bảo mật chỉ cảnh báo: npm audit 1 nghiêm trọng / 12 cao, Trivy backend 18 / 48 và frontend 3 / 77, probe trả 401.

## 4. Phát hiện từ pipeline và cách đã xử lý

| Mã | Phát hiện | Bước | Mức độ | Xử lý | Trạng thái |
|---|---|---|---|---|---|
| KB-06 | Bộ kiểm thử dựng phiên qua API nhưng không ghi khoá `rb_current_user`, bị đưa về `/login` | 4b | Trung bình | Ghi khoá trong `fixtures/auth.setup.ts` và TC15 | Đóng (lượt #3, #4) |
| CF-04 | GHCR từ chối thẻ khi đẩy cả nhóm thẻ ngay sau lần tạo package đầu | 5 | Thấp | Manifest đơn, đẩy từng thẻ, thử lại 3 lần | Đóng (lượt #6) |
| CF-03 | Image frontend *unhealthy* vì HEALTHCHECK gọi `localhost` (IPv6 trước) | 6 | Thấp | Dùng `127.0.0.1`, thêm `listen [::]:80` | Đóng (lượt #7) |
| BUG-16 | `/actuator/health/liveness`, `/readiness` trả 401 | 7 | Trung bình | `permitAll` cho `/actuator/health/**`; thêm ST09; probe bắt buộc | Đóng (lượt #14) |
| SEC-01 | npm audit: 1 nghiêm trọng, 12 cao ở thư viện frontend | 2 | Cao | react-router-dom 7.18.7, vite 6.4.6, vite-plugin-pwa sang devDependencies; lock tạo lại bằng `lockfile.yml` | Đóng (lượt #12) |
| BUG-17 | Sau khi nâng React Router v7, quản trị viên nhập OTP đúng bị đưa về `/` thay vì `/admin` (TC12) | 4b | Cao | `useEffect` trong `Login.jsx` điều hướng theo vai trò | Đóng (lượt #13) |
| SEC-02 | Trivy: lỗ hổng trong image nền và thư viện Java | 5 | Cao | nginx:stable-alpine, `apk upgrade`; Spring Boot 3.5.16; ghi đè Tomcat 10.1.59, Netty 4.1.137.Final, Jackson 2.21.7, PostgreSQL JDBC 42.7.12; 2 CVE spring-webmvc (XsltView, SSE – backend không dùng) ghi vào `.trivyignore` đến 31/03/2027 | Đóng (lượt #16) |

Việc còn lại: di trú lên Spring Boot 4 (Spring Framework 7) trước 31/03/2027 để gỡ 2 dòng trong `.trivyignore`; gộp `ci-setup` vào `main` để bật lượt hằng đêm và Dependabot.

## 5. Cách sử dụng

- **Xem kết quả:** tab **Actions** → chọn lượt chạy. Bảng tóm tắt của 8 bước nằm ngay trên trang; artifact (báo cáo Playwright, JUnit, bảo mật, bản phát hành, sao lưu CSDL) nằm cuối trang.
- **Phát hành phiên bản:** `git tag v1.0.0 && git push origin v1.0.0`.
- **Chạy lại khi giao diện thay đổi có chủ đích:** bấm **Run workflow** và tick “tạo lại ảnh chuẩn”, hoặc ghi `[tao-anh-chuan]` trong commit.
- **Bỏ qua CI cho commit chỉ sửa tài liệu:** ghi `[skip ci]` trong thông điệp commit.
- **Sửa `package.json` frontend qua giao diện web (không chạy được npm trên máy):** ghi `[cap-nhat-lock]` trong thông điệp commit. Workflow `lockfile.yml` tạo lại `package-lock.json`, sửa lỗ hổng có bản vá rồi tự commit; pipeline chính bỏ qua commit đó và chạy ở commit kế tiếp.
- **Chấp nhận một CVE không khai thác được:** thêm dòng `CVE-… exp:YYYY-MM-DD` kèm chú thích lý do vào `.trivyignore`; chỉ dùng khi chưa có bản vá trong dòng phiên bản đang dùng.
- **Triển khai thử trên máy cá nhân:** đăng nhập GHCR, đặt `BACKEND_IMAGE` và `FRONTEND_IMAGE` bằng thẻ `sha-…` trong tóm tắt bước 5, rồi chạy `docker compose -f deploy/compose.staging.yml up -d --wait` và `bash deploy/smoke-test.sh`.
