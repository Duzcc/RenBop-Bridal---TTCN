# Ôn tập buổi báo cáo BTL – Demo (0,5 đ) và vấn đáp (1,5 đ)

Bản cuối (sau đợt 8, báo cáo 225 trang). Mỗi người: **thuộc mục 1 (số liệu then chốt) + mục 2 (câu hỏi chung) + phần của mình**.

---

## 1. Số liệu then chốt – học thuộc

| Hạng mục | Con số |
|---|---|
| Hệ thống | Renbop Bridal: React 18 + Vite · Spring Boot 3.4 (Java 21) · PostgreSQL 16 · Redis |
| Căn cứ | **23 quy tắc nghiệp vụ** BR01–BR23 (viết *trước* khi chạy) |
| Thiết kế | **17 kịch bản** SC01–SC17 · **80 ca tự động** TC01–TC80 (37 API, 43 E2E) · 89 lần thực thi (TC68 chạy 10 bộ dữ liệu) |
| Bổ trợ | 36 ca đơn vị JUnit · 17 ca Postman (49 phép kiểm tra) · JMeter 1.630 yêu cầu |
| Quá trình | **8 đợt**, 7 bản sửa; chạy trên Linux và macOS; Chromium, Google Chrome, Firefox (WebKit bị chặn) |
| Lỗi | **15 lỗi hệ thống** BUG-01–15 (đều đã sửa, kiểm thử lại đạt) · 5 lỗi kịch bản KB-01–05 · 4 lỗi môi trường MT-01–04 · CF-01, CF-02, PERF-01, PERF-02 |
| Mức độ lỗi hệ thống | Nghiêm trọng 1 (BUG-02) · Cao 5 (01, 09, 10, 12, 13) · Trung bình 6 · Thấp 3 |
| Kết quả cuối | Linux 90/90 + 5/5 · macOS Chromium 90/90 · Firefox, Chrome: mọi ca chạy lại đạt · tỷ lệ đạt = Pass/(Pass+Fail) |
| Thời gian | Bộ v4 chế độ nhanh ~2–2,5 phút (trước ~12 phút, nhanh hơn 4,2 lần) |

### 7 bản sửa – sửa cái gì
| Lần | Đợt | Nội dung |
|---|---|---|
| 1 | 2 | BUG-01 (X-Forwarded-For giả), BUG-02 (giá máy khách gửi), BUG-07 (/actuator/health) |
| 2 | 4 | BUG-08 → BUG-14 (email hoa/thường, ngày thuê, chuyển trạng thái, lỗi máy chủ, đơn trùng, tên truy cập, tương phản) |
| 3 | 5 | KB-02, CF-01, CF-02, PERF-01 (tách mã, lint, test đơn vị) |
| 4 | 6 | BUG-03 (admin), BUG-04 (README), BUG-05 (quy tắc mật khẩu UI), BUG-06 (thông điệp OTP) |
| 5 | 7 | PERF-02: gửi email chạy nền (@EnableAsync + MailDispatcher @Async) |
| 6 | 8 | KB-03 (chặn Service Worker), KB-04 (cuộn trang trước khi quét), BUG-15 (màu chữ) |
| 7 | 8 | KB-05 (hiệu ứng rê chuột dải thông báo), gộp biến màu |

---

## 2. Câu hỏi chung (ai cũng phải trả lời)

