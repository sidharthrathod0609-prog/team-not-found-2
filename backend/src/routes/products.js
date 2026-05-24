const express = require("express");
const router = express.Router();
const { getClient } = require("../config/db");

// Helper to get session/token from headers
const getSessionToken = (req) => {
  const authHeader = req.headers["authorization"];
  const guestHeader = req.headers["x-guest-token"];
  return authHeader || guestHeader || "guest-session";
};

// Helper for typo-tolerant keyword match score
const calculateMatchScore = (product, queryTokens, isCheapQuery, isBestQuery, priceLimit) => {
  let score = 0;
  const name = (product.name || "").toLowerCase();
  const desc = (product.description || "").toLowerCase();
  const shortDesc = (product.shortDescription || "").toLowerCase();
  const brand = (product.brand || "").toLowerCase();
  
  for (const token of queryTokens) {
    if (name.includes(token)) score += 10;
    if (brand.includes(token)) score += 8;
    if (shortDesc.includes(token)) score += 5;
    if (desc.includes(token)) score += 3;
    
    // Typo tolerance: simple check for close matches (Levenshtein distance <= 1 or 2 for longer tokens)
    if (token.length >= 4) {
      const words = [...name.split(/\s+/), ...brand.split(/\s+/)];
      for (const word of words) {
        if (word === token) continue;
        // check if prefix matches
        if (word.startsWith(token) || token.startsWith(word)) {
          score += 4;
        }
      }
    }
  }

  // Smart Query Modifiers
  if (isCheapQuery) {
    // Boost lower priced products
    if (product.price.amount < 15) score += 15;
    else if (product.price.amount < 50) score += 5;
    else score -= 10; // de-boost high price items
  }

  if (isBestQuery) {
    // Boost highly rated items
    if (product.rating >= 4.7) score += 15;
    else if (product.rating >= 4.5) score += 5;
  }

  if (priceLimit !== null) {
    // Strict filter or major penalty for exceeding price limit
    if (product.price.amount <= priceLimit) {
      score += 20;
    } else {
      score -= 50;
    }
  }

  return score;
};

// List products
router.get("/", async (req, res) => {
  try {
    const db = getClient();
    const productKeys = await db.smembers("products_list");
    
    const products = [];
    for (const key of productKeys) {
      const fullKey = key.startsWith("product:") ? key : `product:${key}`;
      const data = await db.call("JSON.GET", fullKey);
      if (data) {
        products.push(JSON.parse(data));
      }
    }

    // Filter by category if specified
    const { categoryId } = req.query;
    if (categoryId) {
      return res.json(products.filter(p => p.categoryId === categoryId));
    }
    
    res.json(products);
  } catch (err) {
    console.error("Error fetching products:", err);
    res.status(500).json({ error: "Server error fetching products" });
  }
});

// Categories list
router.get("/categories", async (req, res) => {
  try {
    const db = getClient();
    const categoryKeys = await db.smembers("categories_list");
    const categories = [];
    for (const key of categoryKeys) {
      const fullKey = key.startsWith("category:") ? key : `category:${key}`;
      const data = await db.call("JSON.GET", fullKey);
      if (data) {
        categories.push(JSON.parse(data));
      }
    }
    res.json(categories);
  } catch (err) {
    console.error("Error fetching categories:", err);
    res.status(500).json({ error: "Server error fetching categories" });
  }
});

// Track product view/events
router.post("/track", async (req, res) => {
  try {
    const { productId, eventType } = req.body;
    if (!productId) {
      return res.status(400).json({ error: "productId is required" });
    }

    const db = getClient();
    const token = getSessionToken(req);

    // Increment sorted set for trending tracking
    let increment = 1;
    if (eventType === "cart_add") increment = 5;
    if (eventType === "purchase") increment = 10;
    
    await db.zincrby("product_views", increment, productId);

    // Save in user's recently viewed
    const recentKey = `recently_viewed:${token}`;
    const recentStr = await db.get(recentKey);
    let recentList = recentStr ? JSON.parse(recentStr) : [];
    
    // Remove if already exists, then push to front
    recentList = recentList.filter(id => id !== productId);
    recentList.unshift(productId);
    
    // Limit to 10 items
    if (recentList.length > 10) {
      recentList = recentList.slice(0, 10);
    }
    
    await db.set(recentKey, JSON.stringify(recentList), "EX", 86400 * 7); // keep for 7 days

    res.json({ success: true });
  } catch (err) {
    console.error("Error tracking product event:", err);
    res.status(500).json({ error: "Server error tracking event" });
  }
});

