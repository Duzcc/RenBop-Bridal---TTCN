# Kiểm thử thủ công bằng Postman và kiểm thử tải bằng JMeter (đợt 6)

1. Terminal: `cd ~/Desktop/TTCN/renbop-bridal-e2e && bash scripts/thu-cong.sh`
   – khởi động backend (ngưỡng nới) và chạy JMeter, kết quả ở `evidence/thu-cong-postman-jmeter/`.
2. Postman: Import `Renbop_API_thu_cong.postman_collection.json` → Run collection (17 yêu cầu, 49 phép kiểm tra)
   → Export Results vào `evidence/thu-cong-postman-jmeter/`.
3. JMeter GUI (tuỳ chọn): File → Open `Renbop_tai_API.jmx` → Start; xem Summary Report / Aggregate Report.
