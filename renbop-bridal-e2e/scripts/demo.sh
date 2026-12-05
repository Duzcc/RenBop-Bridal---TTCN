#!/bin/bash
# ─────────────────────────────────────────────────────────────────────────────
# Trình diễn trong buổi báo cáo BTL (mục 5 – Demo), theo bảng phân công trình bày trong báo cáo:
#   cd ~/Documents/TTCN/renbop-bridal-e2e && bash scripts/demo.sh        (menu chọn phần)
#   bash scripts/demo.sh all                                             (chạy lần lượt cả 5 phần)
# 1 TV1  TC12 quản trị đăng nhập qua OTP (có giao diện) · TC14, TC40 giới hạn tần suất (backend production)
# 2 TV2  TC68 hướng dữ liệu (10 bộ dữ liệu từ JSON) · TC46 khách hàng xem đơn của người khác · mvn test
# 3 TV3  TC52 so sánh ảnh: cố ý làm hỏng phông chữ → Fail + ảnh khác biệt, rồi chạy lại → Pass · TC54
# 4 TV4  npm run test:fast (78 ca) · mở báo cáo HTML, trace TC33, TC41, TC62
# 5 TV5  TC55 axe-core · TC75 không mở lại đơn đã huỷ · workflow CI, Allure · Postman, báo cáo JMeter
# Cần: Docker (PostgreSQL) và Redis đang chạy, Node.js ≥ 20 (nvm use 22), Java 21+.
# ─────────────────────────────────────────────────────────────────────────────
E2E="$(cd "$(dirname "$0")/.." && pwd)"; ROOT="$(cd "$E2E/.." && pwd)"
BE="$ROOT/renbop-bridal-backend"; FE="$ROOT/renbop-bridal"
OUT="$ROOT/evidence/demo"; mkdir -p "$OUT"; LOG="$OUT/demo.log"
PORT=5173; export BASE_URL="http://localhost:$PORT" EVIDENCE=failures
HEAD="--headed"; [ -n "$HEADLESS" ] && HEAD=""
SLOW=${DEMO_SLOWMO:-500}
say()   { echo; echo "═══ $* ═══" | tee -a "$LOG"; }
note()  { echo "    💬 $*"; }
die()   { echo "DỪNG: $*" | tee -a "$LOG"; exit 1; }
pause() { [ -n "$NOPAUSE" ] && return; read -r -p "    ↵ Enter để tiếp tục…" _; }
report() {  # $1 = tên phần: lưu báo cáo HTML và mở ở cổng 9323
  rm -rf "$OUT/$1"; cp -R "$E2E/playwright-report" "$OUT/$1" 2>/dev/null
  lsof -ti tcp:9323 | xargs kill 2>/dev/null
  [ -n "$HEADLESS" ] && return
  (cd "$E2E" && nohup npx playwright show-report "$OUT/$1" --port 9323 >/dev/null 2>&1 &)
  echo "    📄 Báo cáo HTML: http://localhost:9323 (đã mở trong trình duyệt)"
}
pw() { (cd "$E2E" && rm -rf test-results playwright-report results && npx playwright test "$@"); }