1. **Hệ thống có đủ chức năng tối thiểu?** Đăng ký (SC01), đăng nhập + OTP (SC02), phân quyền 3 vai trò (SC03), thêm/sửa/xoá danh mục, sản phẩm (SC04, SC05), tìm kiếm/lọc (SC06), giỏ hàng – đặt hàng (SC07), cập nhật trạng thái đơn (SC08), báo cáo/xuất PDF (SC09).
2. **Vì sao Playwright?** Một công cụ cho cả UI và API; tự chờ (auto-wait) nên ít chập chờn; 3 nhân trình duyệt; trace, báo cáo HTML; chạy song song. Thí nghiệm so với Selenium: 51 → 40 dòng, 31 → 1 lệnh chờ thủ công.
3. **Kết quả mong đợi lấy ở đâu?** Từ BR viết trước khi chạy (README, requirements, ràng buộc trong DTO/Service). Ví dụ BR21 quy định thông điệp OTP – TC42 Fail ở lượt 9a là vì hệ thống *sai so với BR*, không phải ta chép thông điệp hệ thống.
4. **Một ca "đạt" chứng minh gì?** Chỉ chứng minh tình huống đó đúng trong môi trường đó. Ví dụ: 80 ca Playwright đều đạt nhưng Postman vẫn tìm ra PERF-02; TC57 đạt trên Chromium nhưng vẫn bỏ sót BUG-15 (KB-04).
5. **Lỗi hệ thống / kịch bản / môi trường khác nhau thế nào?** Hệ thống = Renbop sai (BUG). Kịch bản = bộ test sai (KB-01 tự vượt ngưỡng tần suất, KB-03 Service Worker, KB-04 quét khi khối còn ẩn, KB-05 axe tính sai). Môi trường = máy chạy (MT-01 iCloud, MT-03 WebKit trên macOS 14).
6. **Tỷ lệ đạt tính thế nào?** Pass/(Pass+Fail); Blocked, Not run báo riêng kèm lý do. Tách số ca và số lần thực thi.
7. **Lỗi nặng nhất?** BUG-02 (Nghiêm trọng): gửi giá 1.000 đ cho váy 6,8 triệu, backend lưu đơn theo giá máy khách – TC41 đối chiếu tổng tiền trong CSDL.
8. **Chạy lại thế nào?** README + mục 3.1.7: `npm install`, `npx playwright install`, bật backend/frontend, `npm run test:fast` + `npm run test:rate-limit`; hoặc một lệnh `bash scripts/run-mac.sh`. CSDL tạo mới mỗi lượt chính thức.
9. **Giới hạn?** WebKit chưa chạy (MT-03); OTP đọc từ CSDL (chưa có hộp thư thử); tải tối đa 50 người dùng trên máy xách tay; chưa có cổng thanh toán thật; chưa có số liệu thủ công – tự động.
10. **Sao không so sánh thủ công – tự động?** Đã chuẩn bị phiếu 12 ca cùng phạm vi nhưng chưa đo đầy đủ; đề dặn không đưa số liệu so sánh khi chưa thực hiện, nên báo cáo ghi rõ là chưa làm.

---

## 3. Kịch bản demo – `bash scripts/demo.sh`

**Chuẩn bị (trước giờ báo cáo 30 phút, trên máy mang đi):** Docker Desktop (PostgreSQL) + Redis đang chạy · `nvm use 22` · `cd ~/Desktop/TTCN/renbop-bridal-e2e` · chạy `bash scripts/demo.sh` một lần, chọn `q` để thoát (khởi động sẵn, cache build) · tắt thông báo, phóng chữ Terminal (⌘+), mở sẵn VS Code ở `renbop-bridal-e2e`.

Script dựng hệ thống rồi hiện menu `1) TV1 2) TV2 3) TV3 4) TV4 5) TV5 a) tất cả`. Mỗi phần dừng chờ **Enter** – người nói giải thích xong mới bấm. Báo cáo HTML của mỗi phần tự mở ở `http://localhost:9323`.

### Phần 1 – TV1 (≈ 2 phút)
| Màn hình | Nói gì |
|---|---|
| Chromium chạy chậm TC12 | "BR06: quản trị đăng nhập 2 bước. Bước 1 email + mật khẩu → API trả `requires2Fa` và `tempToken`, chưa có token. Test đọc mã OTP từ CSDL vì chưa có hộp thư thử, nhập vào, rồi **kiểm tra vào được /admin và có accessToken**." |
| Terminal: backend khởi động lại (production) | "BR05: tối đa 5 lần đăng nhập/phút. Phần lớn bộ test chạy với ngưỡng nới cho nhanh; 2 ca @rate-limit chạy riêng với ngưỡng thật – vì thế bộ v4 nhanh 4,2 lần mà không bỏ kiểm tra." |
| TC14, TC40 xanh | "TC14: lần thứ 6 nhận 429. TC40 là ca đã bắt BUG-01: đổi header X-Forwarded-For mỗi lần để giả IP khác – bản gốc cho qua, sau sửa lần 1 vẫn bị chặn." |

