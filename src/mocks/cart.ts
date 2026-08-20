export interface CartItem {
  productId: string
  quantity: number
}

export const INITIAL_CART: CartItem[] = [
  { productId: 'p1', quantity: 1 },
  { productId: 'p7', quantity: 1 },
  { productId: 'p18', quantity: 2 },
]
