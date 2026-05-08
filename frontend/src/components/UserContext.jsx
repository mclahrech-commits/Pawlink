import { createContext, useContext, useState, useEffect, useRef } from "react";

const UserContext = createContext(null);

const decodeBase64Url = (value) => {
  const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
  const paddingLength = (4 - (base64.length % 4)) % 4;
  return atob(base64.padEnd(base64.length + paddingLength, "="));
};

export const UserProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const didInitAuth = useRef(false);
  const wishlistLoadedRef = useRef(false);

  useEffect(() => {
    if (didInitAuth.current) return;
    didInitAuth.current = true;

    const publicAuthPaths = new Set(["/login", "/register", "/admin/login"]);
    if (publicAuthPaths.has(window.location.pathname)) {
      setLoading(false);
      return;
    }

    const init = async () => {
      const token = localStorage.getItem("token");
      const stored = localStorage.getItem("user");
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const tokenParts = token.split(".");
        if (tokenParts.length !== 3) throw new Error("Malformed token");

        const payload = JSON.parse(decodeBase64Url(tokenParts[1]));
        if (payload?.exp && Date.now() >= payload.exp * 1000) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          setUser(null);
          setLoading(false);
          return;
        }
      } catch {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        setUser(null);
        setLoading(false);
        return;
      }

      // Seed state from localStorage first so UI is instant
      if (stored) {
        try {
          setUser(JSON.parse(stored));
        } catch (err) {
          console.error("Failed to parse stored user:", err);
        }
      }

      try {
        const res = await fetch("http://localhost:3000/api/auth/me", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          if (data.success && data.user) {
            // ✅ MERGE: never overwrite wishlist with an empty array from /auth/me
            // Use /auth/me wishlist if it returned items, otherwise keep
            // whatever is already in state (from localStorage or loadWishlist)
            setUser((prev) => {
              const merged = {
                ...data.user,
                wishlist: data.user.wishlist?.length
                  ? data.user.wishlist
                  : prev?.wishlist || [],
                productWishlist: data.user.productWishlist?.length
                  ? data.user.productWishlist
                  : prev?.productWishlist || [],
              };
              localStorage.setItem("user", JSON.stringify(merged));
              return merged;
            });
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
      const updated = { ...(prev || {}), ...fields };
      localStorage.setItem("user", JSON.stringify(updated));
      return updated;
    });
  };

  const BASE_URL = "http://localhost:3000/api";
  const getToken = () => localStorage.getItem("token");

  useEffect(() => {
    const token = getToken();
    const userId = user?._id;
    const userRole = user?.role;

    if (!userId || !token || userRole !== "user") return;

    // Only load wishlist once per session — prevents stale API responses
    // from overwriting optimistic heart toggle updates
    if (wishlistLoadedRef.current) return;
    wishlistLoadedRef.current = true;

    const loadWishlist = async () => {
      try {
        const res = await fetch(`${BASE_URL}/wishlist`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) return;
        const data = await res.json();
        if (!data.success || !Array.isArray(data.data)) return;

        const productWishlist = [];
        const wishlist = [];

        data.data.forEach((item) => {
          if (item.type === "product" && item._id)
            productWishlist.push(String(item._id));
          if (item.type === "animal" && item._id)
            wishlist.push(String(item._id));
        });

        updateUser({ productWishlist, wishlist });
      } catch (err) {
        console.error("Failed to load wishlist:", err);
      }
    };

    const loadCart = async () => {
      try {
        const res = await fetch(`${BASE_URL}/cart`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) return;
        const data = await res.json();
        if (!data.success || !Array.isArray(data.data)) return;

        const cartItems = data.data.map((item) => ({
          id: item.product?._id || item.product || "",
          name: item.product?.name || "",
          price: item.product?.price || 0,
          discount: item.product?.discount || 0,
          image: item.product?.image || item.product?.images?.[0] || "",
          tag: item.product?.category || "",
          qty: item.quantity || 1,
        }));

        setCart(cartItems);
      } catch (err) {
        console.error("Failed to load cart:", err);
      }
    };

    loadWishlist();
    loadCart();
  }, [user?._id, user?.role]);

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
    if (!token) throw new Error("No authentication token available");

    try {
      let response;
      if (action === "add") {
        response = await fetch(`${BASE_URL}/wishlist/product`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ productId }),
        });
      } else if (action === "remove") {
        response = await fetch(`${BASE_URL}/wishlist/product/${productId}`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        });
      }

      if (!response?.ok) {
        const errorData = await response?.text().catch(() => "");
        throw new Error(
          `HTTP error! status: ${response?.status}, body: ${errorData}`
        );
      }

      return await response.json();
    } catch (err) {
      console.error("Wishlist sync error:", err);
      throw err;
    }
  };

  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);

  const addToCart = async (product) => {
    const existing = cart.find((i) => i.id === product._id);
    const previousCart = [...cart];

    setCart((prev) => {
      const ex = prev.find((i) => i.id === product._id);
      if (ex) {
        return prev.map((i) =>
          i.id === product._id ? { ...i, qty: i.qty + 1 } : i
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

    try {
      if (existing) {
        await syncCart("update", product._id, existing.qty + 1);
      } else {
        await syncCart("add", product._id, 1);
      }
    } catch (err) {
      console.error("Cart sync failed, rolling back:", err);
      setCart(previousCart);
      alert("Failed to add item to cart. Please try again.");
    }
  };

  const removeFromCart = async (productId) => {
    const previousCart = [...cart];
    try {
      await syncCart("remove", productId);
      setCart((prev) => prev.filter((i) => i.id !== productId));
    } catch (err) {
      console.error("Failed to remove from cart:", err);
      setCart(previousCart);
      alert("Failed to remove item from cart. Please try again.");
    }
  };

  const updateCartQty = async (productId, qty) => {
    if (qty < 1) {
      await removeFromCart(productId);
      return;
    }

    const previousCart = [...cart];
    try {
      await syncCart("update", productId, qty);
      setCart((prev) =>
        prev.map((i) => (i.id === productId ? { ...i, qty } : i))
      );
    } catch (err) {
      console.error("Failed to update cart quantity:", err);
      setCart(previousCart);
      alert("Failed to update cart quantity. Please try again.");
    }
  };

  const clearCart = async () => {
    const previousCart = [...cart];
    try {
      await syncCart("clear");
      setCart([]);
    } catch (err) {
      console.error("Failed to clear cart:", err);
      setCart(previousCart);
      alert("Failed to clear cart. Please try again.");
    }
  };

  const logout = () => {
    setUser(null);
    clearCart();
    wishlistLoadedRef.current = false;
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
        setUser,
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

// eslint-disable-next-line react-refresh/only-export-components
export const useUser = () => useContext(UserContext);