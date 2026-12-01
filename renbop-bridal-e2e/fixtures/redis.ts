import Redis from 'ioredis';
import { ENV } from './env';

async function withRedis<T>(fn: (r: Redis) => Promise<T>): Promise<T> {
  const r = new Redis({ host: ENV.redis.host, port: ENV.redis.port, lazyConnect: true, maxRetriesPerRequest: 1 });
  await r.connect();
  try {
    return await fn(r);
  } finally {
    r.disconnect();
  }
}

/** Xoá bộ đếm đăng nhập sai và khoá tài khoản của một email (hoặc tất cả nếu không truyền). */
export async function clearLoginKeys(email?: string) {
  await withRedis(async (r) => {
    if (email) {
      await r.del(`login_attempts:${email.toLowerCase()}`, `login_locked:${email.toLowerCase()}`);
      return;
    }
    const keys = [...(await r.keys('login_attempts:*')), ...(await r.keys('login_locked:*'))];
    if (keys.length) await r.del(...keys);
  });
}

export const getKey = (key: string) => withRedis((r) => r.get(key));
export const ttl = (key: string) => withRedis((r) => r.ttl(key));
export const exists = (key: string) => withRedis(async (r) => (await r.exists(key)) === 1);
