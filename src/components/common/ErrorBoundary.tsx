import { Component, type ErrorInfo, type ReactNode } from 'react'
import ErrorPage from './Error'

interface ErrorBoundaryState {
  error: Error | null
}

/**
 * Bấm chặn lỗi render (crash trong lúc vẽ, không phải lỗi API — lỗi query đã có
 * từng trang tự xử lý). Không có điểm này thì một component văng exception là
 * cả app trắng trơn mà không nói gì. Fallback dùng `ErrorPage` để người dùng
 * còn nút "Thử lại" (nạp lại trang) và "Về trang chủ".
 *
 * React bắt buộc error boundary là class component — chưa cần thư viện ngoài
 * (`react-error-boundary`) cho một boundary duy nhất ở gốc app.
 */
export default class ErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // Chưa có service báo lỗi — log ra console để còn soi lỗi trên production
    console.error('Lỗi render chưa được xử lý:', error, info.componentStack)
  }

  render() {
    if (this.state.error) {
      // `error` cho ErrorPage tự hiện stack khi chạy DEV; "Thử lại" mặc định
      // nạp lại trang — boundary không tự render lại children được vì state lỗi
      // nằm sâu trong cây con.
      return <ErrorPage error={this.state.error} />
    }
    return this.props.children
  }
}