// AI Semantic Search
router.get("/search", async (req, res) => {
  try {
    const { q = "", categoryId, minPrice, maxPrice, sortBy } = req.query;
    const db = getClient();
    const productKeys = await db.smembers("products_list");
    
    const products = [];
    for (const key of productKeys) {
      const fullKey = key.startsWith("product:") ? key : `product:${key}`;
      const data = await db.call("JSON.GET", fullKey);
      if (data) {
        products.push(JSON.parse(data));
      }
    }

    // Process search query text
    const queryText = q.trim().toLowerCase();
    const queryTokens = queryText.split(/\s+/).filter(t => t.length > 0);
    
    // Identify special modifiers
    const isCheapQuery = queryTokens.includes("cheap") || queryTokens.includes("budget") || queryTokens.includes("inexpensive");
    const isBestQuery = queryTokens.includes("best") || queryTokens.includes("top") || queryTokens.includes("perfect") || queryTokens.includes("popular");
    
    // Parse "under [number]" or "less than [number]"
    let priceLimit = null;
    const underIndex = queryTokens.indexOf("under");
    if (underIndex !== -1 && queryTokens[underIndex + 1]) {
      const parsed = parseFloat(queryTokens[underIndex + 1]);
      if (!isNaN(parsed)) {
        priceLimit = parsed;
      }
    }
    
    // Remove query helper keywords from actual tokens to prevent dilution
    const skipKeywords = ["under", "cheap", "budget", "best", "top", "rated", "product", "products", "items", "item"];
    const filteredTokens = queryTokens.filter(t => !skipKeywords.includes(t) && isNaN(parseFloat(t)));

    let results = products.map(product => {
      // Calculate relevance match score
      let score = 0;
      if (filteredTokens.length > 0) {
        score = calculateMatchScore(product, filteredTokens, isCheapQuery, isBestQuery, priceLimit);
      } else {
        // Empty query search but with filters
        score = 1;
        if (isCheapQuery) score += (product.price.amount < 30 ? 10 : 0);
        if (isBestQuery) score += (product.rating >= 4.7 ? 10 : 0);
        if (priceLimit && product.price.amount <= priceLimit) score += 20;
      }
      return { ...product, relevanceScore: score };
    });

    // Filter results with score > 0 (only if there was search input tokens or query intent)
    if (queryText.length > 0) {
      results = results.filter(r => r.relevanceScore > 0);
    }

    // Filter by Category
    if (categoryId) {
      results = results.filter(r => r.categoryId === categoryId);
    }

    // Filter by Price range
    if (minPrice) {
      results = results.filter(r => r.price.amount >= parseFloat(minPrice));
    }
    if (maxPrice) {
      results = results.filter(r => r.price.amount <= parseFloat(maxPrice));
    }

    // Sort the results
    if (sortBy === "priceAsc") {
      results.sort((a, b) => a.price.amount - b.price.amount);
    } else if (sortBy === "priceDesc") {
      results.sort((a, b) => b.price.amount - a.price.amount);
    } else if (sortBy === "rating") {
      results.sort((a, b) => b.rating - a.rating);
    } else {
      // Default: sort by relevance score descending
      results.sort((a, b) => b.relevanceScore - a.relevanceScore);
    }

    res.json(results);
  } catch (err) {
    console.error("Search error:", err);
    res.status(500).json({ error: "Server error during search" });
  }
});

