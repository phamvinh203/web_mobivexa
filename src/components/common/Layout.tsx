import { Outlet } from 'react-router-dom'
import Box from '@mui/material/Box'
import Header from './Header'
import Footer from './Footer'
import FloatingCompareBar from './FloatingCompareBar'
import { useCompare } from '../../context/CompareContext'

export default function Layout() {
  const { compareIds } = useCompare()

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', pb: compareIds.length > 0 ? 9 : 0 }}>
      <Header />
      <Box component="main" sx={{ flex: 1 }}>
        <Outlet />
      </Box>
      <Footer />
      <FloatingCompareBar />
    </Box>
  )
}
