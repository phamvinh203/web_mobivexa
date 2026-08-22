import AccountLayout from '../../components/Account/AccountLayout'
import AddressBook from '../../components/Account/AddressBook'

export default function AddressPage() {
  return (
    <AccountLayout title="Địa chỉ" description="Quản lý địa chỉ nhận hàng của bạn.">
      <AddressBook />
    </AccountLayout>
  )
}
