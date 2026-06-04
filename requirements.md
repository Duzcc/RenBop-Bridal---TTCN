# Yêu Cầu Chức Năng Và Phi Chức Năng - Dự Án Renbop Bridal

Dưới đây là phần mô tả yêu cầu chức năng và phi chức năng được viết lại chi tiết, chuẩn hóa theo đúng các tính năng, vai trò (`CUSTOMER`, `STAFF`, `ADMIN`) và cấu trúc cơ sở dữ liệu thực tế trong dự án cửa hàng váy cưới **Renbop Bridal** của bạn.

---

## 2.1.1. Yêu cầu chức năng

### a. Chức năng cho khách hàng (Customer)
Hệ thống cửa hàng váy cưới trực tuyến Renbop Bridal được thiết kế nhằm tạo ra trải nghiệm mua sắm, thuê trang phục và đặt may đo cao cấp cho khách hàng. Hệ thống hỗ trợ khách hàng thực hiện các chức năng sau:
- **Đăng ký, đăng nhập, đăng xuất tài khoản:** Hỗ trợ đăng ký và đăng nhập bằng email, tích hợp tính năng bảo mật hai lớp (2FA) qua mã OTP và chức năng khôi phục mật khẩu an toàn qua token xác thực email (`password_reset_tokens`).
- **Quản lý thông tin hồ sơ và số đo cá nhân (`customer_measurements`):** Khách hàng có thể cập nhật thông tin cá nhân và lưu trữ nhiều phiên đo số đo cơ thể khác nhau (bao gồm các chỉ số: ngực, eo, mông, vai, chiều dài tay, giới tính và nhãn nhãn đo như "Đo thử lần 1", "Lần đo váy cưới chính").
- **Tìm kiếm, lọc và xem sản phẩm cưới:** Khách hàng dễ dàng tìm kiếm sản phẩm theo tên, danh mục sản phẩm (`categories` như Váy cưới dáng xòe, Vest chú rể, phụ kiện) và xem chi tiết sản phẩm mẫu (`products` gồm mô tả, giá gốc, giá bán khuyến mãi, bộ sưu tập ảnh sản phẩm).
- **Quản lý đơn hàng & giỏ hàng:** Cho phép khách hàng chọn các hình thức mua sắm phù hợp cho từng mặt hàng trong đơn hàng (`order_items`):
  * **Thuê đồ (`RENTAL`):** Chọn sản phẩm vật lý cụ thể trong kho và nhập khoảng thời gian thuê (ngày bắt đầu và ngày trả đồ).
  * **Mua đứt (`PURCHASE`):** Chọn sản phẩm có sẵn trong kho vật lý.
  * **May đo theo yêu cầu (`TAILORING`):** Đặt may mới sản phẩm theo số đo cá nhân của mình.
- **Thanh toán trực tuyến (`payments`):** Hỗ trợ đa dạng phương thức thanh toán trực tuyến bao gồm ví điện tử MoMo, thẻ tín dụng, chuyển khoản ngân hàng (tích hợp VNPay) hoặc thanh toán tiền mặt trực tiếp.
- **Theo dõi lịch thử váy (`fitting_sessions`):** Đối với các đơn hàng đặt may đo trang phục, khách hàng có thể theo dõi thời gian hẹn và trạng thái các buổi thử đồ trực tiếp tại cửa hàng để tinh chỉnh trang phục vừa vặn nhất.

