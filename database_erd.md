# Sơ đồ Quan hệ Thực thể (ERD) - Dự án Renbop Bridal

Tài liệu này chứa sơ đồ quan hệ thực thể (ERD) được cập nhật chính xác 100% theo các thực thể Spring Boot JPA và các script Flyway migration hiện tại của dự án `renbop-bridal-backend`.

---

## 1. Biểu đồ Quan hệ (ERD - Mermaid Diagram)

```mermaid
erDiagram
    users {
        bigint id PK
        varchar email UK
        varchar password
        varchar full_name
        varchar phone
        varchar role "ADMIN, STAFF, CUSTOMER"
        boolean is_2fa_enabled
        varchar two_factor_code
        timestamp two_factor_expiry
        timestamp created_at
        timestamp updated_at
    }

    customer_measurements {
        bigint id PK
        bigint user_id FK "users.id"
        varchar label
        varchar gender "MALE, FEMALE"
        numeric bust "5,2"
        numeric waist "5,2"
        numeric hip "5,2"
        numeric shoulder "5,2"
        numeric arm_length "5,2"
        text note
        timestamp created_at
        timestamp updated_at
    }

    categories {
        bigint id PK
        varchar name
        varchar slug UK
        text description
        timestamp created_at
        timestamp updated_at
    }

    products {
        bigint id PK
        bigint category_id FK "categories.id"
        varchar name
        varchar slug UK
        text description
        numeric base_price "12,2"
        timestamp created_at
        timestamp updated_at
    }

    product_items {
        bigint id PK
        bigint product_id FK "products.id"
        varchar sku UK
        varchar size
        varchar color
        varchar status "AVAILABLE, RENTED, etc."
        timestamp created_at
        timestamp updated_at
    }

    orders {
        bigint id PK
        bigint customer_id FK "users.id"
        bigint staff_id FK "users.id"
        varchar order_type "RENTAL, TAILORING, PURCHASE"
        varchar status "PENDING, IN_PROGRESS, etc."
        numeric total_amount "12,2"
        text note
        timestamp created_at
        timestamp updated_at
    }

    order_items {
        bigint id PK
        bigint order_id FK "orders.id"
        bigint product_item_id FK "product_items.id (nullable)"
        numeric price "12,2"
        date rental_start_date
        date rental_end_date
        text notes
        timestamp created_at
        timestamp updated_at
    }

    tailoring_orders {
        bigint id PK
        bigint order_item_id FK "order_items.id (unique)"
        bigint measurement_id FK "customer_measurements.id"
        varchar status "MEASURED, CUTTING, etc."
        text notes
        date expected_completion_date
        timestamp created_at
        timestamp updated_at
    }

    fitting_sessions {
        bigint id PK
        bigint tailoring_order_id FK "tailoring_orders.id"
        bigint staff_id FK "users.id"
        timestamp fitting_date
        varchar status "SCHEDULED, COMPLETED, CANCELLED"
        text notes
        timestamp created_at
        timestamp updated_at
    }

    payments {
        bigint id PK
        bigint order_id FK "orders.id"
        varchar payment_method "CASH, CREDIT_CARD, etc."
        varchar status "PENDING, COMPLETED, etc."
        numeric amount "12,2"
        varchar transaction_id
        timestamp created_at
        timestamp updated_at
    }

    returns {
        bigint id PK
        bigint order_id FK "orders.id"
        bigint receiver_staff_id FK "users.id"
        timestamp return_date
        varchar status "ON_TIME, LATE"
        numeric late_fee "12,2"
        timestamp created_at
        timestamp updated_at
    }

    damages {
        bigint id PK
        bigint return_id FK "returns.id"
        bigint product_item_id FK "product_items.id"
        text description
        numeric repair_cost "12,2"
        boolean charged_to_customer
        varchar severity "MINOR, MODERATE, SEVERE, LOST"
        timestamp created_at
        timestamp updated_at
    }

    staff_points {
        bigint id PK
        bigint user_id FK "users.id (unique)"
        int total_points
        int weekly_points
        int monthly_points
        varchar level
        date week_start
        date month_start
        timestamp updated_at
    }

    point_transactions {
        bigint id PK
        bigint user_id FK "users.id"
        varchar action
        int points
        varchar description
        timestamp created_at
    }

    password_reset_tokens {
        bigint id PK
        bigint user_id FK "users.id"
        varchar token UK
        timestamp expiry_date
        timestamp created_at
        timestamp updated_at
    }

    audit_logs {
        bigint id PK
        bigint user_id FK "users.id (nullable)"
        varchar user_email
        varchar action
        varchar entity_name
        varchar entity_id
        text details
        text previous_value
        text new_value
        boolean is_reverted
        bigint reverted_by
        timestamp reverted_at
        timestamp created_at
    }

    %% Mối quan hệ giữa các bảng
    users ||--o{ customer_measurements : "sở hữu"
    users ||--o{ orders : "đặt hàng (khách hàng)"
    users ||--o{ orders : "phụ trách (nhân viên)"
    users ||--o{ fitting_sessions : "phụ trách thử đồ"
    users ||--o{ returns : "tiếp nhận trả đồ"
    users ||--o| password_reset_tokens : "yêu cầu reset"
    users ||--o| staff_points : "có điểm thi đua"
    users ||--o{ point_transactions : "biến động điểm"
    users ||--o{ audit_logs : "thực hiện hành động"

    categories ||--o{ products : "chứa"
    products ||--|{ product_items : "có các sản phẩm vật lý"
    
    orders ||--|{ order_items : "gồm các mặt hàng"
    orders ||--|{ payments : "được thanh toán bởi"
    orders ||--o{ returns : "có lượt trả đồ"
    
    product_items ||--o{ order_items : "được bán/thuê trong"
    product_items ||--o{ damages : "bị hỏng"
    
    order_items ||--o| tailoring_orders : "được yêu cầu may đo"
    customer_measurements ||--o{ tailoring_orders : "sử dụng số đo"
    
    tailoring_orders ||--o{ fitting_sessions : "có các buổi thử"
    returns ||--o{ damages : "ghi nhận lỗi hỏng"
```

