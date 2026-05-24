import React, { createContext, useContext, useState, useEffect } from "react";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem("token") || null);
  const [loading, setLoading] = useState(true);
  const [wishlist, setWishlist] = useState(JSON.parse(localStorage.getItem("wishlist")) || []);

  useEffect(() => {
    const fetchUser = async () => {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const response = await fetch("/api/auth/me", {
          headers: {
            Authorization: token,
          },
        });
        if (response.ok) {
          const data = await response.json();
          setUser(data);
          if (data.wishlist) {
            setWishlist(data.wishlist);
          }
        } else {
          // Token expired or invalid
          logout();
        }
      } catch (err) {
        console.error("Error fetching user session:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchUser();
  }, [token]);

  useEffect(() => {
    localStorage.setItem("wishlist", JSON.stringify(wishlist));
    // If user is logged in, optionally sync wishlist to profile
    if (user && token) {
      const syncWishlist = async () => {
        try {
          await fetch("/api/auth/profile", {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              Authorization: token,
            },
            body: JSON.stringify({ wishlist }),
          });
        } catch (err) {
          console.error("Failed to sync wishlist to backend:", err);
        }
      };
      syncWishlist();
    }
  }, [wishlist, user, token]);

  const login = async (email, password) => {
    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || "Login failed");
    }

    localStorage.setItem("token", data.token);
    setToken(data.token);
    setUser(data.user);
    return data.user;
  };

  const register = async (email, password, firstName, lastName) => {
    const response = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password, firstName, lastName }),
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || "Registration failed");
    }

    // Auto login
    return await login(email, password);
  };

  const logout = async () => {
    if (token) {
      try {
        await fetch("/api/auth/logout", {
          method: "POST",
          headers: { Authorization: token },
        });
      } catch (err) {
        console.error("Logout error on backend:", err);
      }
    }
    localStorage.removeItem("token");
    setToken(null);
    setUser(null);
    setWishlist([]);
  };

  const updateProfile = async (profileData) => {
    if (!token) throw new Error("Not authenticated");
    const response = await fetch("/api/auth/profile", {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: token,
      },
      body: JSON.stringify(profileData),
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || "Failed to update profile");
    }

    setUser(data.user);
    return data.user;
  };

  const addAddress = async (addressData) => {
    if (!token) throw new Error("Not authenticated");
    const response = await fetch("/api/auth/address", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: token,
      },
      body: JSON.stringify(addressData),
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || "Failed to add address");
    }

    setUser(data.user);
    return data.user;
  };

  const toggleWishlist = (productId) => {
    setWishlist((prev) => {
      if (prev.includes(productId)) {
        return prev.filter((id) => id !== productId);
      } else {
        return [...prev, productId];
      }
    });
  };

  const forgotPassword = async (email) => {
    const response = await fetch("/api/auth/forgot-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || "Forgot password request failed");
    }
    return data.message;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        wishlist,
        login,
        register,
        logout,
        updateProfile,
        addAddress,
        toggleWishlist,
        forgotPassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