### b. Chức năng cho nhân viên (Staff)
Hệ thống cung cấp bộ công cụ vận hành toàn diện giúp nhân viên cửa hàng xử lý nghiệp vụ nhanh chóng và ghi nhận đóng góp hiệu quả công việc:
- **Tiếp nhận và cập nhật trạng thái đơn hàng (`orders`):** Nhân viên tiếp nhận đơn hàng của khách hàng và cập nhật các trạng thái đơn (`PENDING` - Chờ xử lý, `IN_PROGRESS` - Đang thực hiện, `COMPLETED` - Hoàn thành, `CANCELLED` - Đã hủy).
- **Cập nhật số đo khách hàng:** Tạo mới hoặc cập nhật các chỉ số đo cơ thể của khách hàng sau khi đo trực tiếp tại cửa hàng.
- **Cập nhật tiến độ may đo (`tailoring_orders`):** Theo dõi sát sao quy trình may đo sản phẩm của khách hàng qua từng trạng thái (`MEASURED` - Đã đo, `CUTTING` - Đang cắt vải, `SEWING` - Đang may, `FITTING` - Đang thử dáng, `DONE` - Đã may xong).
- **Quản lý lịch hẹn thử đồ (`fitting_sessions`):** Lên lịch các buổi hẹn thử váy cho khách hàng đặt may đo, ghi chú nội dung điều chỉnh (nới rộng/bóp eo) và cập nhật trạng thái lịch hẹn (`SCHEDULED`, `COMPLETED`, `CANCELLED`).
- **Tiếp nhận trả đồ thuê (`returns`):** Kiểm tra tình trạng sản phẩm khi khách trả đồ thuê, ghi nhận ngày trả thực tế và tự động tính toán phí trả muộn (`late_fee`) nếu quá hạn.
- **Quản lý hư hại và lỗi hỏng sản phẩm (`damages`):** Biên bản ghi nhận khi sản phẩm trả bị lỗi hỏng hoặc mất mát, ghi rõ mô tả lỗi, mức độ nghiêm trọng (`MINOR`, `MODERATE`, `SEVERE`, `LOST`), tính phí sửa chữa phạt khách hàng (`repair_cost`) và trạng thái thu phí phạt.
- **Theo dõi thi đua & điểm thưởng (`staff_points`):** Nhân viên tự theo dõi điểm số thi đua cá nhân (tích lũy tuần, tháng), cấp bậc thi đua (`BRONZE`, `SILVER`, `GOLD`, `PLATINUM`) và xem bảng xếp hạng thi đua (Leaderboard) toàn bộ nhân viên để thúc đẩy hiệu suất làm việc.

### c. Chức năng cho quản trị viên (Admin)
Quản trị viên đóng vai trò kiểm soát hệ thống, quản lý dữ liệu, phân quyền bảo mật và phân tích tình hình kinh doanh:
- **Quản lý danh mục và kho sản phẩm:** Toàn quyền thêm, sửa, xóa danh mục (`categories`), sản phẩm mẫu (`products`) và quản lý chi tiết sản phẩm vật lý cụ thể trong kho (`product_items` quản lý theo SKU, size, màu sắc và cập nhật trạng thái kho: `AVAILABLE` - Có sẵn, `RENTED` - Đang cho thuê, `MAINTENANCE` - Bảo trì, `DAMAGED` - Bị hỏng, `SOLD` - Đã bán).
- **Quản lý tài khoản người dùng (`users`):** Xem danh sách toàn bộ người dùng, tìm kiếm nâng cao, tạo tài khoản nội bộ và phân quyền vai trò cụ thể (`ADMIN`, `STAFF`, `CUSTOMER`).
- **Quản lý giao dịch thanh toán:** Theo dõi danh sách và trạng thái toàn bộ các giao dịch thanh toán (`payments`), hỗ trợ kiểm tra đối chiếu mã tham chiếu giao dịch (`transaction_id`) và thống kê doanh thu cửa hàng.
- **Quản lý điểm thi đua:** Theo dõi lịch sử giao dịch điểm thi đua của nhân viên (`point_transactions`), thiết lập điểm thưởng cho các đầu việc hoàn thành.
- **Nhật ký hệ thống và hoàn tác dữ liệu (`audit_logs`):** Giám sát chi tiết mọi lịch sử thao tác dữ liệu nhạy cảm của nhân viên/admin (bao gồm IP, chi tiết hành động, giá trị trước và sau khi thay đổi). Admin có thể sử dụng tính năng hoàn tác (Undo/Revert) để khôi phục nhanh dữ liệu về trạng thái trước đó khi xảy ra sai sót.

---

## 2.1.2. Yêu cầu phi chức năng

