import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { setSessionExpiredHandler } from '../config/axiosInstance'
import { queryClient } from '../config/queryClient'
import { logout } from '../services/Auth/AuthService'
import type { AuthUser } from '../services/Auth/AuthTypes'
import {
  USER_KEY,
  clearAuthSession,
  getRefreshToken,
  getStoredUser,
  setAuthSession,
  updateStoredUser,
} from '../utils/auth'
import { AuthContext } from './AuthContext'
import type { AuthContextValue, SignInSession } from './AuthContext'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => getStoredUser())
  const navigate = useNavigate()

  // Đăng nhập/đăng xuất ở tab khác thì tab này cũng đổi theo.
  // Sự kiện 'storage' chỉ bắn sang các tab KHÁC nên không sợ vòng lặp.
  useEffect(() => {
    const sync = (event: StorageEvent) => {
      // Một lần đăng nhập ghi 3 key -> 3 sự kiện. Lọc lấy key user, và bỏ qua
      // nếu vẫn là user cũ, để không bắt mọi consumer re-render 3 lần.
      if (event.key !== null && event.key !== USER_KEY) return
      setUser((prev) => {
        const next = getStoredUser()
        return prev?.id === next?.id ? prev : next
      })
    }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])

  // Không queryKey nào gắn userId, nên cache của tài khoản cũ vẫn khớp key của
  // tài khoản mới: đăng xuất rồi đăng nhập tài khoản khác mà không nạp lại
  // trang là thấy giỏ hàng, đơn hàng và tim yêu thích của người trước cho tới
  // khi refetch xong. Dọn ở ĐÂY vì mọi lối đổi phiên — signIn, signOut, hết
  // hạn phiên, đồng bộ từ tab khác — đều đi qua setUser; đặt ở signOut thì ba
  // lối còn lại vẫn hở, mà chống ở từng hook thì hook sau lại phải nhớ.
  //
  // Phải là LAYOUT effect: effect thường của cha chạy SAU effect của con, tức là
  // sau khi trang đích đã subscribe và bắt đầu fetch — `clear()` lúc đó huỷ các
  // request vừa bắn và buộc nạp lại lần nữa. Layout effect chạy trước mọi effect thường.
  const userId = user?.id ?? null
  const previousUserId = useRef(userId)
  useLayoutEffect(() => {
    if (previousUserId.current === userId) return
    previousUserId.current = userId
    queryClient.clear()
  }, [userId])

  // Refresh token hỏng -> interceptor gọi vào đây. Trước kia nó tự chạy
  // window.location.href = '/login': nạp lại cả bundle và làm mất state.from mà
  // ProtectedRoute vừa ghi, nên đăng nhập lại xong luôn rơi về '/'.
  useEffect(() => {
    setSessionExpiredHandler(() => {
      setUser(null)
      const { pathname, search } = window.location
      if (pathname === '/login') return
      navigate('/login', { replace: true, state: { from: pathname + search } })
    })
    return () => setSessionExpiredHandler(null)
  }, [navigate])

  const signIn = useCallback((session: SignInSession, remember = true) => {
    setAuthSession(session, remember)
    setUser(session.user)
  }, [])

  const updateUser = useCallback((patch: Partial<AuthUser>) => {
    setUser(updateStoredUser(patch))
  }, [])

  const signOut = useCallback(() => {
    const refreshToken = getRefreshToken()

    // Xoá trước, không chờ mạng: BE chết thì await treo vài giây, người dùng
    // tưởng nút hỏng.
    clearAuthSession()
    setUser(null)

    // /auth/logout không có middleware authenticate (BE chỉ đọc refreshToken
    // trong body) nên xoá access token trước vẫn gọi được. Hỏng cũng chấp nhận
    // được: refresh token tự hết hạn sau 7 ngày.
    if (refreshToken) {
      void logout({ refreshToken }).catch(() => undefined)
    }
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({ user, isAuthenticated: Boolean(user), signIn, signOut, updateUser }),
    [user, signIn, signOut, updateUser],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
