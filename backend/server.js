const express = require("express");
const cors = require("cors");
require("dotenv").config();
const { seedDatabase } = require("./src/data/seedData");

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
const authRouter = require("./src/routes/auth");
const productsRouter = require("./src/routes/products");
const cartRouter = require("./src/routes/cart");
const checkoutRouter = require("./src/routes/checkout");

app.use("/api/auth", authRouter);
app.use("/api/products", productsRouter);
app.use("/api/cart", cartRouter);
app.use("/api/checkout", checkoutRouter);

// Health check endpoint
app.get("/health", (req, res) => {
  res.json({ status: "ok", time: new Date() });
});

// Seed data and start server
const startServer = async () => {
  try {
    // Seed initial data (categories and products)
    await seedDatabase();
    
    app.listen(PORT, () => {
      console.log(`Backend server is running on port ${PORT}`);
    });
  } catch (err) {
    console.error("Failed to start server:", err);
    process.exit(1);
  }
};

startServer();
