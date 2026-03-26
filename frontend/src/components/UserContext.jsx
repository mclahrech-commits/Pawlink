import { createContext, useContext, useState, useEffect } from "react";

const UserContext = createContext(null);

export const UserProvider = ({ children }) => {
  // ── Auth / User state ──────────────────────────────────────────────────────
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const init = async () => {
      const token = localStorage.getItem("token");
      const stored = localStorage.getItem("user");

      if (!token) {
        setLoading(false);
        return;
      }

      // Hydrate immediately from localStorage so UI isn't blank on refresh
      if (stored) {
        try {
          setUser(JSON.parse(stored));
        } catch {
          /* corrupted — ignore */
        }
      }

      // Then fetch fresh data from the backend
      try {
        const res = await fetch("http://localhost:3000/api/auth/me", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          if (data.success && data.user) {
            setUser(data.user);
            localStorage.setItem("user", JSON.stringify(data.user));
          }
        } else if (res.status === 401) {
          // Token expired — clean up
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          setUser(null);
        }
      } catch (err) {
        console.error("Failed to refresh user from API:", err);
      } finally {
        setLoading(false);
      }
    };

    init();
  }, []);

  // Merge partial updates into current user (called after a successful PUT)
  const updateUser = (fields) => {
    setUser((prev) => {
      const updated = { ...prev, ...fields };
      localStorage.setItem("user", JSON.stringify(updated));
      return updated;
    });
  };

  



  // ── Cart state — persists across page navigation ──────────────────────────
  // cart: [{ id, name, price, discount, image, tag, qty }]
  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);

  const addToCart = (product) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.id === product.id);
      if (existing)
        return prev.map((i) =>
          i.id === product.id ? { ...i, qty: i.qty + 1 } : i,
        );
      return [
        ...prev,
        {
          id: product.id,
          name: product.name,
          price: product.price,
          discount: product.discount,
          image: product.image,
          tag: product.tag,
          qty: 1,
        },
      ];
    });
    setCartOpen(true); // open drawer on add
  };

  const removeFromCart = (productId) => {
    setCart((prev) => prev.filter((i) => i.id !== productId));
  };

  const updateCartQty = (productId, qty) => {
    if (qty < 1) {
      removeFromCart(productId);
      return;
    }
    setCart((prev) =>
      prev.map((i) => (i.id === productId ? { ...i, qty } : i)),
    );
  };

  const clearCart = () => {
    setCart([]);
  };

  const logout = () => {
    setUser(null);
    clearCart();          // ← no args, clearCart takes none
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  };

  const cartCount = cart.reduce((sum, i) => sum + i.qty, 0);
  const cartTotal = cart.reduce((sum, i) => {
    const fp = i.discount > 0 ? i.price * (1 - i.discount / 100) : i.price;
    return sum + fp * i.qty;
  }, 0);

  return (
    <UserContext.Provider
      value={{
        user,
        loading,
        updateUser,
        logout,
        cart,
        cartOpen,
        setCartOpen,
        cartCount,
        cartTotal,
        addToCart,
        removeFromCart,
        updateCartQty,
        clearCart,
      }}
    >
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => useContext(UserContext);
