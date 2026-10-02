import { useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import { useAuth } from '../context/AuthContext'

/** Đăng xuất → báo → về /login. Header và AccountLayout dùng chung để 2 nút không hành xử khác nhau. */
export function useLogout(): () => void {
  const navigate = useNavigate()
  const { signOut } = useAuth()

  return () => {
    signOut()
    toast.success('Đã đăng xuất')
    navigate('/login', { replace: true })
  }
}
