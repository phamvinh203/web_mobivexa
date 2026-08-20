export type OrderStatus = 'processing' | 'shipping' | 'completed' | 'cancelled'

export interface Order {
  id: string
  date: string
  status: OrderStatus
  total: number
  items: { productId: string; quantity: number }[]
}

export const ORDERS: Order[] = [
  { id: 'MBV20260812001', date: '12/08/2026', status: 'completed', total: 29990000, items: [{ productId: 'p1', quantity: 1 }] },
  {
    id: 'MBV20260805002',
    date: '05/08/2026',
    status: 'shipping',
    total: 33980000,
    items: [
      { productId: 'p7', quantity: 1 },
      { productId: 'p18', quantity: 1 },
    ],
  },
  { id: 'MBV20260728003', date: '28/07/2026', status: 'completed', total: 990000, items: [{ productId: 'p19', quantity: 1 }] },
  { id: 'MBV20260710004', date: '10/07/2026', status: 'cancelled', total: 6490000, items: [{ productId: 'p16', quantity: 1 }] },
  { id: 'MBV20260625005', date: '25/06/2026', status: 'processing', total: 990000, items: [{ productId: 'p17', quantity: 1 }] },
]
