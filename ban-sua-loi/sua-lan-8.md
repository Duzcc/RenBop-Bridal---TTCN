# Sửa lần 8 – xử lý triệt để các vấn đề còn mở

| Mã | Vấn đề | Cách sửa | Kiểm chứng trong CI |
|---|---|---|---|
| BUG-16 | Probe /actuator/health/liveness, /readiness trả 401 | SecurityConfig: permitAll cho /actuator/health/** | Smoke ST09; bước 7 probe bắt buộc HTTP 200 |
| SEC-01 | Thư viện có lỗ hổng đã có bản vá | Spring Boot 3.4.4 → 3.5.16, springdoc 2.8.13; react-router-dom 7.18.7, vite 6.4.6; vite-plugin-pwa chuyển sang devDependencies | npm audit chặn mức Cao trở lên |
| SEC-02 | Gói hệ điều hành của image nền lỗi thời | nginx:stable-alpine + apk upgrade; temurin 21 jre alpine + apk upgrade | Trivy chặn lỗ hổng Nghiêm trọng đã có bản vá |
| LINT | 17 cảnh báo ESLint | Ghi rõ lý do bỏ qua có chủ đích tại từng dòng | ESLint --max-warnings 0 |

Lockfile frontend được workflow `lockfile.yml` tạo lại tự động.