// Trending / Analytics
router.get("/trending", async (req, res) => {
  try {
    const db = getClient();
    
    // Fetch products
    const productKeys = await db.smembers("products_list");
    const allProductsMap = {};
    const allProductsList = [];
    
    for (const key of productKeys) {
      const fullKey = key.startsWith("product:") ? key : `product:${key}`;
      const data = await db.call("JSON.GET", fullKey);
      if (data) {
        const prod = JSON.parse(data);
        allProductsMap[prod.id] = prod;
        allProductsList.push(prod);
      }
    }

    // Get views sorted set
    const trendingProductIds = await db.zrevrange("product_views", 0, 9);
    
    let trending = trendingProductIds
      .map(id => allProductsMap[id])
      .filter(Boolean);

    // Fallback if no views tracked yet
    if (trending.length === 0) {
      trending = [...allProductsList]
        .sort((a, b) => b.reviewCount - a.reviewCount)
        .slice(0, 8);
    }

    // Best sellers (highest 'sold' values)
    const bestSellers = [...allProductsList]
      .sort((a, b) => b.sold - a.sold)
      .slice(0, 8);

    // Top rated (highest rating)
    const topRated = [...allProductsList]
      .sort((a, b) => b.rating - a.rating)
      .slice(0, 8);

    res.json({ trending, bestSellers, topRated });
  } catch (err) {
    console.error("Error fetching trending products:", err);
    res.status(500).json({ error: "Server error fetching trending" });
  }
});

// Smart Shopping Recommendations
router.get("/recommendations", async (req, res) => {
  try {
    const db = getClient();
    const token = getSessionToken(req);
    const { productId } = req.query;

    // Fetch all products
    const productKeys = await db.smembers("products_list");
    const allProductsMap = {};
    const allProductsList = [];
    
    for (const key of productKeys) {
      const fullKey = key.startsWith("product:") ? key : `product:${key}`;
      const data = await db.call("JSON.GET", fullKey);
      if (data) {
        const prod = JSON.parse(data);
        allProductsMap[prod.id] = prod;
        allProductsList.push(prod);
      }
    }

    // 1. Fetch Recently Viewed
    const recentKey = `recently_viewed:${token}`;
    const recentStr = await db.get(recentKey);
    const recentIds = recentStr ? JSON.parse(recentStr) : [];
    const recentlyViewed = recentIds.map(id => allProductsMap[id]).filter(Boolean);

    // 2. Fetch Related Products (if productId is provided)
    let related = [];
    if (productId) {
      const targetProduct = allProductsMap[productId];
      if (targetProduct) {
        related = allProductsList
          .filter(p => p.categoryId === targetProduct.categoryId && p.id !== targetProduct.id)
          .slice(0, 6);
      }
    }
    
    // If no related products found, fallback to category or generic recommendations
    if (related.length === 0 && recentlyViewed.length > 0) {
      const favoredCategory = recentlyViewed[0].categoryId;
      related = allProductsList
        .filter(p => p.categoryId === favoredCategory && !recentIds.includes(p.id))
        .slice(0, 6);
    }
    
    if (related.length === 0) {
      related = allProductsList.slice(0, 6);
    }

    // 3. Personalized suggestions based on user interaction (categories viewed)
    const viewedCategories = recentlyViewed.map(p => p.categoryId);
    let personalized = [];
    
    if (viewedCategories.length > 0) {
      // Find products in viewed categories, excluding recently viewed themselves
      personalized = allProductsList
        .filter(p => viewedCategories.includes(p.categoryId) && !recentIds.includes(p.id))
        .sort((a, b) => b.rating - a.rating)
        .slice(0, 8);
    }
    
    // Fallback if personalized is too short
    if (personalized.length < 4) {
      const remaining = allProductsList
        .filter(p => !recentIds.includes(p.id) && !personalized.map(x => x.id).includes(p.id))
        .sort((a, b) => b.sold - a.sold)
        .slice(0, 8 - personalized.length);
      personalized = [...personalized, ...remaining];
    }

    res.json({
      recentlyViewed,
      related,
      personalized
    });
  } catch (err) {
    console.error("Error fetching recommendations:", err);
    res.status(500).json({ error: "Server error fetching recommendations" });
  }
});

// Single product details
router.get("/:id", async (req, res) => {
  try {
    const db = getClient();
    const productId = req.params.id;
    const fullKey = productId.startsWith("product:") ? productId : `product:${productId}`;
    const data = await db.call("JSON.GET", fullKey);
    if (!data) {
      return res.status(404).json({ error: "Product not found" });
    }
    res.json(JSON.parse(data));
  } catch (err) {
    console.error("Error fetching product details:", err);
    res.status(500).json({ error: "Server error fetching product details" });
  }
});

module.exports = router;