### Phần 2 – TV2 (≈ 2 phút)
| Màn hình | Nói gì |
|---|---|
| 10 dòng TC68 [01]–[10] | "Hướng dữ liệu: một hàm test, 10 bộ dữ liệu trong `data/register-cases.json` – chọn bằng phân vùng tương đương và giá trị biên: mật khẩu 7 ký tự (dưới biên) bị từ chối, 8 ký tự đạt, chỉ chữ, chỉ số, có khoảng trắng…" |
| TC46 xanh | "Phân quyền ở tầng API: khách hàng A dùng mã đơn của khách hàng B để xem và huỷ. Mong đợi HTTP 403 *và* đơn của B vẫn PENDING – từ chối mà dữ liệu vẫn bị đổi thì vẫn là lỗi." |
| `Tổng: 36 ca, 0 fail` | "Kiểm thử đơn vị JUnit + Mockito kiểm logic từng lớp, không cần CSDL, vài giây. Đã kiểm chứng bằng đột biến: gỡ 3 bản sửa → 14/32 ca báo lỗi, tức các ca thực sự bắt được lỗi." |

### Phần 3 – TV3 (≈ 2 phút)
| Màn hình | Nói gì |
|---|---|
| VS Code: `tests/e2e/sc11-visual.spec.ts`, `pages/LoginPage.ts` | "Page Object: locator và thao tác của mỗi trang gom vào một lớp; test chỉ gọi hàm nghiệp vụ. Dòng `expect(page).toHaveScreenshot(...)` là bước đối chiếu." |
| TC52 **đỏ** | "Cố ý làm hỏng phông chữ toàn trang (mô phỏng lỗi tải phông). So sánh ảnh báo lệch khoảng 2% (18.703 điểm ảnh, tỷ lệ 0,02), vượt ngưỡng 1% → không đạt." |
| Báo cáo HTML → TC52 → Image mismatch → kéo thanh Expected/Actual/Diff | "Vùng đỏ là chỗ khác ảnh chuẩn. Đây là cách SC11 bắt thay đổi giao diện ngoài ý muốn." |
| TC52, TC54 xanh | "Giao diện bình thường thì đạt. TC54 so sánh trang giỏ hàng trống; lượt 9a ca này từng Fail vì ảnh chuẩn lệch 1 px khi máy chạy dựng lại – đó là lỗi môi trường MT-02, không phải lỗi hệ thống." |

### Phần 4 – TV4 (≈ 3 phút)
| Màn hình | Nói gì |
|---|---|
| `npm run test:fast` đang chạy | "Đúng lệnh trong README. 78 ca + 3 ca chuẩn bị phiên đăng nhập, CSDL dùng chung, 1 luồng – vì chạy 2 luồng thì TC33 hỏng do 2 ca cùng sửa giỏ hàng của một tài khoản (thí nghiệm 2)." |
| Báo cáo: lọc TC41 → Steps | "TC41/BUG-02: gửi đơn với giá giả qua API rồi đọc đơn trong CSDL – tổng tiền phải theo giá trong CSDL." |
| TC33 | "Đúng ví dụ của đề: đổi số lượng thì kiểm tra cả số lượng hiển thị **và** thành tiền." |
| TC62 | "Giả lập mất mạng bằng `page.route` khi bấm đặt hàng: phải báo lỗi, không sinh đơn trùng – BUG-12." |

### Phần 5 – TV5 (≈ 3 phút)
| Màn hình | Nói gì |
|---|---|
| TC55 xanh | "TC55: axe-core quét WCAG 2.1 AA, đính kèm danh sách vi phạm. Nhờ SC12 tìm ra BUG-13, 14, 15 – và bài học KB-04: phải cuộn hết trang rồi mới quét." |
| TC75 xanh | "Bảng chuyển trạng thái đơn: CANCELLED → IN_PROGRESS là chuyển không hợp lệ. Mong đợi HTTP 400 *và* đọc lại đơn thì trạng thái vẫn CANCELLED. Bản gốc cho mở lại đơn đã huỷ – BUG-10." |
| VS Code: `.github/workflows/ci.yml` | "4 job: backend (JUnit, đóng gói .jar) và frontend (lint, build) chạy song song; đạt cả hai mới chạy e2e (test:fast rồi 2 ca @rate-limit với ngưỡng thật); nhánh main thì đóng gói bản phát hành." |
| Báo cáo Allure (nếu đã sinh) | "Allure gom kết quả nhiều lượt, có biểu đồ xu hướng và phân loại lỗi (môi trường → Blocked, kết quả sai → Fail)." |
| Báo cáo JMeter (tự mở) | "1.630 yêu cầu, lỗi 0%, ~80–108 yêu cầu/giây. Xem P95/P99 chứ không chỉ trung bình. Quản trị đăng nhập có gửi OTP: 96 ms sau sửa PERF-02 (trước 3 s)." |
| (nếu còn giờ) Postman → Run | "17 ca, 49 phép kiểm tra, có ngưỡng < 1 s – chính ngưỡng này lộ PERF-02 trên mạng thật." |

