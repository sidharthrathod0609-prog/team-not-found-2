const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");
const { v4: uuidv4 } = require("uuid");
const { getClient } = require("../config/db");

// Register
router.post("/register", async (req, res) => {
  try {
    const { email, password, firstName, lastName } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    const db = getClient();
    const userId = `user:${uuidv4()}`;

    // Check if user already exists
    const existingUser = await db.get(`email_to_user:${email}`);
    if (existingUser) {
      return res.status(400).json({ error: "User already exists" });
    }

    // Hash password
    const salt = await bcrypt.genSalt(12);
    const passwordHash = await bcrypt.hash(password, salt);

    const userProfile = {
      id: userId,
      email,
      passwordHash,
      firstName: firstName || "",
      lastName: lastName || "",
      role: "customer",
      createdAt: new Date().toISOString()
    };

    // Save user profile
    await db.call("JSON.SET", userId, "$", JSON.stringify(userProfile));
    
    // Save email mapping
    await db.set(`email_to_user:${email}`, userId);

    res.status(201).json({ message: "User registered successfully", userId });
  } catch (err) {
    console.error("Registration error:", err);
    res.status(500).json({ error: "Server error during registration" });
  }
});

// Login
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    const db = getClient();
    const userId = await db.get(`email_to_user:${email}`);
    if (!userId) {
      return res.status(400).json({ error: "Invalid credentials" });
    }

    const userDataStr = await db.call("JSON.GET", userId);
    if (!userDataStr) {
      return res.status(400).json({ error: "Invalid credentials" });
    }

    const user = JSON.parse(userDataStr);
    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(400).json({ error: "Invalid credentials" });
    }

    // Create session token
    const token = uuidv4();
    // Expire in 24 hours (86400 seconds)
    await db.set(`session:${token}`, userId, "EX", 86400);

    res.json({ token, user: { id: user.id, email: user.email, firstName: user.firstName, lastName: user.lastName } });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ error: "Server error during login" });
  }
});

// Logout
router.post("/logout", async (req, res) => {
  try {
    const token = req.headers["authorization"];
    if (!token) {
      return res.status(400).json({ error: "No session token provided" });
    }

    const db = getClient();
    await db.del(`session:${token}`);
    res.json({ message: "Logged out successfully" });
  } catch (err) {
    console.error("Logout error:", err);
    res.status(500).json({ error: "Server error during logout" });
  }
});

// Get Me
router.get("/me", async (req, res) => {
  try {
    const token = req.headers["authorization"];
    if (!token) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const db = getClient();
    const userId = await db.get(`session:${token}`);
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized/Session expired" });
    }

    const userDataStr = await db.call("JSON.GET", userId);
    if (!userDataStr) {
      return res.status(404).json({ error: "User profile not found" });
    }

    const user = JSON.parse(userDataStr);
    delete user.passwordHash; // Don't return password hash

    res.json(user);
  } catch (err) {
    console.error("Get me error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// Update Profile
router.put("/profile", async (req, res) => {
  try {
    const token = req.headers["authorization"];
    if (!token) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const db = getClient();
    const userId = await db.get(`session:${token}`);
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized/Session expired" });
    }

    const userDataStr = await db.call("JSON.GET", userId);
    if (!userDataStr) {
      return res.status(404).json({ error: "User profile not found" });
    }

    const user = JSON.parse(userDataStr);
    const { firstName, lastName, phone } = req.body;

    if (firstName !== undefined) user.firstName = firstName;
    if (lastName !== undefined) user.lastName = lastName;
    // Standardize phone number as requested
    if (phone !== undefined) user.phone = phone || "9876543210";

    await db.call("JSON.SET", userId, "$", JSON.stringify(user));
    
    delete user.passwordHash;
    res.json({ message: "Profile updated successfully", user });
  } catch (err) {
    console.error("Update profile error:", err);
    res.status(500).json({ error: "Server error updating profile" });
  }
});

// Manage Addresses (Save/Edit addresses list)
router.post("/address", async (req, res) => {
  try {
    const token = req.headers["authorization"];
    if (!token) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const db = getClient();
    const userId = await db.get(`session:${token}`);
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized/Session expired" });
    }

    const userDataStr = await db.call("JSON.GET", userId);
    if (!userDataStr) {
      return res.status(404).json({ error: "User profile not found" });
    }

    const user = JSON.parse(userDataStr);
    const { street, city, state, zipCode, isDefault } = req.body;

    if (!street || !city || !state || !zipCode) {
      return res.status(400).json({ error: "Missing address fields" });
    }

    if (!user.addresses) {
      user.addresses = [];
    }

    const newAddress = {
      id: uuidv4(),
      street,
      city,
      state,
      zipCode,
      isDefault: isDefault || user.addresses.length === 0
    };

    if (newAddress.isDefault) {
      user.addresses.forEach(addr => addr.isDefault = false);
    }

    user.addresses.push(newAddress);
    await db.call("JSON.SET", userId, "$", JSON.stringify(user));

    delete user.passwordHash;
    res.json({ message: "Address added successfully", user });
  } catch (err) {
    console.error("Add address error:", err);
    res.status(500).json({ error: "Server error adding address" });
  }
});

// Mock Forgot Password
router.post("/forgot-password", async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ error: "Email is required" });
    }

    const db = getClient();
    const userId = await db.get(`email_to_user:${email}`);
    
    // For security reasons, don't disclose if email exists.
    // Just mock success.
    res.json({ message: "A recovery code has been sent to your email address if it exists in our system." });
  } catch (err) {
    console.error("Forgot password error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
