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

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <CompareProvider>
            <AppRouter />
          </CompareProvider>
        </AuthProvider>
      </QueryClientProvider>
      <ToastContainer position="bottom-right" autoClose={2000} newestOnTop />
    </ThemeProvider>
  )
}

export default App