**Dự phòng nếu máy trục trặc:** mở `evidence/run-12-macos/12a-chromium-api/playwright-report/index.html` (90/90) và `evidence/thu-cong-postman-jmeter/jmeter-bao-cao-sau-sua-lan-5/index.html`; nói "đây là báo cáo của lượt chạy ngày 03/12".

---

## 4. Câu hỏi theo thành viên

### TV1 – Test lead (SC02, SC16; Chương I, Test Plan, Chương IV)
- **Phạm vi trong/ngoài?** Trong: 9 nhóm chức năng + phi chức năng (truy cập, so sánh ảnh, chịu lỗi mạng, hợp đồng API, tải). Ngoài: cổng thanh toán thật, gửi email thật, app di động Flutter.
- **Tiêu chí hoàn thành?** 100% ca đã chạy hoặc có lý do Blocked/Not run; lỗi Nghiêm trọng/Cao đóng hết; minh chứng lưu đủ – kiểm tra được bằng bảng kết quả.
- **KB-01?** Sau khi sửa BUG-01, chính bộ test đăng nhập quá 5 lần/phút → tự bị chặn. Sửa bằng giãn cách đăng nhập (paceAuthCalls), sau đó bộ v4 tách ngưỡng nới/ngưỡng thật.
- **BUG-06 / BR21?** OTP sai trả "Email hoặc mật khẩu không đúng", OTP hết hạn trả "Token không hợp lệ…" → thêm INVALID_OTP, OTP_EXPIRED.
- **Bảng quyết định (SC16)?** Điều kiện: email đúng/sai × mật khẩu đúng/sai × đã xác thực × bị khoá → mỗi cột một ca (TC69–TC72).

### TV2 – Thiết kế ca (SC01, SC03, SC15; mục 1.3, 2.2, 2.3; JUnit)
- **Phân vùng tương đương vs giá trị biên?** PVTĐ chia đầu vào thành lớp xử lý giống nhau, lấy 1 đại diện/lớp. Biên: chọn sát ranh giới (7/8 ký tự) vì lỗi hay nằm ở đó.
- **BUG-05 / TC80?** Giao diện chặn "camdao2026" (hợp lệ với API) nhưng cho lọt "Bridal^2026" → viết lại kiểm tra mật khẩu ở giao diện theo đúng quy tắc API (BR20).
- **BUG-08?** Đăng ký được email chỉ khác hoa/thường → chuẩn hoá email.
- **Đơn vị khác E2E?** Đơn vị: 1 lớp, giả lập phụ thuộc, mili-giây, chỉ ra đúng chỗ sai. E2E: cả hệ thống, chậm hơn, bắt lỗi tích hợp.
- **Kiểm chứng đột biến?** Cố ý gỡ bản sửa (đột biến) → nếu test đỏ thì test có giá trị; kết quả 14/32 ca báo lỗi.

### TV3 – Kỹ sư tự động hoá (SC04–SC06, SC11; Page Object; Selenium)
- **Fixture, storageState?** Ca setup đăng nhập 1 lần/vai trò, lưu phiên vào tệp; các ca sau dùng lại → nhanh, không lặp đăng nhập.
- **Web-first assertion?** `await expect(locator).toHaveText(...)` tự thử lại đến khi đúng hoặc hết giờ – không cần `sleep`.
- **actual()?** Ghi "Kết quả thực tế" vào báo cáo để đối chiếu với mong đợi.
- **MT-02?** Ảnh chuẩn TC54 lệch 1 px khi máy chạy dựng lại → lỗi môi trường, duyệt lại ảnh có chủ đích.
- **Thí nghiệm bảo trì?** Đổi giao diện → chỉ sửa Page Object, không sửa test.