---

## 2. Chi Tiết Các Bảng và Kiểu Dữ Liệu

### 2.1 Bảng `users` (Người dùng)
Lưu trữ thông tin của cả Khách hàng (Customers), Nhân viên (Staffs) và Quản trị viên (Admins).
*   `id` (BIGSERIAL, Primary Key): ID tự tăng.
*   `email` (VARCHAR(255), Unique, Not Null): Email đăng nhập.
*   `password` (VARCHAR(255), Not Null): Mật khẩu đã mã hóa.
*   `full_name` (VARCHAR(255), Not Null): Họ và tên đầy đủ.
*   `phone` (VARCHAR(20), Nullable): Số điện thoại liên hệ.
*   `role` (VARCHAR(20), Not Null, Default 'CUSTOMER'): Phân quyền người dùng (`ADMIN`, `STAFF`, `CUSTOMER`).
*   `is_2fa_enabled` (BOOLEAN, Not Null, Default FALSE): Kích hoạt xác thực 2 lớp.
*   `two_factor_code` (VARCHAR(6), Nullable): Mã OTP 2FA.
*   `two_factor_expiry` (TIMESTAMP, Nullable): Thời gian hết hạn của mã OTP.
*   `created_at` / `updated_at` (TIMESTAMP WITH TIME ZONE): Thời gian tạo/cập nhật.