start_backend() {  # $1 = relaxed | production
  lsof -ti tcp:8080 | xargs kill 2>/dev/null; sleep 3
  local extra=""; [ "$1" = relaxed ] && extra="-Dapp.rate-limit.auth-per-minute=1000 -Dapp.rate-limit.api-per-minute=1000"
  (cd "$BE" && CORS_ALLOWED_ORIGINS="$BASE_URL" nohup java -Duser.timezone=Asia/Ho_Chi_Minh $extra -jar "$JAR" > "$OUT/backend-$1.log" 2>&1 &)
  for i in $(seq 1 90); do [ "$(curl -s -o /dev/null -w '%{http_code}' localhost:8080/actuator/health)" = "200" ] && { echo "    Backend sẵn sàng ($1)"; return 0; }; sleep 2; done
  die "Backend không lên – xem $OUT/backend-$1.log"
}
start_all() {
  say "Khởi động hệ thống"
  NODE_MAJOR=$(node -p 'process.versions.node.split(".")[0]' 2>/dev/null || echo 0)
  [ "$NODE_MAJOR" -ge 20 ] || die "Cần Node.js ≥ 20 (nvm use 22)."
  java -version 2>&1 | grep -q 'version "2[1-9]' || die "Cần Java 21+."
  [ -d "$E2E/node_modules" ] || (cd "$E2E" && npm install --no-audit --no-fund >>"$LOG" 2>&1 && npx playwright install chromium >>"$LOG" 2>&1)
  [ -d "$FE/node_modules" ] || (cd "$FE" && npm install --no-audit --no-fund >>"$LOG" 2>&1)
  (cd "$BE" && ./mvnw -q -DskipTests package >>"$LOG" 2>&1) || die "Build backend lỗi – xem $LOG"
  JAR=$(ls "$BE"/target/*.jar | grep -v original | head -1)
  lsof -ti tcp:$PORT | xargs kill 2>/dev/null
  (cd "$FE" && nohup npx vite --port $PORT --strictPort > "$OUT/frontend.log" 2>&1 &)
  start_backend relaxed
  for i in $(seq 1 30); do curl -s -o /dev/null "$BASE_URL" && break; sleep 1; done
  echo "    Frontend: $BASE_URL · Backend: http://localhost:8080"
}

part1() {
  say "TV1 – Đăng nhập quản trị qua OTP (TC12) và giới hạn tần suất (TC14, TC40)"
  note "BR06: quản trị đăng nhập 2 bước; mã OTP 6 số, hết hạn 5 phút. Test đọc OTP từ CSDL (chưa có hộp thư thử)."
  note "Xem: sau khi nhập OTP, test kiểm tra vào được /admin VÀ có accessToken; OTP sai ở TC13."
  RATE_PROFILE=relaxed DEMO_SLOWMO=$SLOW pw --project=e2e-chromium $HEAD -g "TC12 "
  pause
  note "BR05: tối đa 5 lần đăng nhập/phút/IP. Khởi động lại backend với cấu hình production (ngưỡng thật)…"
  start_backend production
  note "TC14: lần thứ 6 phải nhận HTTP 429. TC40 (BUG-01): đổi header X-Forwarded-For giả vẫn bị chặn."
  pw --grep @rate-limit --reporter=list
  report tv1-rate-limit
  start_backend relaxed
  pause
}
part2() {
  say "TV2 – Thiết kế ca: hướng dữ liệu (TC68), phân quyền (TC46), kiểm thử đơn vị"
  note "TC68: một hàm test chạy 10 bộ dữ liệu trong data/register-cases.json (biên 7/8 ký tự, thiếu chữ số, khoảng trắng…)."
  RATE_PROFILE=relaxed pw --project=api -g "TC68 " --reporter=list
  pause
  note "TC46: khách hàng A dùng mã đơn của khách hàng B để xem/huỷ – mong đợi HTTP 403 và đơn của B vẫn PENDING."
  RATE_PROFILE=relaxed pw --project=api -g "TC46 " --reporter=list
  report tv2-ca-tieu-bieu
  pause
  note "Kiểm thử đơn vị JUnit + Mockito: 38 ca, không cần CSDL (gồm ca cho BUG-06, PERF-02, 4 ca mã lỗi 405/400/415 – sửa lần 9)."
  (cd "$BE" && ./mvnw -q test 2>&1 | grep -E "Tests run:|BUILD|ERROR" | tail -4; ls target/surefire-reports/*.txt 2>/dev/null | xargs cat 2>/dev/null | grep "Tests run" | awk -F'[ ,]+' '{s+=$3; f+=$5; e+=$7} END {print "    Tổng: " s " ca, " f " fail, " e " error"}')
  pause
}
part3() {
  say "TV3 – Cấu trúc bộ test: so sánh ảnh giao diện (TC52, TC54)"
  note "Mở song song tests/e2e/sc11-visual.spec.ts và pages/LoginPage.ts để chỉ Page Object và dòng expect(...).toHaveScreenshot."
  note "Lần 1: cố ý làm hỏng phông chữ toàn trang (DEMO_BREAK_UI=1, mô phỏng lỗi tải phông) → so sánh ảnh phải KHÔNG ĐẠT."
  DEMO_BREAK_UI=1 RATE_PROFILE=relaxed DEMO_SLOWMO=$SLOW pw --project=e2e-chromium $HEAD -g "TC52 "
  report tv3-anh-khac-biet
  note "Trong báo cáo HTML: bấm TC52 → Image mismatch → kéo thanh so sánh Expected / Actual / Diff (vùng đỏ là chỗ thay đổi)."
  pause
  note "Lần 2: giao diện bình thường → TC52 ĐẠT; TC54 so sánh trang giỏ hàng trống với ảnh chuẩn."
  RATE_PROFILE=relaxed DEMO_SLOWMO=$SLOW pw --project=e2e-chromium $HEAD -g "TC52 |TC54 "
  report tv3-anh-dat
  pause
}
part4() {
  say "TV4 – Chạy toàn bộ bộ kiểm thử (78 ca, chế độ nhanh) và đọc báo cáo"
  note "Lệnh giống hệt khi chấm: npm run test:fast (khoảng 2–3 phút). Trong lúc chạy, giải thích cấu hình, môi trường, cách tính tỷ lệ đạt."
  (cd "$E2E" && rm -rf test-results playwright-report results && npm run test:fast)
  report tv4-toan-bo
  note "Trong báo cáo: lọc 'TC41' → Steps (đối chiếu tổng tiền với giá trong CSDL – BUG-02); 'TC33' → kiểm tra số lượng VÀ thành tiền; 'TC62' → giả lập mất mạng."
  note "Trace: bấm một ca → tab Trace (nếu có) hoặc xem ảnh, 'Kết quả thực tế' trong Annotations."
  pause
}
part5() {
  say "TV5 – Khả năng truy cập (TC55), chuyển trạng thái đơn (TC75), CI và kiểm thử API thủ công, tải"
  note "TC55: axe-core quét WCAG 2.1 AA trang đăng nhập; mong đợi 0 vi phạm mức critical/serious, danh sách vi phạm đính kèm (JSON)."
  RATE_PROFILE=relaxed DEMO_SLOWMO=$SLOW pw --project=e2e-chromium $HEAD -g "TC55 "
  pause
  note "TC75 (BUG-10): đơn đã huỷ KHÔNG được chuyển sang IN_PROGRESS – mong đợi HTTP 400 và đọc lại đơn thì trạng thái vẫn CANCELLED."
  RATE_PROFILE=relaxed pw --project=api -g "TC75 " --reporter=list
  report tv5-ca-tieu-bieu
  pause
  note "CI: mở $ROOT/.github/workflows/ci.yml – 4 job: backend (JUnit, .jar) → frontend (lint, build) → e2e (test:fast + @rate-limit) → release."
  [ -d "$E2E/allure-report" ] && { note "Báo cáo Allure của lần chạy gần nhất:"; [ -z "$HEADLESS" ] && (cd "$E2E" && nohup npm run allure:open >/dev/null 2>&1 &); }
  J=$(ls -d "$ROOT"/evidence/thu-cong-postman-jmeter/jmeter-bao-cao-sau-sua-lan-5 2>/dev/null)
  [ -n "$J" ] && { note "Báo cáo JMeter lượt 2 (1.630 yêu cầu, lỗi 0%):"; [ -z "$HEADLESS" ] && open "$J/index.html"; }
  note "Postman: mở collection 'Renbop Bridal – Kiểm thử API thủ công' → Run → 17 ca, 49 phép kiểm tra."
  pause
}

start_all
choice=$1
while true; do
  if [ -z "$choice" ]; then
    echo; echo "Chọn phần trình diễn: 1) TV1  2) TV2  3) TV3  4) TV4  5) TV5  a) tất cả  q) thoát"
    read -r -p "> " choice
  fi
  case "$choice" in
    1) part1 ;; 2) part2 ;; 3) part3 ;; 4) part4 ;; 5) part5 ;;
    a|all) part1; part2; part3; part4; part5 ;;
    q|"") break ;;
    *) echo "Không hiểu lựa chọn: $choice" ;;
  esac
  [ -n "$1" ] && break
  choice=""
done
say "Kết thúc. Báo cáo của từng phần: $OUT/"
