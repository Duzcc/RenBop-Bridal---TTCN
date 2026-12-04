#!/bin/bash
# ─────────────────────────────────────────────────────────────────────────────
# Lượt nhóm 5 – kiểm tra lại ngắn (khoảng 3–5 phút) trên macOS sau sửa lần 7:
#   cd ~/Documents/TTCN/renbop-bridal-e2e && bash scripts/run-mac-kiem-lai.sh
# 13a: Firefox – SC11 + SC12 (so sánh ảnh, khả năng truy cập; TC58 không đạt ở lượt 12c)
# 13b: Google Chrome – TC01, TC80 (lượt 12b bị chặn do Chrome khởi động quá 180 s)
# 13c: Chromium – SC11 + SC12. Minh chứng: ../evidence/run-13-macos-kiem-lai/
# ─────────────────────────────────────────────────────────────────────────────
E2E="$(cd "$(dirname "$0")/.." && pwd)"; ROOT="$(cd "$E2E/.." && pwd)"
BE="$ROOT/renbop-bridal-backend"; FE="$ROOT/renbop-bridal"
OUT="$ROOT/evidence/run-13-macos-kiem-lai"; LOG="$OUT/run-mac.log"
PORT=5173; export BASE_URL="http://localhost:$PORT"
mkdir -p "$OUT"; : > "$LOG"
say() { echo "[$(date +%H:%M:%S)] $*" | tee -a "$LOG"; }
die() { say "DỪNG: $*"; exit 1; }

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
[ -n "$(ls "$BE"/target/*.jar 2>/dev/null)" ] || (cd "$BE" && ./mvnw -q -DskipTests package >>"$LOG" 2>&1) || die "Build backend lỗi – xem $LOG"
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
  (cd "$E2E" && node scripts/dashboard.mjs --png --in results/results.json --out "$OUT/$name/dashboard.html" --env "macOS · $label" --title "Lượt nhóm 5 – $name" >>"$LOG" 2>&1)
  say "  kết quả: $(cd "$E2E" && summary) (mã thoát $code)"
}

start_frontend
start_backend relaxed
export RATE_PROFILE=relaxed EVIDENCE=failures
export CROSS_BROWSER=1; run 13a-firefox-a11y "Firefox – SC11, SC12" --project=e2e-firefox -g "@SC11|@SC12" --update-snapshots=missing; unset CROSS_BROWSER
export CHROME=1;        run 13b-google-chrome "Google Chrome – TC01, TC80" --project=e2e-chrome -g "TC01 |TC80 "; unset CHROME
run 13c-chromium-a11y "Chromium – SC11, SC12" --project=e2e-chromium -g "@SC11|@SC12"
lsof -ti tcp:8080 | xargs kill 2>/dev/null
say "XONG. Minh chứng: $OUT  (báo cho Claude để đưa vào báo cáo)"
