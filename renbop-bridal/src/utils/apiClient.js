let clientAccessToken = null;
let onTokenRefreshed = null;
let onSessionExpired = null;

export const setClientAccessToken = (token) => {
    clientAccessToken = token;
};

export const registerAuthCallbacks = (onRefreshed, onExpired) => {
    onTokenRefreshed = onRefreshed;
    onSessionExpired = onExpired;
};

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';
// ngrok free domains answer browser requests with an HTML warning page unless this header is present
const TUNNEL_HEADERS = { 'ngrok-skip-browser-warning': 'true' };

/**
 * Refresh access token tự động khi nhận 401.
 * Trả về access token mới hoặc null nếu refresh cũng hết hạn.
 */
const refreshAccessToken = async () => {
    try {
        const response = await fetch(`${BASE_URL}/auth/refresh`, {
            method: 'POST',
            credentials: 'include',
            headers: TUNNEL_HEADERS,
        });

        if (!response.ok) {
            // Refresh cũng hết hạn → logout
            setClientAccessToken(null);
            if (onSessionExpired) {
                onSessionExpired();
            }
            window.location.href = '/login';
            return null;
        }

        const data = await response.json();
        const newAccessToken = data?.data?.accessToken;
        if (newAccessToken) {
            setClientAccessToken(newAccessToken);
            if (onTokenRefreshed) {
                onTokenRefreshed(newAccessToken, data?.data?.user);
            }
        }
        return newAccessToken;
    } catch {
        return null;
    }
};

/**
 * Custom fetch wrapper:
 * - Auto gắn Authorization Bearer token
 * - Auto retry 1 lần khi nhận 401 (refresh token flow)
 * - Chuẩn hoá error response
 */
export const apiClient = async (endpoint, options = {}, _retry = false) => {
    const token = clientAccessToken;

    const headers = {
        'Content-Type': 'application/json',
        ...TUNNEL_HEADERS,
        ...options.headers,
    };

    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    try {
        const response = await fetch(`${BASE_URL}${endpoint}`, {
            ...options,
            credentials: 'include', // Send/receive cookies cross-origin
            headers,
        });

        // ── Auto-refresh khi 401 ───────────────────────────────────────
        const isAuthEndpoint = endpoint.includes('/auth/login')
            || endpoint.includes('/auth/2fa/verify')
            || endpoint.includes('/auth/refresh');
        if (response.status === 401 && !_retry && !isAuthEndpoint) {
            const newToken = await refreshAccessToken();
            if (newToken) {
                // Retry lần 2 với token mới
                return apiClient(endpoint, options, true);
            }
            // Refresh thất bại → đã redirect sang /login
            throw { status: 401, message: 'Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại.' };
        }
        // ─────────────────────────────────────────────────────────────

        const data = await response.json().catch(() => null);

        if (!response.ok) {
            throw {
                status: response.status,
                message: data?.message || data?.error || 'Đã có lỗi xảy ra từ máy chủ',
                data,
            };
        }

        return data;
    } catch (error) {
        if (!error.status) {
            // Likely offline or server down
            const method = options.method || 'GET';
            // BUG-12: không xếp hàng ngầm các yêu cầu tạo đơn / thanh toán khi mất mạng – phải báo lỗi để người dùng biết,
            // tránh việc bấm lại nhiều lần rồi hệ thống tự gửi lại, sinh nhiều đơn trùng khi có mạng trở lại
            const mustBeOnline = /^\/(orders|payments)(\/|$|\?)/.test(endpoint);
            if (method !== 'GET' && !mustBeOnline) {
                try {
                    const { enqueueRequest } = await import('./offlineSync.js');
                    await enqueueRequest(endpoint, options);
                    return { success: true, isOfflineQueued: true, message: 'Đã lưu cục bộ. Sẽ đồng bộ khi có mạng.' };
                } catch (e) {
                    console.error('Failed to queue offline action', e);
                }
            }

            throw {
                status: 503,
                message: 'Không thể kết nối đến máy chủ. Vui lòng kiểm tra kết nối mạng!',
            };
        }
        throw error;
    }
};

// Listen for online event to process queue
window.addEventListener('online', async () => {
    try {
        const { processQueue } = await import('./offlineSync.js');
        await processQueue(apiClient);
    } catch (error) {
        console.error('Error processing offline queue on reconnect:', error);
    }
});
