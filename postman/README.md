# Kiểm thử thủ công API Renbop Bridal bằng Postman (MT01–MT12)

1. Mở Postman → **Import** → kéo thả 2 tệp trong thư mục này.
2. Chọn môi trường **Renbop Bridal - Local** (góc trên bên phải).
3. Bật hệ thống (backend cổng 8080). Nếu customer1 chưa xác thực email, chạy một lần
   `npx playwright test --project=setup` trong `renbop-bridal-e2e` (bộ test tự chuẩn bị tài khoản).
4. Chạy lần lượt từ **MT01** đến **MT05** bằng nút **Send**; xem tab **Test Results** (xanh = đạt, đỏ = không đạt).
5. Sau MT05: lấy OTP 6 chữ số trong log backend (dòng `[2FA OTP]`) hoặc cột `two_factor_code` của bảng `users`,
   điền vào biến `otp` của môi trường → chạy **MT06** đến **MT11**.
6. **MT12**: đặt biến `spoofCounter = 0`, bấm **Send** 6 lần liên tiếp trong vòng 1 phút.
7. Chạy request **Dọn dẹp**.
8. Mỗi ca chụp màn hình (request + phản hồi + Test Results), lưu thành `evidence/manual/MTxx.png`.

MT11 và MT12 tái hiện BUG-02 và BUG-01: nếu test đỏ, đó là lỗi của hệ thống – ghi kết quả thực tế và giữ ảnh làm minh chứng.