### TV4 – Môi trường, chạy, kết quả (SC07–SC10, SC13; thống kê)
- **Khởi động?** Docker PostgreSQL + Redis → build backend → chạy jar với cấu hình ngưỡng → `npx vite` → `npm run test:fast`.
- **KB-03?** Service Worker (PWA, bật cả ở dev) đón điều hướng → `page.goto` bị huỷ; `page.route` cũng không chặn được yêu cầu qua Service Worker → `serviceWorkers: 'block'`. Sau đó Chromium nhanh gấp đôi (114 s so với 242 s).
- **Tỷ lệ đạt tính thế nào?** Pass / (Pass + Fail) của từng lượt; Blocked, Not run không vào mẫu số nhưng phải ghi lý do. Ví dụ lượt 4: 64 / (64 + 14) = 82,1%. Mỗi ca chỉ đếm một lần trong một lượt, số lần thực thi ghi riêng.
- **MT-01?** Thư mục dự án nằm trong iCloud, macOS giải phóng tsconfig.json lúc đang chạy → nhóm E2E không nạp được: 14 Blocked, 28 Not run ở lượt nhóm 2. Lỗi máy chạy, không phải lỗi hệ thống; tải đủ tệp rồi chạy lại ở lượt nhóm 3.
- **Thí nghiệm 2 (song song)?** 2 luồng nhanh hơn 14% nhưng TC33 hỏng vì hai ca cùng sửa giỏ hàng của customer1 → giữ 1 luồng; muốn song song phải cấp mỗi luồng một tài khoản.
- **MT-04?** Google Chrome cá nhân khởi động > 180 s ở 2 ca đầu → chạy lại đạt.

### TV5 – Phi chức năng, API, CI (SC12, SC14, SC17; Postman, JMeter, Allure, CI)
- **BUG-15 / KB-04 / KB-05?** Firefox tìm ra chữ 3,45:1 < 4,5:1. Chromium bỏ sót vì khối "hiện khi cuộn" còn opacity 0 lúc quét (KB-04) → cuộn hết trang rồi quét, tìm thêm 57 phần tử. KB-05: axe tính 4,31:1 khi rê chuột, tính tay 4,62:1 → dương tính giả.
- **Hợp đồng API (SC14)?** Ajv kiểm tra phản hồi theo JSON Schema – bắt đổi tên/thiếu trường mà kiểm tra mã HTTP không thấy.
- **BUG-10 / bảng chuyển trạng thái?** Liệt kê chuyển hợp lệ và không hợp lệ; TC73–TC78; một ca đơn vị tham số hoá đủ 16 cặp 4×4.
- **PERF-02?** Gửi email đồng bộ trong yêu cầu; SMTP mẫu từ chối sau 3–5 s. Linux chặn mạng ngoài nên thất bại ngay → không thấy chậm. Sửa lần 5: gửi nền; Postman 4.897 → 253 ms.
- **Đọc JMeter?** Thông lượng (yêu cầu/giây), lỗi %, trung bình bị kéo bởi vài yêu cầu chậm → xem P95/P99. Đăng nhập chậm nhất (~95 ms) vì BCrypt – đúng thiết kế.
- **MT-03?** WebKit cho macOS 14 cũ hơn bản Playwright 1.64 cần → không mở được trang; còn mở, ghi vào giới hạn; hướng xử lý: chạy trên macOS 15 hoặc CI Linux.
- **CI để làm gì?** Mỗi lần đẩy mã, máy sạch tự build và chạy toàn bộ bộ test, lỗi bị chặn trước khi gộp – tránh lỗi môi trường kiểu MT-01 và không phụ thuộc máy cá nhân.
- **Ưu/hạn chế Playwright gặp thật?** Ưu: 0 ca chập chờn qua các lượt, trace, báo cáo, 1 bộ mã chạy 3 trình duyệt. Hạn chế: phải dựng cả hệ thống; ảnh chuẩn phụ thuộc môi trường; WebKit phụ thuộc hệ điều hành; timeout 60 s làm lỗi môi trường kéo dài lượt chạy.

---

## 5. Câu hỏi "bẫy"
- *"Test này có kiểm tra gì không hay chỉ bấm?"* → mở mã, chỉ các dòng `expect` sau mỗi thao tác; nhắc kiểm chứng đột biến.
- *"Sao 15 lỗi mà vẫn nói hệ thống ổn?"* → không nói "không còn lỗi"; nói "các tình huống đã thiết kế đạt" + nêu giới hạn.
- *"Nhiều lượt quá, lượt nào là chính thức?"* → lượt 1–8, lượt nhóm (macOS), lượt 9–10 sau mỗi bản sửa; bảng "Các đợt và lượt chạy" ở 3.3.2.
- *"Sao đổi kết quả mong đợi của TC42?"* → mong đợi đổi theo BR21 (quy tắc làm rõ ở đợt 6), *không* theo hệ thống; lượt 9a ca này Fail trên mã cũ.
- *"Dùng AI làm bài?"* → trả lời trung thực theo quy định lớp; quan trọng là giải thích được mọi phần mình phụ trách.
