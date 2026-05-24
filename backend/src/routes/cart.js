const express = require("express");
const router = express.Router();
const { getClient } = require("../config/db");

// Middleware to resolve cart owner id
const getCartId = async (req) => {
  const token = req.headers["authorization"];
  if (token) {
    const db = getClient();
    const userId = await db.get(`session:${token}`);
    if (userId) return `cart:${userId}`;
  }
  
  // Use a temporary session identifier or guest token if provided
  const guestToken = req.headers["x-guest-token"] || "guest-session";
  return `cart:${guestToken}`;
};

// Get cart
router.get("/", async (req, res) => {
  try {
    const db = getClient();
    const cartId = await getCartId(req);
    const rawCart = await db.hgetall(cartId); // returns { [productId]: quantity }
    
    const items = [];
    for (const [productId, qtyStr] of Object.entries(rawCart)) {
      const quantity = parseInt(qtyStr);
      // Fetch product details
      const productDataStr = await db.call("JSON.GET", `product:${productId}`);
      if (productDataStr) {
        const product = JSON.parse(productDataStr);
        items.push({
          product,
          quantity
        });
      }
    }
    
    res.json({ cartId, items });
  } catch (err) {
    console.error("Error fetching cart:", err);
    res.status(500).json({ error: "Server error fetching cart" });
  }
});

// Add item to cart
router.post("/items", async (req, res) => {
  try {
    const { productId, quantity } = req.body;
    if (!productId || !quantity) {
      return res.status(400).json({ error: "Product ID and quantity are required" });
    }
    
    const db = getClient();
    const cartId = await getCartId(req);
    
    // Add quantity
    const currentQtyStr = await db.hget(cartId, productId);
    const currentQty = currentQtyStr ? parseInt(currentQtyStr) : 0;
    const newQty = currentQty + parseInt(quantity);
    
    await db.hset(cartId, productId, String(newQty));
    await db.expire(cartId, 604800); // 7 days TTL
    
    res.json({ message: "Item added to cart", productId, quantity: newQty });
  } catch (err) {
    console.error("Error adding to cart:", err);
    res.status(500).json({ error: "Server error adding to cart" });
  }
});

// Update item quantity
router.patch("/items/:productId", async (req, res) => {
  try {
    const { productId } = req.params;
    const { quantity } = req.body;
    if (quantity === undefined || quantity <= 0) {
      return res.status(400).json({ error: "Valid quantity is required" });
    }
    
    const db = getClient();
    const cartId = await getCartId(req);
    
    await db.hset(cartId, productId, String(quantity));
    res.json({ message: "Cart updated", productId, quantity });
  } catch (err) {
    console.error("Error updating cart item:", err);
    res.status(500).json({ error: "Server error updating cart item" });
  }
});

// Remove item from cart
router.delete("/items/:productId", async (req, res) => {
  try {
    const { productId } = req.params;
    const db = getClient();
    const cartId = await getCartId(req);
    
    await db.hdel(cartId, productId);
    res.json({ message: "Item removed from cart", productId });
  } catch (err) {
    console.error("Error removing from cart:", err);
    res.status(500).json({ error: "Server error removing from cart" });
  }
});

// Clear cart
router.delete("/", async (req, res) => {
  try {
    const db = getClient();
    const cartId = await getCartId(req);
    await db.del(cartId);
    res.json({ message: "Cart cleared" });
  } catch (err) {
    console.error("Error clearing cart:", err);
    res.status(500).json({ error: "Server error clearing cart" });
  }
});

module.exports = router;
