import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { toast } from 'react-toastify'
import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'
import TextField from '@mui/material/TextField'
import MenuItem from '@mui/material/MenuItem'
import RadioGroup from '@mui/material/RadioGroup'
import FormControlLabel from '@mui/material/FormControlLabel'
import Radio from '@mui/material/Radio'
import PaymentsRoundedIcon from '@mui/icons-material/PaymentsRounded'
import AccountBalanceRoundedIcon from '@mui/icons-material/AccountBalanceRounded'
import QrCode2RoundedIcon from '@mui/icons-material/QrCode2Rounded'
import CheckoutReviewRow from '../../components/Checkout/CheckoutReviewRow'
import OrderSummaryCard from '../../components/Cart/OrderSummaryCard'
import { PRODUCTS } from '../../mocks/products'
import { INITIAL_CART } from '../../mocks/cart'
import { validateFullName } from '../../utils/validators'
import { BRAND } from '../../config/brand'

const CITIES = ['TP. Hồ Chí Minh', 'Hà Nội', 'Đà Nẵng', 'Cần Thơ', 'Hải Phòng', 'Bình Dương']

interface CheckoutFormValues {
  fullName: string
  phone: string
  address: string
  city: string
  note: string
  paymentMethod: 'cod' | 'bank' | 'ewallet'
}

const FREE_SHIPPING_THRESHOLD = 500000
const SHIPPING_FEE = 30000

export default function CheckoutPage() {
  const navigate = useNavigate()

  const rows = INITIAL_CART.map((item) => ({
    item,
    product: PRODUCTS.find((p) => p.id === item.productId),
  })).filter((row): row is { item: (typeof INITIAL_CART)[number]; product: NonNullable<typeof row.product> } =>
    Boolean(row.product),
  )

  const subtotal = rows.reduce((sum, row) => sum + row.product.price * row.item.quantity, 0)
  const shippingFee = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE
  const total = subtotal + shippingFee

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CheckoutFormValues>({
    defaultValues: {
      fullName: '',
      phone: '',
      address: '',
      city: CITIES[0],
      note: '',
      paymentMethod: 'cod',
    },
  })

  const onSubmit = (data: CheckoutFormValues) => {
    const orderId = `MBV${Date.now().toString().slice(-9)}`
    toast.success('Đặt hàng thành công!')
    navigate('/dat-hang-thanh-cong', { state: { orderId, total, fullName: data.fullName } })
  }

  return (
    <Container sx={{ py: 4 }}>
      <Typography variant="h4" sx={{ fontWeight: 800, mb: 3 }}>
        Thanh toán
      </Typography>

      <Box
        component="form"
        onSubmit={handleSubmit(onSubmit)}
        sx={{ display: 'flex', gap: 4, alignItems: 'flex-start', flexDirection: { xs: 'column', md: 'row' } }}
      >
        <Box sx={{ flex: 2, width: '100%', display: 'flex', flexDirection: 'column', gap: 4 }}>
          <Box>
            <Typography sx={{ fontWeight: 800, mb: 2 }}>Thông tin giao hàng</Typography>
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
              <TextField
                label="Họ và tên"
                fullWidth
                {...register('fullName', { validate: (v) => validateFullName(v) ?? true })}
                error={Boolean(errors.fullName)}
                helperText={errors.fullName?.message}
              />
              <TextField
                label="Số điện thoại"
                fullWidth
                {...register('phone', {
                  required: 'Vui lòng nhập số điện thoại',
                  pattern: { value: /^0\d{9}$/, message: 'Số điện thoại không hợp lệ' },
                })}
                error={Boolean(errors.phone)}
                helperText={errors.phone?.message}
              />
              <TextField
                label="Địa chỉ"
                fullWidth
                sx={{ gridColumn: { sm: '1 / -1' } }}
                {...register('address', { required: 'Vui lòng nhập địa chỉ' })}
                error={Boolean(errors.address)}
                helperText={errors.address?.message}
              />
              <TextField label="Tỉnh / Thành phố" select fullWidth {...register('city')} defaultValue={CITIES[0]}>
                {CITIES.map((city) => (
                  <MenuItem key={city} value={city}>
                    {city}
                  </MenuItem>
                ))}
              </TextField>
              <TextField label="Ghi chú (tùy chọn)" fullWidth {...register('note')} />
            </Box>
          </Box>

          <Box>
            <Typography sx={{ fontWeight: 800, mb: 2 }}>Phương thức thanh toán</Typography>
            <RadioGroup defaultValue="cod" {...register('paymentMethod')}>
              {[
                { value: 'cod', label: 'Thanh toán khi nhận hàng (COD)', icon: PaymentsRoundedIcon },
                { value: 'bank', label: 'Chuyển khoản ngân hàng', icon: AccountBalanceRoundedIcon },
                { value: 'ewallet', label: 'Ví điện tử (Momo, ZaloPay)', icon: QrCode2RoundedIcon },
              ].map(({ value, label, icon: Icon }) => (
                <Box
                  key={value}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    border: '1px solid',
                    borderColor: 'divider',
                    borderRadius: 2,
                    px: 1.5,
                    mb: 1.5,
                  }}
                >
                  <FormControlLabel
                    value={value}
                    control={<Radio />}
                    sx={{ flex: 1, py: 0.5 }}
                    label={
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Icon sx={{ color: BRAND.teal, fontSize: 22 }} />
                        <Typography>{label}</Typography>
                      </Box>
                    }
                  />
                </Box>
              ))}
            </RadioGroup>
          </Box>

          <Box>
            <Typography sx={{ fontWeight: 800, mb: 1.5 }}>Đơn hàng của bạn</Typography>
            {rows.map(({ item, product }) => (
              <CheckoutReviewRow key={product.id} product={product} quantity={item.quantity} />
            ))}
          </Box>
        </Box>

        <Box sx={{ flex: 1, width: '100%', position: { md: 'sticky' }, top: { md: 88 } }}>
          <OrderSummaryCard
            subtotal={subtotal}
            shippingFee={shippingFee}
            total={total}
            buttonLabel="Đặt hàng"
            onButtonClick={handleSubmit(onSubmit)}
          />
        </Box>
      </Box>
    </Container>
  )
}
