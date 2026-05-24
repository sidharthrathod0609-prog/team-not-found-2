import React, { createContext, useContext, useState, useEffect } from "react";
import { useAuth } from "./AuthContext";

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const { token, user } = useAuth();
  const [cartItems, setCartItems] = useState([]);
  const [guestToken, setGuestToken] = useState(localStorage.getItem("guestToken") || null);
  const [loading, setLoading] = useState(true);
  const [coupon, setCoupon] = useState(null); // { code, percentage }
  const [couponError, setCouponError] = useState("");

  // Initialize guest token if not present
  useEffect(() => {
    if (!guestToken) {
      const newToken = "guest-" + Math.random().toString(36).substring(2, 15);
      localStorage.setItem("guestToken", newToken);
      setGuestToken(newToken);
    }
  }, [guestToken]);

  const getHeaders = () => {
    const headers = { "Content-Type": "application/json" };
    if (token) {
      headers["Authorization"] = token;
    } else if (guestToken) {
      headers["x-guest-token"] = guestToken;
    }
    return headers;
  };

  const fetchCart = async () => {
    try {
      const response = await fetch("/api/cart", {
        headers: getHeaders(),
      });
      if (response.ok) {
        const data = await response.json();
        setCartItems(data.items || []);
      }
    } catch (err) {
      console.error("Error fetching cart from server:", err);
    } finally {
      setLoading(false);
    }
  };

  // Fetch cart whenever token or guestToken changes
  useEffect(() => {
    if (guestToken || token) {
      fetchCart();
    }
  }, [token, guestToken]);

  const addToCart = async (productId, quantity = 1) => {
    try {
      const response = await fetch("/api/cart/items", {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify({ productId, quantity }),
      });
      if (response.ok) {
        await fetchCart();
        // Trigger tracking view/event on backend
        await fetch("/api/products/track", {
          method: "POST",
          headers: getHeaders(),
          body: JSON.stringify({ productId, eventType: "cart_add" }),
        });
      }
    } catch (err) {
      console.error("Error adding to cart:", err);
    }
  };

  const updateQuantity = async (productId, quantity) => {
    if (quantity <= 0) {
      return removeFromCart(productId);
    }
    try {
      const response = await fetch(`/api/cart/items/${productId}`, {
        method: "PATCH",
        headers: getHeaders(),
        body: JSON.stringify({ quantity }),
      });
      if (response.ok) {
        await fetchCart();
      }
    } catch (err) {
      console.error("Error updating cart quantity:", err);
    }
  };

  const removeFromCart = async (productId) => {
    try {
      const response = await fetch(`/api/cart/items/${productId}`, {
        method: "DELETE",
        headers: getHeaders(),
      });
      if (response.ok) {
        await fetchCart();
      }
    } catch (err) {
      console.error("Error removing item from cart:", err);
    }
  };

  const clearCart = async () => {
    try {
      const response = await fetch("/api/cart", {
        method: "DELETE",
        headers: getHeaders(),
      });
      if (response.ok) {
        setCartItems([]);
        setCoupon(null);
      }
    } catch (err) {
      console.error("Error clearing cart:", err);
    }
  };

  const applyCoupon = (code) => {
    setCouponError("");
    const upperCode = code.toUpperCase().trim();
    if (upperCode === "VALKEY10") {
      setCoupon({ code: "VALKEY10", percentage: 10 });
      return true;
    } else if (upperCode === "VALKEY20") {
      setCoupon({ code: "VALKEY20", percentage: 20 });
      return true;
    } else if (upperCode === "HACKATHON50") {
      setCoupon({ code: "HACKATHON50", percentage: 50 });
      return true;
    } else {
      setCouponError("Invalid coupon code");
      return false;
    }
  };

  const removeCoupon = () => {
    setCoupon(null);
    setCouponError("");
  };

  // Calculations
  const subtotal = cartItems.reduce((acc, item) => {
    const price = item.product?.price?.amount || 0;
    return acc + price * item.quantity;
  }, 0);

  const discount = coupon ? (subtotal * coupon.percentage) / 100 : 0;
  const shipping = subtotal > 50 || subtotal === 0 ? 0 : 5.99;
  const total = subtotal - discount + shipping;

  return (
    <CartContext.Provider
      value={{
        cartItems,
        loading,
        subtotal,
        discount,
        shipping,
        total,
        coupon,
        couponError,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        applyCoupon,
        removeCoupon,
        fetchCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
