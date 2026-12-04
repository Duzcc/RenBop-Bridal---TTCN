#!/bin/bash
# ─────────────────────────────────────────────────────────────────────────────
# Đẩy code mới nhất lên GitHub trên nhánh riêng và mở Pull Request:
#   cd ~/Documents/TTCN/renbop-bridal-e2e && bash scripts/day-code.sh
# Đẩy: mã backend/frontend đã sửa (lần 1–7), bộ kiểm thử renbop-bridal-e2e, ban-sua-loi/, kiem-thu-thu-cong/,
#      báo cáo Word, phiếu chạy tay, tài liệu ôn tập.
# KHÔNG đẩy: evidence/ (≈ 480 MB), scratch/, "target 3/", .env.example (chứa mật khẩu, khoá thật),
#            và KHÔNG ghi nhận việc xoá thư mục renbop_bridal_app/ (để nguyên trên GitHub).
# ─────────────────────────────────────────────────────────────────────────────
set -e
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"; cd "$ROOT"
BRANCH=kiem-thu-btl
echo "▶ Thư mục: $ROOT"
git rev-parse --is-inside-work-tree >/dev/null

# 1. Bỏ qua các thứ không nên lên GitHub
add_ignore() { grep -qxF "$1" .gitignore 2>/dev/null || echo "$1" >> .gitignore; }
grep -q "BTL kiểm thử" .gitignore 2>/dev/null || printf '\n# BTL kiểm thử – minh chứng lớn, tệp tạm, cấu hình chứa khoá thật\n' >> .gitignore
for p in "evidence/" "scratch/" "target 3/" "**/target 3/" ".e2e-user-snapshot.tgz" ".local-changes.diff" "renbop-bridal-backend/.env.example" "**/.auth/"; do add_ignore "$p"; done

# 2. Nhánh riêng
if git show-ref --verify --quiet refs/heads/$BRANCH; then git switch $BRANCH; else git switch -c $BRANCH; fi

# 3. Chọn đúng phạm vi
git add .gitignore README.md
git add -A renbop-bridal-backend
git add -A renbop-bridal ':(exclude)renbop-bridal/dev-dist'
git add -A renbop-bridal-e2e
git add -A ban-sua-loi kiem-thu-thu-cong
git add BaoCao_BTL_KiemThu_RenbopBridal.docx Phieu_kiem_thu_thu_cong.xlsx CHUAN-BI-DEMO-VAN-DAP.md HUONG-DAN-HOAN-THIEN-BAO-CAO.md 2>/dev/null || true

# 4. Kiểm tra an toàn trước khi commit
if git diff --cached --name-only | grep -E '(^|/)\.env($|\.)|\.env\.example$|credentials|\.pem$|\.key$'; then
  echo "DỪNG: có tệp cấu hình bí mật trong danh sách commit (ở trên). Đã huỷ."; git reset -q; exit 1; fi
if git diff --cached | grep -qE 'mwpxavelhgpqoauc|X8qUpRPJMCb4fTzQ|62CXJE8FIO8XHEAWJBISSF2K867LUXDL'; then
  echo "DỪNG: phát hiện mật khẩu/khoá thật trong nội dung commit. Đã huỷ."; git reset -q; exit 1; fi
BIG=$(git diff --cached --name-only -z | xargs -0 -I{} sh -c '[ -f "{}" ] && [ $(stat -f%z "{}" 2>/dev/null || stat -c%s "{}") -gt 50000000 ] && echo "{}"' || true)
[ -z "$BIG" ] || { echo "DỪNG: tệp quá 50 MB: $BIG"; git reset -q; exit 1; }
echo "▶ Sẽ commit $(git diff --cached --name-only | wc -l | tr -d ' ') tệp:"; git diff --cached --stat | tail -3

# 5. Commit và đẩy
git commit -q -F - <<'MSG'
test: bộ kiểm thử Playwright và các bản sửa lỗi lần 1–7 (BTL Kiểm thử & ĐBCLPM)

- renbop-bridal-e2e: 80 ca tự động (37 API, 43 E2E), Page Object, fixtures, dashboard,
  Allure, script chạy một lệnh (run-mac.sh, run-mac-tiep.sh, run-mac-kiem-lai.sh, thu-cong.sh, demo.sh)
- Backend: sửa BUG-01..BUG-12, BUG-03..06 (sửa lần 4), PERF-02 gửi email chạy nền (sửa lần 5)
- Frontend: sửa BUG-05, BUG-13..15 (tên truy cập, tương phản màu), tối ưu tải trang
- kiem-thu-thu-cong: bộ Postman 17 ca, kế hoạch tải JMeter
- ban-sua-loi: các bản vá sua-lan-1..7.diff; báo cáo Word, tài liệu ôn demo – vấn đáp

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01QxdRY59Jt2mqQJLEq8gPdh
MSG
git push -u origin $BRANCH

# 6. Pull Request
URL="https://github.com/Duzcc/RenBop-Bridal---TTCN/compare/main...$BRANCH?expand=1"
if command -v gh >/dev/null 2>&1 && gh auth status >/dev/null 2>&1; then
  gh pr create --base main --head $BRANCH --title "Bộ kiểm thử Playwright và các bản sửa lỗi (BTL Kiểm thử)" --body "Bộ kiểm thử tự động 80 ca, Postman/JMeter, các bản sửa lỗi lần 1–7 và báo cáo BTL. Không gồm evidence/ (lưu trên máy).

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01QxdRY59Jt2mqQJLEq8gPdh" || echo "Mở PR tại: $URL"
else
  echo "▶ Mở trang này để tạo Pull Request: $URL"
fi
echo "XONG."
