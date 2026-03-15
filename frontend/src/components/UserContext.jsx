import { createContext, useContext, useState } from 'react'

export const MOCK_USERS = [
  {
    id: 'user', firstName: 'Nasro', lastName: 'Ben', role: 'User',
    bio: 'Passionate pet advocate and dedicated parent to two energetic Golden Retrievers. Always exploring the best organic treats and local walking trails.',
    memberSince: '2023-04-12T00:00:00Z', location: 'Djelfa',
    profilePhoto: '/default-avatar.jpg', jobTitle: '', telegram: '',
  },
  {
    id: 'vet', name: 'Dr. Mosfa', role: 'Vet',
    specialty: 'Small mammals, internal medicine & preventive wellness',
    bio: 'Compassionate care for your furry family members. Specializing in small mammals, internal medicine, and preventive wellness for pets.',
    profilePhoto: '/vet-default.jpg', isOnline: true, telegram: 'drmosfa',
    todayAppointments: 8, totalPatients: 120, rating: 4.9, totalReviews: 120,
    patientsServed: 42, avgConsultation: '24m', patientsChange: '+12%', consultationChange: '-5%',
  },
  {
    id: 'petshop', name: 'Pawlink Pet Shop', role: 'PetShop',
    bio: 'Providing premium care, organic treats, and finding forever homes for our furry friends since 2015.',
    profilePhoto: '/petshop-default.jpg', totalAdoptions: 12, rating: 4.3, monthlyVisits: 843,
  },
  {
    id: 'admin', name: 'Mosfa Admin', role: 'Admin', profilePhoto: null,
  },
]

const UserContext = createContext(null)

export const UserProvider = ({ children }) => {
  const [user, setUser] = useState(MOCK_USERS[0])

  // ── Cart state — persists across page navigation ──────────────────────────
  // cart: [{ id, name, price, discount, image, tag, qty }]
  // TODO: replace with GET /api/cart on mount, POST/PATCH/DELETE per action
  const [cart, setCart] = useState([])
  const [cartOpen, setCartOpen] = useState(false)

  const addToCart = (product) => {
    setCart(prev => {
      const existing = prev.find(i => i.id === product.id)
      if (existing) return prev.map(i => i.id === product.id ? { ...i, qty: i.qty + 1 } : i)
      return [...prev, { id: product.id, name: product.name, price: product.price, discount: product.discount, image: product.image, tag: product.tag, qty: 1 }]
    })
    setCartOpen(true) // open drawer on add
    // TODO: POST /api/cart { productId: product.id, qty: 1 }
  }

  const removeFromCart = (productId) => {
    setCart(prev => prev.filter(i => i.id !== productId))
    // TODO: DELETE /api/cart/:productId
  }

  const updateCartQty = (productId, qty) => {
    if (qty < 1) { removeFromCart(productId); return }
    setCart(prev => prev.map(i => i.id === productId ? { ...i, qty } : i))
    // TODO: PATCH /api/cart/:productId { qty }
  }

  const clearCart = () => {
    setCart([])
    // TODO: DELETE /api/cart
  }

  const cartCount = cart.reduce((sum, i) => sum + i.qty, 0)
  const cartTotal = cart.reduce((sum, i) => {
    const fp = i.discount > 0 ? i.price * (1 - i.discount / 100) : i.price
    return sum + fp * i.qty
  }, 0)

  // ── User state ─────────────────────────────────────────────────────────────
  const switchUser = (id) => {
    const selected = MOCK_USERS.find(u => u.id === id)
    if (selected) setUser(selected)
  }
  const updateUser = (fields) => setUser(prev => ({ ...prev, ...fields }))
  const logout = () => { setUser(null); clearCart() }

  // TODO: replace the above with backend version when API is ready:
  // - useState(null) as initial user
  // - useEffect: fetch('/api/me') with Bearer token on mount
  // - updateUser: PATCH /api/me
  // - logout: localStorage.removeItem('token') + setUser(null)

  return (
    <UserContext.Provider value={{
      user, updateUser, switchUser, logout,
      cart, cartOpen, setCartOpen, cartCount, cartTotal,
      addToCart, removeFromCart, updateCartQty, clearCart,
    }}>
      {children}
    </UserContext.Provider>
  )
}

export const useUser = () => useContext(UserContext)