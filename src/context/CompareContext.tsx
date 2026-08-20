import { createContext, useContext, useEffect, useMemo, useReducer } from 'react'
import type { ReactNode } from 'react'
import { toast } from 'react-toastify'
import type { Product, ProductCategory } from '../mocks/products'

const MAX_COMPARE = 4
const INITIAL_IDS = ['p1', 'p2']
const INITIAL_CATEGORY: ProductCategory = 'phone'

interface CompareEvent {
  level: 'success' | 'info' | 'error'
  message: string
  key: number
}

interface CompareState {
  ids: string[]
  category: ProductCategory | null
  event: CompareEvent | null
}

type CompareAction = { type: 'toggle'; product: Product } | { type: 'remove'; productId: string } | { type: 'clear' }

function compareReducer(state: CompareState, action: CompareAction): CompareState {
  switch (action.type) {
    case 'toggle': {
      const { product } = action

      if (state.ids.includes(product.id)) {
        const ids = state.ids.filter((id) => id !== product.id)
        return {
          ids,
          category: ids.length === 0 ? null : state.category,
          event: { level: 'info', message: `Đã bỏ "${product.name}" khỏi so sánh`, key: Date.now() },
        }
      }

      if (state.category && product.category !== state.category) {
        return { ...state, event: { level: 'error', message: 'Chỉ có thể so sánh các sản phẩm cùng danh mục', key: Date.now() } }
      }

      if (state.ids.length >= MAX_COMPARE) {
        return { ...state, event: { level: 'error', message: `Chỉ so sánh được tối đa ${MAX_COMPARE} sản phẩm`, key: Date.now() } }
      }

      return {
        ids: [...state.ids, product.id],
        category: product.category,
        event: { level: 'success', message: `Đã thêm "${product.name}" vào so sánh`, key: Date.now() },
      }
    }
    case 'remove': {
      const ids = state.ids.filter((id) => id !== action.productId)
      return { ids, category: ids.length === 0 ? null : state.category, event: null }
    }
    case 'clear':
      return { ids: [], category: null, event: null }
  }
}

interface CompareContextValue {
  compareIds: string[]
  isComparing: (productId: string) => boolean
  toggleCompare: (product: Product) => void
  removeFromCompare: (productId: string) => void
  clearCompare: () => void
}

const CompareContext = createContext<CompareContextValue | null>(null)

export function CompareProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(compareReducer, { ids: INITIAL_IDS, category: INITIAL_CATEGORY, event: null })

  useEffect(() => {
    if (!state.event) return
    toast[state.event.level](state.event.message)
  }, [state.event])

  const value = useMemo<CompareContextValue>(
    () => ({
      compareIds: state.ids,
      isComparing: (productId: string) => state.ids.includes(productId),
      toggleCompare: (product: Product) => dispatch({ type: 'toggle', product }),
      removeFromCompare: (productId: string) => dispatch({ type: 'remove', productId }),
      clearCompare: () => dispatch({ type: 'clear' }),
    }),
    [state.ids],
  )

  return <CompareContext.Provider value={value}>{children}</CompareContext.Provider>
}

export function useCompare(): CompareContextValue {
  const ctx = useContext(CompareContext)
  if (!ctx) throw new Error('useCompare must be used within CompareProvider')
  return ctx
}
