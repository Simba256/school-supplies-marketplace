import { create } from "zustand"
import { persist } from "zustand/middleware"
import { CartItem, CartSummary } from "@/types/cart.types"

interface CartStore {
  cartId: string | null
  items: CartItem[]
  isOpen: boolean
  isLoading: boolean

  // Actions
  setCartId: (id: string) => void
  setItems: (items: CartItem[]) => void
  addItem: (item: CartItem) => void
  updateItem: (itemId: string, quantity: number) => void
  removeItem: (itemId: string) => void
  clearCart: () => void
  openCart: () => void
  closeCart: () => void
  setLoading: (loading: boolean) => void

  // Computed
  getItemCount: () => number
  getSummary: () => CartSummary
  getItemById: (productId: string) => CartItem | undefined
}

const TAX_RATE = 0.08 // 8% tax rate
const SHIPPING_COST = 5.99 // Flat shipping cost

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      cartId: null,
      items: [],
      isOpen: false,
      isLoading: false,

      setCartId: (id) => set({ cartId: id }),

      setItems: (items) => set({ items }),

      addItem: (item) =>
        set((state) => {
          const existingItem = state.items.find((i) => i.product_id === item.product_id)
          if (existingItem) {
            // Update quantity if item already exists
            return {
              items: state.items.map((i) =>
                i.product_id === item.product_id
                  ? { ...i, quantity: i.quantity + item.quantity }
                  : i
              ),
            }
          }
          // Add new item
          return { items: [...state.items, item] }
        }),

      updateItem: (itemId, quantity) =>
        set((state) => ({
          items: state.items.map((item) =>
            item.id === itemId ? { ...item, quantity } : item
          ),
        })),

      removeItem: (itemId) =>
        set((state) => ({
          items: state.items.filter((item) => item.id !== itemId),
        })),

      clearCart: () => set({ items: [], cartId: null }),

      openCart: () => set({ isOpen: true }),

      closeCart: () => set({ isOpen: false }),

      setLoading: (loading) => set({ isLoading: loading }),

      getItemCount: () => {
        const { items } = get()
        return items.reduce((total, item) => total + item.quantity, 0)
      },

      getSummary: () => {
        const { items } = get()
        const subtotal = items.reduce(
          (total, item) => total + item.price_at_addition * item.quantity,
          0
        )
        const tax = subtotal * TAX_RATE
        const shipping = items.length > 0 ? SHIPPING_COST : 0
        const total = subtotal + tax + shipping

        return {
          subtotal,
          tax,
          shipping,
          total,
          itemCount: items.reduce((total, item) => total + item.quantity, 0),
        }
      },

      getItemById: (productId) => {
        const { items } = get()
        return items.find((item) => item.product_id === productId)
      },
    }),
    {
      name: "cart-storage",
      // Only persist cartId and items for guests
      partialize: (state) => ({
        cartId: state.cartId,
        items: state.items,
      }),
    }
  )
)
