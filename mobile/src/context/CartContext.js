import { createContext, useContext, useReducer } from 'react'

const CartContext = createContext(null)
export const MAX_QUANTITY = 10

/**
 * Cart reducer: the same idea as the Redux cart of the website.
 * State: a list of { product, quantity }. Each action returns a NEW list.
 */
function cartReducer(items, action) {
  switch (action.type) {
    case 'add': {
      const existing = items.find((item) => item.product.id === action.product.id)
      if (existing) {
        return items.map((item) =>
          item === existing ? { ...item, quantity: Math.min(item.quantity + 1, MAX_QUANTITY) } : item,
        )
      }
      return [...items, { product: action.product, quantity: 1 }]
    }
    case 'increase':
      return items.map((item) =>
        item.product.id === action.id ? { ...item, quantity: Math.min(item.quantity + 1, MAX_QUANTITY) } : item,
      )
    case 'decrease': // going below 1 removes the book
      return items
        .map((item) => (item.product.id === action.id ? { ...item, quantity: item.quantity - 1 } : item))
        .filter((item) => item.quantity > 0)
    case 'remove':
      return items.filter((item) => item.product.id !== action.id)
    case 'clear':
      return []
    default:
      return items
  }
}

/** Shares the cart with every screen (the shop, the details screen and the cart tab). */
export function CartProvider({ children }) {
  const [items, dispatch] = useReducer(cartReducer, [])

  const value = {
    items,
    count: items.reduce((sum, item) => sum + item.quantity, 0),
    total: items.reduce((sum, item) => sum + item.product.price * item.quantity, 0),
    add: (product) => dispatch({ type: 'add', product }),
    increase: (id) => dispatch({ type: 'increase', id }),
    decrease: (id) => dispatch({ type: 'decrease', id }),
    remove: (id) => dispatch({ type: 'remove', id }),
    clear: () => dispatch({ type: 'clear' }),
  }

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export const useCart = () => useContext(CartContext)
