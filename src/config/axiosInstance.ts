import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios'
import { clearAuthSession, getAccessToken, getRefreshToken, setTokens } from '../utils/auth'
import type { RefreshPayload, RefreshResponse } from '../services/Auth/AuthTypes'

export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

const axiosInstance = axios.create({ baseURL: API_BASE_URL })

axiosInstance.interceptors.request.use((config) => {
  const token = getAccessToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

interface RetriableConfig extends InternalAxiosRequestConfig {
  _retry?: boolean
}

// Các endpoint dùng khi CHƯA đăng nhập. 401 ở đây nghĩa là sai thông tin, không
// phải access token hết hạn — thử refresh sẽ luôn hỏng và đá người dùng về /login.
const PUBLIC_AUTH_PATHS = ['/auth/login', '/auth/register', '/auth/forgot-password', '/auth/reset-password']

/**
 * AuthProvider đăng ký hàm này lúc mount. Interceptor nằm ngoài cây React nên
 * không gọi thẳng context được; đi qua callback thì việc dọn state và điều
 * hướng vẫn do React lo, không phải nạp lại cả bundle bằng window.location.
 */
let onSessionExpired: (() => void) | null = null

export function setSessionExpiredHandler(handler: (() => void) | null): void {
  onSessionExpired = handler
}

let refreshPromise: Promise<string> | null = null

// Dùng axios "trần" (không qua axiosInstance) để tránh vòng lặp gọi lại interceptor khi refresh token cũng hết hạn.
async function refreshAccessToken(): Promise<string> {
  const refreshToken = getRefreshToken()
  if (!refreshToken) {
    throw new Error('Không có refresh token')
  }

  const payload: RefreshPayload = { refreshToken }
  const { data } = await axios.post<RefreshResponse>(`${API_BASE_URL}/auth/refresh`, payload)
  setTokens(data)
  return data.accessToken
}

axiosInstance.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as RetriableConfig | undefined
    // refreshAccessToken() luôn dùng axios trần nên request refresh không bao giờ lọt qua interceptor này.
    const url = originalRequest?.url ?? ''
    const isPublicAuthRequest = PUBLIC_AUTH_PATHS.some((path) => url.includes(path))

    if (error.response?.status === 401 && originalRequest && !originalRequest._retry && !isPublicAuthRequest) {
      originalRequest._retry = true

      try {
        refreshPromise ??= refreshAccessToken()
        const newAccessToken = await refreshPromise
        refreshPromise = null

        originalRequest.headers.set('Authorization', `Bearer ${newAccessToken}`)
        return axiosInstance(originalRequest)
      } catch (refreshError) {
        refreshPromise = null
        clearAuthSession()

        if (onSessionExpired) {
          onSessionExpired()
        } else {
          // Provider chưa mount (hỏng ngay lúc khởi động) — dùng cách thô
          window.location.href = '/login'
        }
        return Promise.reject(refreshError)
      }
    }

    return Promise.reject(error)
  },
)

export default axiosInstance
