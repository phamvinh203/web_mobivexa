import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'
import ShoppingCartOutlinedIcon from '@mui/icons-material/ShoppingCartOutlined'
import CartItemRow from '../../components/Cart/CartItemRow'
import OrderSummaryCard from '../../components/Cart/OrderSummaryCard'
import EmptyState from '../../components/common/EmptyState'
import { PRODUCTS } from '../../mocks/products'
import { INITIAL_CART } from '../../mocks/cart'
import type { CartItem } from '../../mocks/cart'

const FREE_SHIPPING_THRESHOLD = 500000
const SHIPPING_FEE = 30000

export default function CartPage() {
  const navigate = useNavigate()
  const [cartItems, setCartItems] = useState<CartItem[]>(INITIAL_CART)

  const rows = cartItems
    .map((item) => ({ item, product: PRODUCTS.find((p) => p.id === item.productId) }))
    .filter((row): row is { item: CartItem; product: NonNullable<typeof row.product> } => Boolean(row.product))

  const subtotal = rows.reduce((sum, row) => sum + row.product.price * row.item.quantity, 0)
  const shippingFee = subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE
  const total = subtotal + shippingFee

  const updateQuantity = (productId: string, quantity: number) => {
    setCartItems((prev) => prev.map((item) => (item.productId === productId ? { ...item, quantity } : item)))
  }

  const removeItem = (productId: string) => {
    setCartItems((prev) => prev.filter((item) => item.productId !== productId))
    toast.info('Đã xóa sản phẩm khỏi giỏ hàng')
  }

  const handleCheckout = () => {
    navigate('/thanh-toan')
  }

  if (rows.length === 0) {
    return (
      <Container>
        <EmptyState
          icon={ShoppingCartOutlinedIcon}
          title="Giỏ hàng của bạn đang trống"
          description="Hãy khám phá thêm sản phẩm và thêm vào giỏ hàng nhé."
          actionLabel="Tiếp tục mua sắm"
          actionTo="/san-pham"
        />
      </Container>
    )
  }

  return (
    <Container sx={{ py: 4 }}>
      <Typography variant="h4" sx={{ fontWeight: 800, mb: 3 }}>
        Giỏ hàng ({rows.length} sản phẩm)
      </Typography>

      <Box sx={{ display: 'flex', gap: 4, alignItems: 'flex-start', flexDirection: { xs: 'column', md: 'row' } }}>
        <Box sx={{ flex: 2, width: '100%' }}>
          {rows.map(({ item, product }) => (
            <CartItemRow
              key={product.id}
              product={product}
              quantity={item.quantity}
              onQuantityChange={(q) => updateQuantity(product.id, q)}
              onRemove={() => removeItem(product.id)}
            />
          ))}
        </Box>

        <Box sx={{ flex: 1, width: '100%', position: { md: 'sticky' }, top: { md: 88 } }}>
          <OrderSummaryCard
            subtotal={subtotal}
            shippingFee={shippingFee}
            total={total}
            buttonLabel="Tiến hành thanh toán"
            onButtonClick={handleCheckout}
          />
        </Box>
      </Box>
    </Container>
  )
}
