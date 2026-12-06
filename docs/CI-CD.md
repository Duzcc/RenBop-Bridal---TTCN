# Pipeline CI kiểm thử – Renbop Bridal

Tài liệu mô tả pipeline tích hợp liên tục của hệ thống Renbop Bridal (React + Spring Boot), chạy trên GitHub Actions. Tệp cấu hình: `.github/workflows/ci.yml`.

Pipeline có 5 bước và chỉ trả về một trong hai kết quả: **PASS** (mọi bước đã chạy đều đạt) hoặc **FAIL** (có bước không đạt). Mỗi bước là một job; job sau chỉ chạy khi job trước đạt, nên lỗi bị chặn ngay tại bước phát hiện ra nó. Kết quả được gửi email cho cả nhóm.

## 1. Sơ đồ tổng quát

```
 push / pull request / hằng đêm / bấm Run workflow
        │
 1. Plan ──► 2. Code ──► 3. Build ──┬──► 4a. Test đơn vị (JUnit) ──┐
                                    └──► 4b. Test Playwright ──────┤
                                                                   ▼
                                                   5. Report: PASS / FAIL + email
                                                   (luôn chạy)
```

| Sự kiện | Ghi chú |
|---|---|
| Mở / cập nhật pull request | Nhánh `main` được bảo vệ: chỉ gộp được khi bước 1–4 đạt |
| Push lên `main` hoặc `ci-setup` | Chạy đủ 5 bước |
| Lịch hằng đêm 07:00 (giờ Việt Nam) | Hồi quy; FAIL thì tự tạo issue |
| Bấm Run workflow | Có tuỳ chọn tạo lại ảnh chuẩn SC11 |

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

- Backend dùng `mvn package` để tạo `renbo-bridal-backend-1.0.0.jar`. Frontend dùng `npm run build` để tạo `dist/`.
- Ghi kích thước và mã băm SHA-256 của sản phẩm build.
- Nguyên tắc **build một lần:** bước 4b kiểm thử trên đúng tệp này, không biên dịch lại.

### Bước 4 – Test (Kiểm thử)

- **4a – Kiểm thử đơn vị JUnit 5:** chạy `mvn test` với PostgreSQL và Redis dựng bằng service container.
- **4b – Kiểm thử tự động Playwright (UI + API):** chạy song song với 4a.
  - Khởi động tệp .jar của bước 3 và frontend.
  - Chạy 78 ca chức năng ở chế độ nhanh (87 lần thực thi, vì TC68 có 10 bộ dữ liệu).
  - Khởi động lại backend với cấu hình production rồi chạy 2 ca giới hạn tần suất (TC14, TC40).
  - Lưu báo cáo HTML, trace, ảnh và log làm artifact 30 ngày.

### Bước 5 – Report (Tổng hợp PASS/FAIL và gửi email)

- Luôn chạy, kể cả khi bước trước hỏng. Ghi bảng PASS/FAIL và thời gian từng bước lên trang lượt chạy, kèm thời gian toàn pipeline và tỷ lệ lượt hỏng trên nhánh.
- **Email:** gửi cho các địa chỉ trong secret `MAIL_TO`, tiêu đề dạng `[CI #60] PASS - main - 079890c` hoặc `[CI #61] FAIL - demo/loi-co-y - …`; nội dung có bảng các bước đã chạy (PASS/FAIL, thời gian), nhánh, commit, người kích hoạt và nút mở lượt chạy. Bước không chạy không được liệt kê; lượt bị huỷ tính là FAIL.
- Cần 3 secret: `MAIL_USERNAME` (Gmail gửi), `MAIL_PASSWORD` (mật khẩu ứng dụng Gmail), `MAIL_TO`. Thiếu secret thì bỏ qua bước gửi; lỗi SMTP không làm pipeline FAIL.
- **Báo động:** FAIL trên `main` hoặc ở lượt hằng đêm thì tự tạo issue kèm đường dẫn lượt chạy.
- **Theo dõi thư viện:** `.github/dependabot.yml` tự mở pull request cập nhật thư viện; mỗi pull request đó lại đi qua bước 1–4.

## 3. Lịch sử: phiên bản 8 bước (đợt 9, 05/12/2026)

