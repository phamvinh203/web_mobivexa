import CssBaseline from '@mui/material/CssBaseline'
import { ThemeProvider } from '@mui/material/styles'
import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import { theme } from './config/theme'
import AppRouter from './routes/AppRouter'
import { WishlistProvider } from './context/WishlistContext'
import { CompareProvider } from './context/CompareContext'

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <WishlistProvider>
        <CompareProvider>
          <AppRouter />
        </CompareProvider>
      </WishlistProvider>
      <ToastContainer position="bottom-right" autoClose={2000} newestOnTop />
    </ThemeProvider>
  )
}

export default App
