#!/usr/bin/env bash
# Chạy Maven trong CI; thử lại tối đa 3 lần CHỈ khi lỗi là tải thư viện (mạng tới Maven Central chập chờn).
# Ca kiểm thử hỏng hoặc lỗi biên dịch thì dừng ngay, không thử lại, để không che giấu lỗi thật.
# Cách dùng (trong thư mục có pom.xml): bash ../.github/scripts/mvn-retry.sh -B test
set -o pipefail
log="${RUNNER_TEMP:-/tmp}/mvn-$$.log"
for i in 1 2 3; do
  mvn "$@" 2>&1 | tee "$log" && exit 0
  if ! grep -qE 'Could not transfer artifact|Failed to (collect dependencies|read artifact descriptor)|Could not resolve dependencies|Connection (reset|refused|timed out)|Read timed out' "$log"; then
    exit 1
  fi
  if [ "$i" = 3 ]; then
    echo "::error::Maven không tải được thư viện sau 3 lần thử – kiểm tra kết nối tới Maven Central"
    exit 1
  fi
  echo "::notice::Lỗi mạng khi Maven tải thư viện – thử lại lần $((i + 1)) sau 20 giây"
  sleep 20
done
