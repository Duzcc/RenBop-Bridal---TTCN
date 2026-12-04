# Những việc nhóm cần tự làm để hoàn thiện báo cáo

Báo cáo `BaoCao_BTL_KiemThu_RenbopBridal.docx` (181 trang) đã đủ nội dung theo hướng dẫn chấm, phần 1–4. Danh sách dưới đây là những việc chỉ nhóm làm được. Mục A là **bắt buộc**. Mục B, C giúp tăng điểm: làm xong thì gửi minh chứng để cập nhật vào báo cáo.

---

## A. Bắt buộc trước khi nộp

### A1. Điền thông tin nhóm (dùng Find & Replace – Ctrl+H trong Word)

| Tìm | Thay bằng | Số chỗ | Vị trí |
|---|---|---|---|
| `[Họ tên giảng viên]` | Họ tên giảng viên (vd. ThS. …) | 2 | Bìa chính (bảng thông tin), bìa phụ |
| `[Mã lớp học phần]` | Mã lớp học phần | 1 | Bìa chính |
| `[Số nhóm]` | Số nhóm, ví dụ 05 | 1 | Bìa chính |
| `[Họ tên]`, `[MSV]` | Thông tin của từng người | 4 dòng mỗi bảng | Bìa phụ (bảng sinh viên), bảng "Mức độ đóng góp" (cuối phần nội dung, trước Tài liệu tham khảo) |
| `[Thành viên 1]` … `[Thành viên 4]` | Họ tên | Mỗi tên 2 chỗ | Bảng 2.1.6 Phân công, Bảng phân công trình bày |

Thứ tự thành viên 1–4 phải **giống nhau ở mọi bảng**: bìa phụ, mức độ đóng góp, phân công. Nếu cần ghi thời gian khác, sửa dòng "Hà Nội – 12/2026" ở bìa chính.

### A2. Kiểm tra lại phân công và % đóng góp

Phân công hiện tại (TV1 trưởng nhóm, TV2 thiết kế test, TV3 tự động hoá, TV4 môi trường và kết quả) đang chia đều 25%. Nếu thực tế khác thì sửa cả 3 chỗ: bảng Mức độ đóng góp, Bảng 2.1.6 và Bảng 2.1.7 Tiến độ. Mỗi người phải nắm được phần của mình để trả lời câu hỏi (1,5 điểm).

### A3. Cập nhật trường tự động rồi xuất PDF

1. Mở file trong Word, nhấn **Ctrl+A** rồi **F9** (trên Mac: Cmd+A rồi Fn+F9). Chọn "Update entire table" nếu Word hỏi.
2. Xem lại Mục lục, Danh mục hình, Danh mục bảng: số trang đã khớp chưa.
3. File → Save As → PDF, nếu giảng viên yêu cầu bản PDF.

### A4. Chuẩn bị máy demo (phần Demo 0,5 điểm)

Trên Mac, chạy lần lượt:

```bash
cd ~/Desktop/TTCN/renbop-bridal && npm install          # ESLint đã nâng lên bản 9, lock file sẽ được cập nhật
npm run lint                                            # mong đợi: 0 errors
cd ../renbop-bridal-backend && ./mvnw test              # mong đợi: Tests run: 32, Failures: 0, Errors: 0
cd ../renbop-bridal-e2e && npm install
npx playwright test sc11 --update-snapshots             # tạo ảnh chuẩn so sánh giao diện cho macOS (chỉ làm 1 lần)
```

Khi demo, làm theo README của `renbop-bridal-e2e`, mục 3.1:
- Chạy nhanh: khởi động backend với ngưỡng nới, rồi `npm run test:fast` (khoảng 2–3 phút).
- Mở báo cáo bằng `npm run report`.

Nên chạy thử ít nhất 1 lần trước buổi bảo vệ.

### A5. Commit mã nguồn

Ba bản sửa lỗi (`ban-sua-loi/sua-lan-1..3.diff`) đã được áp vào mã nhưng chưa commit. Chạy `git diff` để xem lại, rồi:

```bash
git add -A
git commit -m "Sửa lỗi theo kết quả kiểm thử (BUG-01…14, KB-02, CF-01, CF-02, PERF-01)"
```

---

## B. Nên làm: chạy trên Firefox và Safari (WebKit) trên Mac

Báo cáo đang ghi đây là phần **chưa thực hiện** (mục 3.4.7, Chương IV), vì máy chạy test không có Firefox/WebKit. Làm được thì xoá hạn chế này.

```bash
cd ~/Desktop/TTCN/renbop-bridal-e2e
npx playwright install firefox webkit
# backend + frontend đang chạy như bình thường (cấu hình production)
npm run test:cross 2>&1 | tee cross-browser.log
```

**Minh chứng cần gửi lại:**
1. File `cross-browser.log`, hoặc ảnh chụp dòng tổng kết cuối, ví dụ "X passed, Y failed".
2. Nén thư mục `playwright-report` và `results` thành `evidence/run-09-cross-browser.zip`.
3. Nếu có ca Fail: chụp màn hình phần lỗi trong báo cáo HTML.

Gửi cho mình là đủ: mình sẽ phân tích ca Fail (lỗi hệ thống hay khác biệt trình duyệt), viết thêm mục "Lượt 9 – đa trình duyệt" và cập nhật biểu đồ, bảng, kết luận.

---

## C. Nên làm: chạy CI trên GitHub Actions

Tệp workflow nằm ở `ban-sua-loi/playwright-e2e.yml`. Mình không ghi được vào thư mục `.github` (thư mục được bảo vệ), nên bạn cần tự chép nó sang. Sau đó mỗi lần push, workflow tự chạy JUnit, ESLint và 78 ca Playwright (bộ v4).

```bash
cd ~/Desktop/TTCN
mkdir -p .github/workflows && cp ban-sua-loi/playwright-e2e.yml .github/workflows/
cd renbop-bridal && npm install && cd ..        # cập nhật package-lock.json (CI dùng npm ci)
git add -A && git commit -m "CI: JUnit + ESLint + Playwright v4"
git push origin main                            # kho: github.com/Duzcc/RenBop-Bridal---TTCN
```

Rồi mở tab **Actions** của kho trên GitHub.

**Minh chứng cần gửi lại:**
1. Ảnh chụp trang lần chạy workflow: danh sách các bước và dấu tích xanh/đỏ.
2. Ảnh chụp phần Artifacts, hoặc tải `playwright-report-<số>` về và nén lại.
3. Đường link của lần chạy.

Nếu workflow lỗi, gửi log của bước bị lỗi để mình sửa.

Một cách khác: kết nối GitHub trong claude.ai (Settings → Connectors). Khi đó mình có thể tự đẩy mã và theo dõi CI.

---

## D. Không cần làm (đã có sẵn trong báo cáo, chỉ để tham khảo)

- Logo Học viện đã chèn ở bìa.
- Mục lục, danh mục hình, danh mục bảng, tài liệu tham khảo (15 nguồn, trích dẫn tự động) đã có.
- Minh chứng các lượt 1–8 và các thí nghiệm nằm trong thư mục `evidence/`.
- Kịch bản demo và câu hỏi mỗi người cần nắm: Bảng "Phân công trình bày khi bảo vệ" (mục 2.1.6).
