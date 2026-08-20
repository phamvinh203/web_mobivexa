import AccountLayout from '../../components/Account/AccountLayout'
import ProfileForm from '../../components/Account/ProfileForm'

export default function ProfilePage() {
  return (
    <AccountLayout title="Thông tin tài khoản" description="Ảnh đại diện, họ tên và số điện thoại của bạn.">
      <ProfileForm />
    </AccountLayout>
  )
}
