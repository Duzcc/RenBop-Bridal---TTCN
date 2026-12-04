#!/bin/bash
# ─────────────────────────────────────────────────────────────────────────────
# Lượt nhóm 4 – chạy lại trên macOS sau khi sửa KB-03, KB-04, BUG-15 (sửa lần 6):
#   cd ~/Documents/TTCN/renbop-bridal-e2e && bash scripts/run-mac-tiep.sh
# Bước 0 lưu lại kết quả dở dang của lượt 11c (Firefox + WebKit) nếu đã bị dừng bằng Ctrl+C.
# Chạy: 12a Chromium + API · 12b Google Chrome · 12c Firefox · 12d nhóm @rate-limit (backend production).
# WebKit (Safari) KHÔNG chạy: Playwright 1.64 cần bản WebKit mới hơn bản dành cho macOS 14
# (lỗi "Page.overrideSetting: Unknown setting: PushAPIEnabled" khi mở trang – MT-03).
# Minh chứng: ../evidence/run-12-macos/. Thời gian: khoảng 15–20 phút.
# ─────────────────────────────────────────────────────────────────────────────
E2E="$(cd "$(dirname "$0")/.." && pwd)"; ROOT="$(cd "$E2E/.." && pwd)"
BE="$ROOT/renbop-bridal-backend"; FE="$ROOT/renbop-bridal"
OUT="$ROOT/evidence/run-12-macos"; LOG="$OUT/run-mac.log"
PORT=5173; export BASE_URL="http://localhost:$PORT"
mkdir -p "$OUT"; : > "$LOG"
say() { echo "[$(date +%H:%M:%S)] $*" | tee -a "$LOG"; }
die() { say "DỪNG: $*"; exit 1; }

# 0. Lưu kết quả dở dang của lượt 11c (Firefox + WebKit) trước khi chạy lượt mới (lượt mới sẽ xoá các thư mục này)
OLD="$ROOT/evidence/run-11-macos/11c-firefox-webkit"
if [ ! -d "$OLD" ] && [ -d "$E2E/test-results" ]; then
  mkdir -p "$OLD"; cp -R "$E2E/results" "$E2E/test-results" "$E2E/playwright-report" "$OLD/" 2>/dev/null
  say "Đã lưu kết quả dở dang của lượt 11c vào $OLD"
fi
pkill -f "playwright test" 2>/dev/null

NODE_MAJOR=$(node -p 'process.versions.node.split(".")[0]' 2>/dev/null || echo 0)
[ "$NODE_MAJOR" -ge 20 ] || die "Cần Node.js ≥ 20 (đang là $(node -v 2>/dev/null)). Chạy: nvm use 22 rồi chạy lại."
java -version 2>&1 | grep -q 'version "2[1-9]' || die "Cần Java 21 (java -version)."
redis_ok() { redis-cli ping >/dev/null 2>&1 || nc -z localhost 6379 >/dev/null 2>&1 || (exec 3<>/dev/tcp/127.0.0.1/6379) 2>/dev/null; }
redis_ok || die "Redis chưa chạy ở cổng 6379. Bật container Redis trong Docker Desktop hoặc: brew services start redis"
say "macOS $(sw_vers -productVersion) $(uname -m) · Node $(node -v) · $(java -version 2>&1 | head -1)"

# 1. Bắt iCloud tải đủ tệp về máy (tránh lỗi MT-01: đọc tệp bị huỷ giữa chừng)
say "Tải đủ tệp dự án từ iCloud về máy…"
find "$ROOT" -type f -not -path '*/node_modules/*' -not -path '*/.git/*' -not -path '*/evidence/*' -print0 2>/dev/null | xargs -0 cat > /dev/null 2>>"$LOG"

# 2. Gói và trình duyệt
say "Cài gói npm và trình duyệt Playwright (Chromium, Firefox)…"
(cd "$E2E" && npm install --no-audit --no-fund >>"$LOG" 2>&1 && npx playwright install chromium firefox >>"$LOG" 2>&1) || die "Cài gói/trình duyệt lỗi – xem $LOG"
[ -d "$FE/node_modules" ] || (cd "$FE" && npm install --no-audit --no-fund >>"$LOG" 2>&1)

