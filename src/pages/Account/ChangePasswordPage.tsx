import AccountLayout from '../../components/Account/AccountLayout'
import ChangePasswordForm from '../../components/Account/ChangePasswordForm'

export default function ChangePasswordPage() {
  return (
    <AccountLayout title="Đổi mật khẩu" description="Mật khẩu mới cần ít nhất 8 ký tự và khác mật khẩu hiện tại.">
      <ChangePasswordForm />
    </AccountLayout>
  )
}
