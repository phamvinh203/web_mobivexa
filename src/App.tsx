import CssBaseline from '@mui/material/CssBaseline'
import { ThemeProvider } from '@mui/material/styles'
import { QueryClientProvider } from '@tanstack/react-query'
import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import { queryClient } from './config/queryClient'
import { theme } from './config/theme'
import AppRouter from './routes/AppRouter'
import { AuthProvider } from './context/AuthProvider'
import { CompareProvider } from './context/CompareProvider'
import ChatWidget from './components/Chat/ChatWidget'
import ErrorBoundary from './components/common/ErrorBoundary'

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <ErrorBoundary>
        <QueryClientProvider client={queryClient}>
          <AuthProvider>
            <CompareProvider>
              <AppRouter />
              {/* Ngoài <Routes> nên có mặt ở MỌI trang, kể cả trang đăng nhập, và
                  hội thoại đang dở không bị dựng lại mỗi lần đổi trang */}
              <ChatWidget />
            </CompareProvider>
          </AuthProvider>
        </QueryClientProvider>
        <ToastContainer position="bottom-right" autoClose={2000} newestOnTop />
      </ErrorBoundary>
    </ThemeProvider>
  )
}

export default App
