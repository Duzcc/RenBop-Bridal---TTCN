<!-- Tiêu đề pull request theo Conventional Commits, ví dụ: fix(auth): khoá tài khoản sau 5 lần đăng nhập sai
     (bước 1 – Plan của pipeline sẽ chặn nếu sai quy ước) -->

## Nội dung thay đổi

-

## Liên kết

- Issue / phiếu lỗi: Closes #
- Quy tắc nghiệp vụ (BR) / test case liên quan: BR-.., TC..

## Loại thay đổi

- [ ] Sửa lỗi (fix)
- [ ] Tính năng mới (feat)
- [ ] Kiểm thử (test) – thêm / sửa kịch bản Playwright, JUnit
- [ ] CI/CD, cấu hình (ci, build)
- [ ] Tài liệu (docs)

## Kiểm thử đã thực hiện

- [ ] Chạy cục bộ: `mvn test` (backend), `npm run lint && npm run build` (frontend)
- [ ] Chạy cục bộ: `npm run test:fast` (renbop-bridal-e2e) – số ca đạt: ../..
- [ ] Đã thêm / cập nhật test case cho thay đổi này (mã TC: ..)
- [ ] Đã cập nhật ảnh chuẩn SC11 nếu giao diện thay đổi có chủ đích

## Danh sách tự kiểm tra trước khi xin duyệt

- [ ] Pipeline CI xanh ở bước 1–4
- [ ] Không đưa tệp `.env.local`, khoá bí mật, dữ liệu thật vào commit
- [ ] Người rà soát (reviewer) đã được chỉ định
