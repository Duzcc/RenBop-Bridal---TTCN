ALTER TABLE users ADD COLUMN is_verified BOOLEAN NOT NULL DEFAULT FALSE;

-- Cập nhật tất cả tài khoản cũ/được seed thành đã xác thực để đảm bảo tương thích ngược
UPDATE users SET is_verified = TRUE;
