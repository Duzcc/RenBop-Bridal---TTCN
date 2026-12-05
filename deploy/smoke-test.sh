#!/usr/bin/env bash
# Kiểm thử khói (smoke test) sau triển khai – Renbop Bridal.
# Mục đích: trong vài giây xác nhận bản vừa triển khai "còn sống" và các luồng cốt lõi hoạt động,
# trước khi cho người dùng / bước sau tiếp nhận. Không thay thế bộ Playwright đầy đủ ở bước 4.
# Cách dùng: bash deploy/smoke-test.sh [API_URL] [WEB_URL]
# Kết quả: bảng Markdown ra stdout (và vào GITHUB_STEP_SUMMARY nếu có); mã thoát 1 nếu có ca hỏng.
set -u

API="${1:-http://localhost:8080}"
WEB="${2:-http://localhost:5173}"
ADMIN_EMAIL="${ADMIN_EMAIL:-admin@renbop.com}"
ADMIN_PASSWORD="${ADMIN_PASSWORD:-Admin2026!}"

pass=0
fail=0
rows=""

record() { # $1 = mã ca, $2 = mô tả, $3 = 0 đạt / khác 0 hỏng, $4 = ghi chú
  if [ "$3" -eq 0 ]; then
    pass=$((pass + 1)); rows+="| $1 | $2 | ✅ Pass | $4 |"$'\n'
  else
    fail=$((fail + 1)); rows+="| $1 | $2 | ❌ Fail | $4 |"$'\n'
  fi
}

code_of() { curl -s -o /dev/null -w '%{http_code}' "$@"; }

# ST01 – backend sống và các thành phần phụ thuộc (CSDL, Redis) đều UP
body=$(curl -s "$API/actuator/health")
echo "$body" | grep -q '"status":"UP"'; record ST01 "GET /actuator/health trả trạng thái UP" $? "$(echo "$body" | head -c 60)"

# ST02, ST03 – API công khai trả dữ liệu
c=$(code_of "$API/api/products"); [ "$c" = 200 ]; record ST02 "GET /api/products (công khai) trả 200" $? "HTTP $c"
c=$(code_of "$API/api/categories"); [ "$c" = 200 ]; record ST03 "GET /api/categories (công khai) trả 200" $? "HTTP $c"

# ST04 – đăng nhập tài khoản quản trị seed sẵn (trả access token hoặc yêu cầu OTP 2 lớp)
resp=$(curl -s -w '\n%{http_code}' -H 'Content-Type: application/json' \
  -d "{\"email\":\"$ADMIN_EMAIL\",\"password\":\"$ADMIN_PASSWORD\"}" "$API/api/auth/login")
c=$(echo "$resp" | tail -1)
[ "$c" = 200 ] && echo "$resp" | grep -qE '"(accessToken|tempToken)"'; record ST04 "POST /api/auth/login (quản trị) thành công" $? "HTTP $c"

# ST05 – phân quyền: API quản trị phải từ chối khi chưa đăng nhập
c=$(code_of "$API/api/admin/users"); [ "$c" = 401 ] || [ "$c" = 403 ]; record ST05 "GET /api/admin/users khi chưa đăng nhập bị từ chối" $? "HTTP $c (mong đợi 401/403)"

# ST06 – frontend phục vụ trang chủ
html=$(curl -s "$WEB/")
echo "$html" | grep -q 'id="root"'; record ST06 "Trang chủ frontend trả về khung ứng dụng React" $? "$WEB/"

# ST07 – định tuyến ứng dụng một trang: tải thẳng /admin vẫn trả index.html (không 404)
c=$(code_of "$WEB/admin"); [ "$c" = 200 ] && curl -s "$WEB/admin" | grep -q 'id="root"'; record ST07 "Tải thẳng /admin trả 200 (định tuyến SPA)" $? "HTTP $c"

# ST08 – bản build frontend trỏ đúng địa chỉ API của môi trường
js=$(echo "$html" | grep -oE '/assets/index-[^"]+\.js' | head -1)
curl -s "$WEB$js" | grep -q 'localhost:8080/api'; record ST08 "Bản build frontend gọi đúng API của môi trường" $? "${js:-không tìm thấy tệp JS}"
# ST09 – probe liveness, readiness mở cho bộ điều phối (Kubernetes, load balancer) mà không cần đăng nhập (BUG-16)
ok=0; for p in liveness readiness; do curl -s "$API/actuator/health/$p" | grep -q '"status":"UP"' || ok=1; done
record ST09 "GET /actuator/health/liveness, /readiness trả UP không cần đăng nhập" $ok "probe Kubernetes"

table="| Mã | Ca kiểm thử khói | Kết quả | Ghi chú |"$'\n'"|---|---|---|---|"$'\n'"$rows"
summary="**Smoke test: $pass/$((pass + fail)) đạt** – API: $API, Web: $WEB"
printf '%s\n\n%s\n' "$summary" "$table"
if [ -n "${GITHUB_STEP_SUMMARY:-}" ]; then printf '%s\n\n%s\n' "$summary" "$table" >> "$GITHUB_STEP_SUMMARY"; fi
[ "$fail" -eq 0 ]