### 2.2 Bảng `customer_measurements` (Số đo khách hàng)
*   `id` (BIGSERIAL, Primary Key): ID bản ghi số đo.
*   `user_id` (BIGINT, Foreign Key -> `users.id`, Cascade On Delete): Liên kết đến khách hàng.
*   `label` (VARCHAR(255), Nullable): Tên/Nhãn của phiên đo (Ví dụ: "Đo váy cưới chính", "Lần 1").
*   `gender` (VARCHAR(10), Not Null, Default 'FEMALE'): Giới tính phục vụ thiết kế (`MALE`, `FEMALE`).
*   `bust` (NUMERIC(5,2), Nullable): Vòng ngực.
*   `waist` (NUMERIC(5,2), Nullable): Vòng eo.
*   `hip` (NUMERIC(5,2), Nullable): Vòng mông.
*   `shoulder` (NUMERIC(5,2), Nullable): Rộng vai.
*   `arm_length` (NUMERIC(5,2), Nullable): Chiều dài cánh tay.
*   `note` (TEXT, Nullable): Ghi chú bổ sung.

### 2.3 Bảng `categories` (Danh mục sản phẩm)
*   `id` (BIGSERIAL, Primary Key)
*   `name` (VARCHAR(255), Not Null): Tên danh mục (ví dụ: Váy cưới dáng xòe, Vest chú rể).
*   `slug` (VARCHAR(255), Unique, Not Null): Đường dẫn thân thiện.
*   `description` (TEXT, Nullable): Mô tả danh mục.

### 2.4 Bảng `products` (Sản phẩm chung)
*   `id` (BIGSERIAL, Primary Key)
*   `category_id` (BIGINT, Foreign Key -> `categories.id`, Set Null On Delete)
*   `name` (VARCHAR(255), Not Null): Tên sản phẩm mẫu.
*   `slug` (VARCHAR(255), Unique, Not Null): Đường dẫn thân thiện sản phẩm.
*   `description` (TEXT, Nullable): Mô tả chi tiết.
*   `base_price` (NUMERIC(12,2), Not Null): Giá gốc/Giá gốc tham khảo.

### 2.5 Bảng `product_items` (Sản phẩm vật lý cụ thể)
Đại diện cho từng sản phẩm thực tế trong kho có size và màu sắc cụ thể.
*   `id` (BIGSERIAL, Primary Key)
*   `product_id` (BIGINT, Foreign Key -> `products.id`, Cascade On Delete)
*   `sku` (VARCHAR(100), Unique, Not Null): Mã định danh duy nhất (Mã vạch / Quản lý kho).
*   `size` (VARCHAR(20), Nullable): Kích cỡ (S, M, L, XL, v.v.).
*   `color` (VARCHAR(50), Nullable): Màu sắc.
*   `status` (VARCHAR(50), Not Null, Default 'AVAILABLE'): Trạng thái sản phẩm vật lý (`AVAILABLE`, `RENTED`, `MAINTENANCE`, `DAMAGED`, `SOLD`).

### 2.6 Bảng `orders` (Đơn hàng)
*   `id` (BIGSERIAL, Primary Key)
*   `customer_id` (BIGINT, Foreign Key -> `users.id`): Khách hàng thực hiện đơn.
*   `staff_id` (BIGINT, Foreign Key -> `users.id`): Nhân viên xử lý đơn.
*   `order_type` (VARCHAR(50), Not Null): Loại hình đơn (`RENTAL` - Thuê, `TAILORING` - May đo, `PURCHASE` - Mua đứt).
*   `status` (VARCHAR(50), Not Null, Default 'PENDING'): Trạng thái đơn (`PENDING`, `IN_PROGRESS`, `COMPLETED`, `CANCELLED`).
*   `total_amount` (NUMERIC(12,2), Not Null, Default 0): Tổng trị giá đơn hàng.
*   `note` (TEXT, Nullable): Ghi chú của khách hàng hoặc nhân viên.

### 2.7 Bảng `order_items` (Chi tiết đơn hàng)
*   `id` (BIGSERIAL, Primary Key)
*   `order_id` (BIGINT, Foreign Key -> `orders.id`, Cascade On Delete)
*   `product_item_id` (BIGINT, Foreign Key -> `product_items.id`, Set Null On Delete, Nullable): Có thể null đối với mặt hàng thiết kế mới đang chờ may đo (chưa có sẵn trong kho vật lý).
*   `price` (NUMERIC(12,2), Not Null): Giá của sản phẩm tại thời điểm mua/thuê.
*   `rental_start_date` / `rental_end_date` (DATE, Nullable): Ngày thuê và ngày trả (chỉ áp dụng cho `order_type = RENTAL`).
*   `notes` (TEXT, Nullable): Yêu cầu chỉnh sửa hoặc ghi chú riêng cho sản phẩm này.

