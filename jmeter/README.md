# Kiểm thử hiệu năng Renbop Bridal bằng JMeter (PT01–PT03)

Đo 3 API đọc dữ liệu: danh sách sản phẩm, chi tiết sản phẩm, danh mục.
Tiêu chí (BR14, requirements.md 2.1.2.a): thời gian phản hồi trung bình và p95 < 1500 ms, tỷ lệ lỗi < 1%.

## Cài đặt
```bash
brew install jmeter        # macOS; Windows: tải zip tại jmeter.apache.org
jmeter --version           # Apache JMeter 5.6.3
```

## Chạy thử bằng giao diện (kiểm tra kịch bản, không dùng để đo)
```bash
jmeter -Jusers=1 -Jduration=10 -t RenbopBridal-HieuNang.jmx
```
Bấm nút ▶ (Start), mở **Summary Report**: phải có PT01, PT02, PT03 với Error % = 0.

## Đo chính thức (dòng lệnh + dashboard HTML)
```bash
mkdir -p results
jmeter -n -t RenbopBridal-HieuNang.jmx \
  -Jusers=50 -Jrampup=30 -Jduration=180 -Jproduct_id=<id sản phẩm có thật> \
  -l results/perf-run01.jtl -e -o results/perf-run01-report
open results/perf-run01-report/index.html
```
Đọc bảng **Statistics** (Samples, Average, 90th pct, 95th pct, Max, Error %, Throughput) và điền vào mục 3.3.3 của báo cáo.
Thư mục `-o` phải chưa tồn tại hoặc rỗng; mỗi lượt chạy đặt tên mới (run02, run03…).

## Tham số
| Tham số | Mặc định | Ý nghĩa |
|---|---|---|
| `-Jhost`, `-Jport` | localhost, 8080 | Địa chỉ backend |
| `-Jusers` | 50 | Số người dùng ảo |
| `-Jrampup` | 30 | Số giây tăng dần đủ số người dùng |
| `-Jduration` | 180 | Thời lượng chạy (giây) |
| `-Jproduct_id` | 1 | Id sản phẩm cho PT02 |

## Lưu ý
Backend giới hạn 100 yêu cầu/phút cho mỗi máy khách. Kịch bản gán mỗi người dùng ảo một header
`X-Forwarded-For` riêng (10.50.0.<số thứ tự luồng>) để mô phỏng 50 máy khách khác nhau. Nếu backend
đã sửa lỗi BUG-01 (không còn tin header này), cần chạy JMeter phân tán trên nhiều máy.

## Cập nhật sau khi sửa BUG-01
Bản đã sửa chỉ tính giới hạn theo IP thật, nên header `X-Forwarded-For` trong kịch bản không còn tác dụng:
50 người dùng ảo từ một máy dùng chung hạn mức 100 yêu cầu/phút và phần lớn yêu cầu sẽ bị trả 429.
Trước khi đo, cần (1) đưa ngưỡng giới hạn ra cấu hình và nâng khi kiểm thử hiệu năng, hoặc
(2) chạy JMeter phân tán từ nhiều máy, mỗi máy dưới 100 yêu cầu/phút.
