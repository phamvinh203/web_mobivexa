import { createContext, useContext, useEffect, useMemo, useReducer } from 'react'
import type { ReactNode } from 'react'
import { toast } from 'react-toastify'

const INITIAL_IDS = ['p1', 'p12', 'p15']

interface WishlistEvent {
  level: 'success' | 'info'
  message: string
  key: number
}

interface WishlistState {
  ids: string[]
  event: WishlistEvent | null
}

type WishlistAction = { type: 'toggle'; productId: string; productName: string }

function wishlistReducer(state: WishlistState, action: WishlistAction): WishlistState {
  const { productId, productName } = action

  if (state.ids.includes(productId)) {
    return {
      ids: state.ids.filter((id) => id !== productId),
      event: { level: 'info', message: `Đã xóa "${productName}" khỏi yêu thích`, key: Date.now() },
    }
  }

  return {
    ids: [...state.ids, productId],
    event: { level: 'success', message: `Đã thêm "${productName}" vào yêu thích`, key: Date.now() },
  }
}

interface WishlistContextValue {
  wishlistIds: string[]
  isWishlisted: (productId: string) => boolean
  toggleWishlist: (productId: string, productName: string) => void
}

const WishlistContext = createContext<WishlistContextValue | null>(null)

export function WishlistProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(wishlistReducer, { ids: INITIAL_IDS, event: null })

  useEffect(() => {
    if (!state.event) return
    toast[state.event.level](state.event.message)
  }, [state.event])

  const value = useMemo<WishlistContextValue>(
    () => ({
      wishlistIds: state.ids,
      isWishlisted: (productId: string) => state.ids.includes(productId),
      toggleWishlist: (productId: string, productName: string) => dispatch({ type: 'toggle', productId, productName }),
    }),
    [state.ids],
  )

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>
}

export function useWishlist(): WishlistContextValue {
  const ctx = useContext(WishlistContext)
  if (!ctx) throw new Error('useWishlist must be used within WishlistProvider')
  return ctx
}