# 3. Build backend (mã đã áp sửa lần 1–4)
say "Build backend…"
(cd "$BE" && ./mvnw -q -DskipTests package >>"$LOG" 2>&1) || die "Build backend lỗi – xem $LOG"
JAR=$(ls "$BE"/target/*.jar | grep -v original | head -1)

start_backend() {  # $1 = relaxed | production
  lsof -ti tcp:8080 | xargs kill 2>/dev/null; sleep 3
  local extra=""; [ "$1" = relaxed ] && extra="-Dapp.rate-limit.auth-per-minute=1000 -Dapp.rate-limit.api-per-minute=1000"
  (cd "$BE" && CORS_ALLOWED_ORIGINS="http://localhost:$PORT" nohup java -Duser.timezone=Asia/Ho_Chi_Minh $extra -jar "$JAR" > "$OUT/backend-$1.log" 2>&1 &)
  for i in $(seq 1 90); do [ "$(curl -s -o /dev/null -w '%{http_code}' localhost:8080/actuator/health)" = "200" ] && { say "Backend sẵn sàng ($1)"; return 0; }; sleep 2; done
  die "Backend không lên – xem $OUT/backend-$1.log"
}
start_frontend() {
  lsof -ti tcp:$PORT | xargs kill 2>/dev/null; sleep 2
  (cd "$FE" && nohup npx vite --port $PORT --strictPort > "$OUT/frontend.log" 2>&1 &)
  for i in $(seq 1 60); do curl -s -o /dev/null "http://localhost:$PORT" && { say "Frontend sẵn sàng tại $BASE_URL"; return 0; }; sleep 1; done
  die "Frontend không lên – xem $OUT/frontend.log"
}
summary() {  # in ra Pass/Fail/Bỏ qua của results.json
  node -e "const s=require('$E2E/results/results.json').stats;console.log('đạt',s.expected,'· không đạt',s.unexpected,'· chập chờn',s.flaky,'· bỏ qua',s.skipped,'· thời gian',(s.duration/1000).toFixed(1)+' s')"
}
run() {  # $1 = tên lượt, $2 = nhãn môi trường, còn lại = tham số playwright (biến môi trường đặt trước khi gọi)
  local name=$1 label=$2; shift 2
  say "▶ $name: $label"
  (cd "$E2E" && rm -rf results test-results playwright-report && npx playwright test "$@" > "$OUT/$name.console.log" 2>&1); local code=$?
  mkdir -p "$OUT/$name"
  cp -R "$E2E/playwright-report" "$E2E/results" "$OUT/$name/" 2>/dev/null
  (cd "$E2E" && node scripts/dashboard.mjs --png --in results/results.json --out "$OUT/$name/dashboard.html" --env "macOS · $label" --title "Lượt nhóm 4 – $name" >>"$LOG" 2>&1)
  say "  kết quả: $(cd "$E2E" && summary) (mã thoát $code)"
}

start_frontend
start_backend relaxed
export RATE_PROFILE=relaxed EVIDENCE=failures
run 12a-chromium-api "Chromium (Playwright) + nhóm API" --update-snapshots=missing
export KEEP_ALLURE=1
export CHROME=1;        run 12b-google-chrome "Google Chrome" --project=e2e-chrome --update-snapshots=missing; unset CHROME
export CROSS_BROWSER=1; run 12c-firefox "Firefox" --project=e2e-firefox --update-snapshots=missing; unset CROSS_BROWSER
unset RATE_PROFILE
start_backend production
run 12d-rate-limit "Nhóm @rate-limit, backend cấu hình production" --grep @rate-limit

say "Sinh Allure Report gộp 4 lượt…"
(cd "$E2E" && node scripts/allure-report.mjs >>"$LOG" 2>&1 && cp -R allure-report "$OUT/allure-report") || say "  (bỏ qua Allure – cần Java, xem log)"
lsof -ti tcp:8080 | xargs kill 2>/dev/null
say "XONG. Minh chứng: $OUT  (báo cho Claude để đưa vào báo cáo)"
