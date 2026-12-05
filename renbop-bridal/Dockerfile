# syntax=docker/dockerfile:1
# Image frontend dùng trong pipeline CI/CD (bước 5 – Release).
# Đóng gói thư mục dist/ đã build và kiểm thử ở bước 3–4 vào Nginx; không build lại.
FROM nginx:stable-alpine
# cập nhật gói hệ điều hành của image nền lên bản đã vá lỗ hổng (SEC-02)
RUN apk upgrade --no-cache

COPY <<'EOF' /etc/nginx/conf.d/default.conf
server {
    listen 80;
    listen [::]:80;
    server_name _;
    root /usr/share/nginx/html;

    # Ứng dụng một trang (React Router): mọi đường dẫn không phải tệp tĩnh trả về index.html
    location / {
        try_files $uri $uri/ /index.html;
    }

    # Tệp đã có mã băm trong tên: lưu bộ nhớ đệm lâu dài
    location /assets/ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # Service worker và index.html luôn lấy bản mới để người dùng nhận bản phát hành ngay
    location ~* (sw\.js|index\.html)$ {
        add_header Cache-Control "no-cache";
    }

    add_header X-Content-Type-Options nosniff always;
    add_header X-Frame-Options SAMEORIGIN always;
    add_header Referrer-Policy strict-origin-when-cross-origin always;
}
EOF

COPY dist/ /usr/share/nginx/html/
EXPOSE 80

# 127.0.0.1 thay cho localhost: trong Alpine, localhost phân giải ra IPv6 (::1) trước
HEALTHCHECK --interval=5s --timeout=3s --retries=10 CMD wget -qO- http://127.0.0.1/ >/dev/null || exit 1
