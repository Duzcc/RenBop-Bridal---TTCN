#!/bin/bash
# ─────────────────────────────────────────────────────────────────────────────
# Chuẩn bị cho kiểm thử thủ công bằng Postman và chạy kiểm thử tải bằng JMeter:
#   cd ~/Documents/TTCN/renbop-bridal-e2e && bash scripts/thu-cong.sh [nhãn, ví dụ sau-sua-lan-5]
# 1) khởi động backend cấu hình ngưỡng nới (relaxed) ở cổng 8080 và ĐỂ CHẠY TIẾP cho Postman;
# 2) nếu có JMeter: chạy kiem-thu-thu-cong/Renbop_tai_API.jmx ở chế độ dòng lệnh, sinh báo cáo HTML.
# Kết quả: ../evidence/thu-cong-postman-jmeter/
# ─────────────────────────────────────────────────────────────────────────────
E2E="$(cd "$(dirname "$0")/.." && pwd)"; ROOT="$(cd "$E2E/.." && pwd)"
BE="$ROOT/renbop-bridal-backend"; TC="$ROOT/kiem-thu-thu-cong"
OUT="$ROOT/evidence/thu-cong-postman-jmeter"; mkdir -p "$OUT"
say() { echo "[$(date +%H:%M:%S)] $*" | tee -a "$OUT/thu-cong.log"; }
die() { say "DỪNG: $*"; exit 1; }

java -version 2>&1 | grep -q 'version "2[1-9]' || die "Cần Java 21 (java -version)."
redis_ok() { redis-cli ping >/dev/null 2>&1 || nc -z localhost 6379 >/dev/null 2>&1 || (exec 3<>/dev/tcp/127.0.0.1/6379) 2>/dev/null; }
redis_ok || say "Cảnh báo: không thấy Redis ở cổng 6379 – kiểm tra Redis (Docker hoặc brew services start redis)."

TAG=${1:-$(date +%H%M)}
say "Build backend (mã mới nhất, gồm các bản sửa)…"
(cd "$BE" && ./mvnw -q -DskipTests package >>"$OUT/thu-cong.log" 2>&1) || die "Build backend lỗi – xem $OUT/thu-cong.log"
JAR=$(ls "$BE"/target/*.jar | grep -v original | head -1)
lsof -ti tcp:8080 | xargs kill 2>/dev/null; sleep 3
say "Khởi động backend (relaxed)…"
(cd "$BE" && nohup java -Duser.timezone=Asia/Ho_Chi_Minh -Dapp.rate-limit.auth-per-minute=100000 -Dapp.rate-limit.api-per-minute=100000 -jar "$JAR" > "$OUT/backend-$TAG.log" 2>&1 &)
for i in $(seq 1 90); do [ "$(curl -s -o /dev/null -w '%{http_code}' localhost:8080/actuator/health)" = "200" ] && break; sleep 2; done
[ "$(curl -s -o /dev/null -w '%{http_code}' localhost:8080/actuator/health)" = "200" ] || die "Backend không lên – xem $OUT/backend-$TAG.log"
say "Backend sẵn sàng tại http://localhost:8080"

JM=$(command -v jmeter || ls /opt/homebrew/bin/jmeter /usr/local/bin/jmeter 2>/dev/null | head -1)
[ -z "$JM" ] && JM=$(find "$HOME" /Applications -maxdepth 4 -path '*bin/jmeter' -type f 2>/dev/null | head -1)
if [ -n "$JM" ]; then
  say "Chạy JMeter ($JM): 50 luồng × 10 vòng xem sản phẩm + 20 luồng × 5 vòng đăng nhập + 10 luồng × 3 vòng quản trị đăng nhập (gửi OTP)…"
  JTL="$OUT/jmeter-ket-qua-$TAG.jtl"; REP="$OUT/jmeter-bao-cao-$TAG"; rm -rf "$REP" "$JTL"
  "$JM" -n -t "$TC/Renbop_tai_API.jmx" -l "$JTL" -e -o "$REP" -j "$OUT/jmeter-$TAG.log" | tee -a "$OUT/thu-cong.log"
  say "Báo cáo JMeter: $REP/index.html"
else
  say "Không tìm thấy lệnh jmeter – mở Renbop_tai_API.jmx trong JMeter GUI và bấm Start."
fi
say "Backend vẫn chạy cho Postman. Dừng bằng: lsof -ti tcp:8080 | xargs kill"