Trước khi rút gọn, pipeline có thêm 3 bước Release (đóng image Docker, quét Trivy, đẩy GitHub Container Registry), Deploy (dựng staging tạm thời bằng Docker Compose, kiểm thử khói 9 ca) và Operate (production mô phỏng: probe, sao lưu và khôi phục CSDL, khởi động lại). Ngày 06/12/2026 (pull request #24), nhóm bỏ 3 bước này vì không có máy chủ triển khai thật, hai môi trường staging và production chỉ là mô phỏng trên máy chạy của GitHub. Các tệp `deploy/`, `Dockerfile.ci`, `.trivyignore` vẫn được giữ trong kho làm minh chứng.

Lượt #16 của phiên bản 8 bước đạt cả 8 bước trong 9 phút 47 giây: 38/38 ca JUnit, 87/87 lần thực thi Playwright và 2/2 ca @rate-limit, Trivy 0 lỗ hổng Cao/Nghiêm trọng có bản vá, kiểm thử khói 9/9, khôi phục CSDL khớp số bản ghi.

### Phát hiện từ pipeline và cách đã xử lý

Cột "Bước" theo số bước của phiên bản 8 bước (5 = Release, 6 = Deploy, 7 = Operate).

| Mã | Phát hiện | Bước | Mức độ | Xử lý | Trạng thái |
|---|---|---|---|---|---|
| KB-06 | Bộ kiểm thử dựng phiên qua API nhưng không ghi khoá `rb_current_user`, bị đưa về `/login` | 4b | Trung bình | Ghi khoá trong `fixtures/auth.setup.ts` và TC15 | Đóng (lượt #3, #4) |
| CF-04 | GHCR từ chối thẻ khi đẩy cả nhóm thẻ ngay sau lần tạo package đầu | 5 | Thấp | Manifest đơn, đẩy từng thẻ, thử lại 3 lần | Đóng (lượt #6) |
| CF-03 | Image frontend *unhealthy* vì HEALTHCHECK gọi `localhost` (IPv6 trước) | 6 | Thấp | Dùng `127.0.0.1`, thêm `listen [::]:80` | Đóng (lượt #7) |
| BUG-16 | `/actuator/health/liveness`, `/readiness` trả 401 | 7 | Trung bình | `permitAll` cho `/actuator/health/**`; thêm ST09; probe bắt buộc | Đóng (lượt #14) |
| SEC-01 | npm audit: 1 nghiêm trọng, 12 cao ở thư viện frontend | 2 | Cao | react-router-dom 7.18.7, vite 6.4.6, vite-plugin-pwa sang devDependencies; lock tạo lại bằng `lockfile.yml` | Đóng (lượt #12) |
| BUG-17 | Sau khi nâng React Router v7, quản trị viên nhập OTP đúng bị đưa về `/` thay vì `/admin` (TC12) | 4b | Cao | `useEffect` trong `Login.jsx` điều hướng theo vai trò | Đóng (lượt #13) |
| SEC-02 | Trivy: lỗ hổng trong image nền và thư viện Java | 5 | Cao | nginx:stable-alpine, `apk upgrade`; Spring Boot 3.5.16; ghi đè Tomcat 10.1.59, Netty 4.1.137.Final, Jackson 2.21.7, PostgreSQL JDBC 42.7.12; 2 CVE spring-webmvc (XsltView, SSE – backend không dùng) ghi vào `.trivyignore` đến 31/03/2027 | Đóng (lượt #16) |

Hai CVE trong `.trivyignore` (hạn 31/03/2027) chỉ còn ý nghĩa ghi chép vì pipeline không còn quét image; hướng xử lý lâu dài là nâng lên Spring Boot 4 (Spring Framework 7).

## 4. Cách sử dụng

- **Xem kết quả:** email PASS/FAIL, hoặc tab **Actions** → chọn lượt chạy. Bảng tóm tắt nằm ngay trên trang; artifact (báo cáo Playwright, JUnit, bảo mật mã nguồn) nằm cuối trang.
- **Chạy lại khi giao diện thay đổi có chủ đích:** bấm **Run workflow** và tick "tạo lại ảnh chuẩn", hoặc ghi `[tao-anh-chuan]` trong commit.
- **Bỏ qua CI cho commit chỉ sửa tài liệu:** ghi `[skip ci]` trong thông điệp commit.
- **Sửa `package.json` frontend qua giao diện web (không chạy được npm trên máy):** ghi `[cap-nhat-lock]` trong thông điệp commit. Workflow `lockfile.yml` tạo lại `package-lock.json` rồi tự commit; pipeline chính chạy ở commit kế tiếp.
- **Đổi người nhận email:** sửa secret `MAIL_TO` trong Settings → Secrets and variables → Actions.
