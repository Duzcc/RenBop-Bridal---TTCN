# Sửa lần 8 – xử lý triệt để các vấn đề còn mở, nâng cảnh báo thành cổng chặn

Nhánh `ci-setup`, 05/12/2026. Lượt xác nhận cuối: **CI #16** (commit 3ce84f8) – đạt cả 8 bước, 0 cảnh báo.

| Mã | Vấn đề | Cách sửa | Kiểm chứng |
|---|---|---|---|
| BUG-16 | Probe `/actuator/health/liveness`, `/readiness` trả 401 | `SecurityConfig`: `permitAll` cho `/actuator/health/**` | ST09 Pass; bước 7 probe bắt buộc HTTP 200 (lượt #14–#16) |
| SEC-01 | Thư viện frontend: 1 lỗ hổng nghiêm trọng, 12 cao | react-router-dom 7.18.7, vite 6.4.6, @vitejs/plugin-react 4.7.0; vite-plugin-pwa sang devDependencies; lock tạo lại bằng `lockfile.yml` | npm audit 0 lỗ hổng (lượt #12–#16) |
| BUG-17 | Hồi quy do nâng React Router v7: quản trị viên nhập OTP đúng bị đưa về `/` (TC12 Fail ở lượt #12) | `Login.jsx`: `useEffect` điều hướng theo vai trò | 87/87 + 2/2 (lượt #13–#16) |
| SEC-02 | Lỗ hổng trong image nền và thư viện Java | nginx:stable-alpine + `apk upgrade`; JRE alpine + `apk upgrade`; Spring Boot 3.5.16, springdoc 2.8.13; ghi đè Tomcat 10.1.59, Netty 4.1.137.Final, Jackson 2.21.7, PostgreSQL JDBC 42.7.12 | Trivy 0 lỗ hổng Cao, Nghiêm trọng có bản vá ở cả 2 image (lượt #16) |
| — | 2 CVE spring-webmvc (CVE-2026-47884 XsltView, CVE-2026-47890 SSE) chỉ vá ở Spring Framework 7 | Backend chỉ có REST API trả JSON, không dùng XsltView, SSE: ghi vào `.trivyignore` đến 31/03/2027 | Hiện trong bảng tóm tắt bước 5 |
| LINT | 17 cảnh báo ESLint | Ghi lý do bỏ qua có chủ đích tại từng dòng | ESLint `--max-warnings 0` |

Cổng chặn mới: ESLint có cảnh báo; npm audit từ mức Cao; gitleaks phát hiện bí mật hoặc không chạy được; Trivy còn lỗ hổng Cao, Nghiêm trọng đã có bản vá; probe không trả HTTP 200; smoke test 9 ca.