### a. Hiệu suất (Performance)
- **Tốc độ phản hồi hệ thống:** Thời gian phản hồi của các API backend và tải trang hiển thị giao diện người dùng phải đảm bảo nhanh chóng (< 1.5 giây đối với các thao tác thông thường).
- **Khả năng xử lý đồng thời:** Hệ thống cần xử lý ổn định khi có số lượng lớn khách hàng truy cập đồng thời để xem sản phẩm mẫu, đặt lịch thử đồ hoặc thanh toán nhờ sự hỗ trợ cơ chế lưu cache dữ liệu từ bộ nhớ đệm Redis.
- **Khả năng mở rộng cao:** Thiết kế hệ thống dạng module hóa rõ ràng trên backend Spring Boot và đóng gói Container hóa (Docker) giúp dễ dàng nhân rộng, nâng cấp hạ tầng máy chủ trong tương lai.

### b. Bảo mật (Security)
- **Mã hóa mật khẩu và thông tin nhạy cảm:** Bắt buộc mã hóa một chiều mật khẩu người dùng bằng thuật toán băm BCrypt trước khi lưu trữ vào PostgreSQL. Sử dụng giao thức HTTPS để mã hóa dữ liệu truyền tải trên mạng.
- **Bảo mật xác thực đa lớp (JWT + 2FA):** Hệ thống sử dụng cơ chế xác thực dựa trên **JSON Web Token (JWT)** với 3 loại token riêng biệt:
  * **Access Token:** Được gửi kèm trong mỗi request API để xác minh danh tính người dùng, có thời gian sống ngắn nhằm giảm rủi ro bảo mật.
  * **Refresh Token:** Cho phép khách hàng tự động làm mới Access Token khi hết hạn mà không cần đăng nhập lại, nâng cao trải nghiệm sử dụng.
  * **Temp Token (2FA):** Khi tài khoản bật xác thực hai lớp, sau khi nhập đúng email/mật khẩu, hệ thống cấp một Temp Token tạm thời có hiệu lực **5 phút**. Người dùng phải nhập thêm mã OTP 6 chữ số gửi về email để đổi lấy cặp Access + Refresh Token thực sự. Ngoài ra, hệ thống hỗ trợ **khôi phục mật khẩu** qua token UUID an toàn có thời hạn 15 phút (`password_reset_tokens`).
- **Phân quyền chặt chẽ (RBAC):** Thiết lập cơ chế kiểm soát truy cập dựa trên vai trò, đảm bảo mỗi người dùng (`CUSTOMER`, `STAFF`, `ADMIN`) chỉ được phép truy cập và thực hiện đúng chức năng của mình.
- **Ghi nhật ký kiểm toán (Audit Logging):** Mọi hành động sửa, xóa dữ liệu quan trọng đều được ghi lại vết trong bảng `audit_logs` để tăng tính minh bạch và bảo mật.
- **Sao lưu dữ liệu định kỳ:** Cơ sở dữ liệu PostgreSQL trong Docker phải được thiết lập cơ chế tự động backup dữ liệu (dump file) định kỳ hàng ngày để phòng ngừa rủi ro mất mát dữ liệu.

### c. Khả năng sử dụng (Usability)
- **Giao diện đa thiết bị (Responsive Design):** Website (Frontend React) phải hiển thị tối ưu, sắc nét và hoạt động mượt mà trên tất cả các màn hình thiết bị từ Máy tính để bàn (Desktop), Máy tính bảng (Tablet) cho đến Điện thoại di động (Mobile).
- **Trải nghiệm thiết kế cao cấp:** Giao diện cần được thiết kế mang phong cách hiện đại, tinh tế và sang trọng phù hợp với ngành dịch vụ cưới hỏi, cấu trúc đặt lịch hẹn đo và thanh toán rõ ràng, trực quan.

### d. Độ tin cậy (Reliability)
- **Thời gian hoạt động liên tục (Uptime):** Hệ thống phải cam kết duy trì thời gian hoạt động ổn định tối thiểu 99.9%.
- **Khả năng phục hồi sau sự cố (Disaster Recovery):** Hệ thống có cơ chế tự kiểm tra sức khỏe dịch vụ (healthcheck) trong Docker Compose để tự động khởi động lại container bị lỗi và đảm bảo khả năng khôi phục hoạt động hoàn toàn từ bản sao lưu gần nhất trong vòng 1 giờ khi gặp lỗi nghiêm trọng.
