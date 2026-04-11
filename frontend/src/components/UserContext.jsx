import { createContext, useContext, useState, useEffect } from "react";

const UserContext = createContext(null);

export const UserProvider = ({ children }) => {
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
      if (stored) {
        try {
          setUser(JSON.parse(stored));
        } catch {}
      }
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

  const updateUser = (fields) => {
    setUser((prev) => {
      const updated = { ...prev, ...fields };
      localStorage.setItem("user", JSON.stringify(updated));
      return updated;
    });
  };

  const BASE_URL = "http://localhost:3000/api";
  const getToken = () => localStorage.getItem("token");

  const syncCart = async (action, productId, quantity) => {
    const token = getToken();
    if (!token || !user) throw new Error("Not authenticated");

    try {
      let response;
      if (action === "add") {
        response = await fetch(`${BASE_URL}/cart`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ productId, quantity }),
        });
      } else if (action === "update") {
        response = await fetch(`${BASE_URL}/cart/${productId}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ quantity }),
        });
      } else if (action === "remove") {
        response = await fetch(`${BASE_URL}/cart/${productId}`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        });
      } else if (action === "clear") {
        response = await fetch(`${BASE_URL}/cart`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        });
      }

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
    } catch (err) {
      console.error("Cart sync error:", err);
      throw err;
    }
  };

  const syncWishlist = async (action, productId) => {
  const token = getToken();
  const storedUser = JSON.parse(localStorage.getItem("user"));
  if (!token || !storedUser) return;

  try {
    if (action === "add") {
      await fetch(`${BASE_URL}/wishlist/product`, {  // ← add /product
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ productId }),
      });
    } else if (action === "remove") {
      await fetch(`${BASE_URL}/wishlist/product/${productId}`, {  // ← add /product/
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
    }
  } catch (err) {
    console.error("Wishlist sync error:", err);
  }
};
  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);

  const addToCart = async (product) => {
    const existing = cart.find((i) => i.id === product._id);
    const previousCart = [...cart]; // Save for rollback

    // Optimistic update first
    setCart((prev) => {
      const ex = prev.find((i) => i.id === product._id);
      if (ex) {
        return prev.map((i) =>
          i.id === product._id ? { ...i, qty: i.qty + 1 } : i,
        );
      }
      return [
        ...prev,
        {
          id: product._id,
          name: product.name,
          price: product.price,
          discount: product.discount,
          image: product.image,
          tag: product.category,
          qty: 1,
        },
      ];
    });
    setCartOpen(true);

    // Then sync with server
    try {
      if (existing) {
        await syncCart("update", product._id, existing.qty + 1);
      } else {
        await syncCart("add", product._id, 1);
      }
    } catch (err) {
      // Rollback on error
      console.error("Cart sync failed, rolling back:", err);
      setCart(previousCart);
      alert("Failed to add item to cart. Please try again.");
    }
  };

  const removeFromCart = (productId) => {
    syncCart("remove", productId);
    setCart((prev) => prev.filter((i) => i.id !== productId));
  };

  const updateCartQty = (productId, qty) => {
    if (qty < 1) {
      removeFromCart(productId);
      return;
    }
    syncCart("update", productId, qty);
    setCart((prev) =>
      prev.map((i) => (i.id === productId ? { ...i, qty } : i)),
    );
  };

  const clearCart = () => {
    syncCart("clear");
    setCart([]);
  };

  const logout = () => {
    setUser(null);
    clearCart();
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
        syncWishlist,
      }}
    >
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => useContext(UserContext);
