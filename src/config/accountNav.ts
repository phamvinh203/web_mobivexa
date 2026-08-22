import PersonOutlinedIcon from '@mui/icons-material/PersonOutlined'
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined'
import ReceiptLongRoundedIcon from '@mui/icons-material/ReceiptLongRounded'
import RateReviewOutlinedIcon from '@mui/icons-material/RateReviewOutlined'
import FavoriteBorderRoundedIcon from '@mui/icons-material/FavoriteBorderRounded'
import LocalOfferOutlinedIcon from '@mui/icons-material/LocalOfferOutlined'
import LockOutlinedIcon from '@mui/icons-material/LockOutlined'

/**
 * Nguồn duy nhất cho các mục trong khu tài khoản: sidebar của AccountLayout,
 * menu tài khoản trên Header và drawer mobile đều đọc từ đây.
 *
 * Để ở config chứ không ở AccountLayout.tsx vì react-refresh không cho file
 * .tsx export thứ không phải component.
 */
export const ACCOUNT_NAV_ITEMS = [
  { to: '/tai-khoan', label: 'Thông tin tài khoản', icon: PersonOutlinedIcon, end: true },
  { to: '/tai-khoan/dia-chi', label: 'Địa chỉ', icon: LocationOnOutlinedIcon, end: false },
  { to: '/tai-khoan/don-hang', label: 'Đơn hàng', icon: ReceiptLongRoundedIcon, end: false },
  { to: '/tai-khoan/danh-gia', label: 'Đánh giá', icon: RateReviewOutlinedIcon, end: false },
  { to: '/tai-khoan/yeu-thich', label: 'Sản phẩm yêu thích', icon: FavoriteBorderRoundedIcon, end: false },
  { to: '/tai-khoan/vi-voucher', label: 'Ví voucher', icon: LocalOfferOutlinedIcon, end: false },
  { to: '/tai-khoan/doi-mat-khau', label: 'Đổi mật khẩu', icon: LockOutlinedIcon, end: false },
] as const