### 2.8 Bảng `tailoring_orders` (Đơn may đo chi tiết)
*   `id` (BIGSERIAL, Primary Key)
*   `order_item_id` (BIGINT, Unique, Foreign Key -> `order_items.id`, Cascade On Delete): Liên kết 1-1 với dòng sản phẩm may đo trong đơn.
*   `measurement_id` (BIGINT, Foreign Key -> `customer_measurements.id`): Số đo áp dụng cho đợt may đo này.
*   `status` (VARCHAR(50), Not Null, Default 'MEASURED'): Tiến độ may đo (`MEASURED`, `CUTTING`, `SEWING`, `FITTING`, `DONE`).
*   `notes` (TEXT, Nullable): Yêu cầu kỹ thuật may đo.
*   `expected_completion_date` (DATE, Nullable): Hạn hoàn thành dự kiến.

### 2.9 Bảng `fitting_sessions` (Lịch hẹn thử đồ)
*   `id` (BIGSERIAL, Primary Key)
*   `tailoring_order_id` (BIGINT, Foreign Key -> `tailoring_orders.id`, Cascade On Delete): Buổi thử cho áo/váy may đo nào.
*   `staff_id` (BIGINT, Foreign Key -> `users.id`): Nhân viên phụ trách hướng dẫn thử đồ.
*   `fitting_date` (TIMESTAMP WITH TIME ZONE, Not Null): Thời gian hẹn thử đồ.
*   `status` (VARCHAR(50), Not Null, Default 'SCHEDULED'): Trạng thái lịch hẹn (`SCHEDULED`, `COMPLETED`, `CANCELLED`).
*   `notes` (TEXT, Nullable): Kết quả buổi thử đồ (chật/rộng hay cần sửa gì thêm).

### 2.10 Bảng `payments` (Lịch sử thanh toán)
*   `id` (BIGSERIAL, Primary Key)
*   `order_id` (BIGINT, Foreign Key -> `orders.id`, Cascade On Delete)
*   `payment_method` (VARCHAR(50), Not Null): Hình thức thanh toán (`CASH`, `BANK_TRANSFER`, `MOMO`, `CREDIT_CARD`).
*   `status` (VARCHAR(50), Not Null, Default 'PENDING'): Trạng thái giao dịch (`PENDING`, `COMPLETED`, `FAILED`, `REFUNDED`).
*   `amount` (NUMERIC(12,2), Not Null): Số tiền thanh toán.
*   `transaction_id` (VARCHAR(255), Nullable): Mã tham chiếu giao dịch cổng thanh toán.

### 2.11 Bảng `returns` (Phiếu trả đồ thuê)
*   `id` (BIGSERIAL, Primary Key)
*   `order_id` (BIGINT, Foreign Key -> `orders.id`, Cascade On Delete): Trả đồ thuộc đơn hàng nào.
*   `receiver_staff_id` (BIGINT, Foreign Key -> `users.id`): Nhân viên tiếp nhận kiểm tra.
*   `return_date` (TIMESTAMP WITH TIME ZONE, Not Null): Ngày thực tế trả đồ.
*   `status` (VARCHAR(50), Not Null, Default 'ON_TIME'): Tình trạng đúng hạn (`ON_TIME`, `LATE`).
*   `late_fee` (NUMERIC(12,2), Default 0): Tiền phạt trả muộn nếu có.

