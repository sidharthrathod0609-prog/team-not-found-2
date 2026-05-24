const express = require("express");
const router = express.Router();
const { v4: uuidv4 } = require("uuid");
const { getClient } = require("../config/db");

// Helper to get userId from headers
const getUserId = async (req) => {
  const token = req.headers["authorization"];
  if (!token) return null;
  const db = getClient();
  return await db.get(`session:${token}`);
};

// Create Order (Mock Payment Confirmation & Persistence)
router.post("/order", async (req, res) => {
  try {
    const { items, billingAddress, paymentMethod, paymentDetails, subtotal, discount, total } = req.body;
    if (!items || items.length === 0 || !billingAddress) {
      return res.status(400).json({ error: "Missing required order details" });
    }

    const db = getClient();
    const userId = await getUserId(req) || "guest";

    const orderId = `order:${uuidv4()}`;
    const orderDetails = {
      id: orderId,
      userId,
      items,
      billingAddress,
      paymentMethod: paymentMethod || "card",
      paymentStatus: "paid", // auto-mock payment success
      paymentDetails: paymentDetails || { last4: "4242", brand: "visa" },
      subtotal,
      discount,
      total,
      status: "Processing",
      createdAt: new Date().toISOString()
    };

    // Save order in Valkey JSON
    await db.call("JSON.SET", orderId, "$", JSON.stringify(orderDetails));

    // Save order in user orders list (set/list representation)
    const userOrdersKey = `user_orders:${userId}`;
    await db.sadd(userOrdersKey, orderId);

    // Track purchase analytics for products
    for (const item of items) {
      // zincrby product_views by 10 for purchases
      await db.zincrby("product_views", 10, item.id);
      
      // Update inventory and sales
      const fullKey = item.id.startsWith("product:") ? item.id : `product:${item.id}`;
      const dataStr = await db.call("JSON.GET", fullKey);
      if (dataStr) {
        const product = JSON.parse(dataStr);
        product.inventory = Math.max(0, (product.inventory || 10) - item.quantity);
        product.sold = (product.sold || 0) + item.quantity;
        await db.call("JSON.SET", fullKey, "$", JSON.stringify(product));
      }
    }

    // Clear cart after checkout
    const token = req.headers["authorization"] || req.headers["x-guest-token"] || "guest-session";
    await db.del(`cart:${token}`);

    res.status(201).json({ message: "Order placed successfully", orderId, order: orderDetails });
  } catch (err) {
    console.error("Order error:", err);
    res.status(500).json({ error: "Server error placing order" });
  }
});

// Fetch Order History
router.get("/history", async (req, res) => {
  try {
    const db = getClient();
    const userId = await getUserId(req) || "guest";

    const userOrdersKey = `user_orders:${userId}`;
    const orderKeys = await db.smembers(userOrdersKey);

    const orders = [];
    for (const key of orderKeys) {
      const dataStr = await db.call("JSON.GET", key);
      if (dataStr) {
        orders.push(JSON.parse(dataStr));
      }
    }

    // Sort by createdAt descending
    orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    res.json(orders);
  } catch (err) {
    console.error("Fetch orders history error:", err);
    res.status(500).json({ error: "Server error fetching order history" });
  }
});

module.exports = router;
