import { Client } from 'pg';
import { ENV } from './env';

/** Chạy một câu truy vấn PostgreSQL rồi đóng kết nối (đơn giản, đủ cho bộ test tuần tự). */
export async function query<T = any>(sql: string, params: unknown[] = []): Promise<T[]> {
  const client = new Client(ENV.db);
  await client.connect();
  try {
    const res = await client.query(sql, params);
    return res.rows as T[];
  } finally {
    await client.end();
  }
}

export async function findUser(email: string) {
  const rows = await query(
    'SELECT id, email, full_name, password, role, is_verified, is_2fa_enabled, two_factor_code FROM users WHERE email = $1',
    [email.toLowerCase()],
  );
  return rows[0] as
    | { id: number; email: string; full_name: string; password: string; role: string; is_verified: boolean; is_2fa_enabled: boolean; two_factor_code: string | null }
    | undefined;
}

export async function countUsers(email: string): Promise<number> {
  const rows = await query<{ n: string }>('SELECT COUNT(*) AS n FROM users WHERE email = $1', [email.toLowerCase()]);
  return Number(rows[0].n);
}

/** Mã OTP 2FA hiện hành của người dùng (cột two_factor_code). */
export async function getOtp(email: string): Promise<string> {
  const user = await findUser(email);
  if (!user?.two_factor_code) throw new Error(`Không có OTP trong CSDL cho ${email}`);
  return user.two_factor_code;
}

export async function setVerified(email: string) {
  await query('UPDATE users SET is_verified = TRUE WHERE email = $1', [email.toLowerCase()]);
}