### 2.12 Bảng `damages` (Thông tin lỗi hỏng sản phẩm)
*   `id` (BIGSERIAL, Primary Key)
*   `return_id` (BIGINT, Foreign Key -> `returns.id`, Cascade On Delete): Lỗi phát hiện từ đợt trả đồ nào.
*   `product_item_id` (BIGINT, Foreign Key -> `product_items.id`): Sản phẩm vật lý cụ thể bị hỏng.
*   `description` (TEXT, Not Null): Chi tiết vị trí, mức độ hư hại.
*   `repair_cost` (NUMERIC(12,2), Not Null, Default 0): Phí sửa chữa/phục hồi sản phẩm.
*   `charged_to_customer` (BOOLEAN, Default TRUE): Có phạt và thu tiền khách hàng hay không.
*   `severity` (VARCHAR(50), Not Null, Default 'MINOR'): Mức độ hư hại (`MINOR` - Nhẹ, `MODERATE` - Vừa, `SEVERE` - Nặng, `LOST` - Mất đồ).

### 2.13 Bảng `staff_points` (Điểm số thi đua của nhân viên)
*   `id` (BIGSERIAL, Primary Key)
*   `user_id` (BIGINT, Unique, Foreign Key -> `users.id`): Nhân viên nhận điểm.
*   `total_points` (INT, Default 0): Tổng điểm tích lũy.
*   `weekly_points` (INT, Default 0): Điểm trong tuần hiện tại.
*   `monthly_points` (INT, Default 0): Điểm trong tháng hiện tại.
*   `level` (VARCHAR(20), Default 'BRONZE'): Cấp bậc thi đua (`BRONZE`, `SILVER`, `GOLD`, `PLATINUM`).
*   `week_start` / `month_start` (DATE): Thời điểm reset tuần/tháng.

### 2.14 Bảng `point_transactions` (Lịch sử giao dịch điểm)
*   `id` (BIGSERIAL, Primary Key)
*   `user_id` (BIGINT, Foreign Key -> `users.id`): Nhân viên.
*   `action` (VARCHAR(100), Not Null): Hành động đạt điểm (Ví dụ: "COMPLETED_ORDER", "RECEIVE_POSITIVE_FEEDBACK").
*   `points` (INT, Not Null): Số điểm được cộng/trừ.
*   `description` (VARCHAR(500)): Chi tiết sự kiện.

### 2.15 Bảng `password_reset_tokens` (Mã khôi phục mật khẩu)
*   `id` (BIGSERIAL, Primary Key)
*   `user_id` (BIGINT, Foreign Key -> `users.id`, Cascade On Delete)
*   `token` (VARCHAR(255), Unique, Not Null): Chuỗi UUID token.
*   `expiry_date` (TIMESTAMP WITH TIME ZONE, Not Null): Hạn sử dụng mã khôi phục.

### 2.16 Bảng `audit_logs` (Nhật ký kiểm toán hệ thống)
*   `id` (BIGSERIAL, Primary Key)
*   `user_id` (BIGINT, Nullable): Người thực hiện hành động.
*   `user_email` (VARCHAR(255)): Email người thực hiện (để đối chiếu nhanh).
*   `action` (VARCHAR(255), Not Null): Hành động (Ví dụ: `UPDATE_USER_ROLE`, `DELETE_ORDER`).
*   `entity_name` (VARCHAR(255)): Tên thực thể bị tác động.
*   `entity_id` (VARCHAR(255)): ID của thực thể bị tác động.
*   `details` (TEXT): Ghi chú mô tả hành động.
*   `previous_value` (TEXT, Nullable): Bản chụp JSON giá trị cũ trước khi sửa (Hỗ trợ Undo).
*   `new_value` (TEXT, Nullable): Bản chụp JSON giá trị mới sau khi sửa.
*   `ip_address` (VARCHAR(45)): Địa chỉ IP thực hiện.
*   `is_reverted` (BOOLEAN, Default FALSE): Đã được khôi phục/hoàn tác (Undo) hay chưa.
*   `reverted_by` (BIGINT, Nullable): Người thực hiện hoàn tác.
*   `reverted_at` (TIMESTAMP, Nullable): Thời điểm hoàn tác.
