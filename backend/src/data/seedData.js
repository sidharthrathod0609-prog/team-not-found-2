const { getClient } = require("../config/db");

const categories = [
  {
    id: "category:0192d4e2-1f5a-7c3d-9b2e-8a4f6d0c1e3b",
    name: "Electronics",
    slug: "electronics",
    icon: "desktop",
    parentId: null,
    children: ["category:0192d4e2-3a7b-7e1f-8c4d-2b6a9f0e5d7c"]
  },
  {
    id: "category:0192d4e2-3a7b-7e1f-8c4d-2b6a9f0e5d7c",
    name: "Smartphones",
    slug: "smartphones",
    icon: "device-mobile",
    parentId: "category:0192d4e2-1f5a-7c3d-9b2e-8a4f6d0c1e3b",
    children: []
  },
  {
    id: "category:0192d4e3-7b1c-7d4e-8a2f-9c3b5d6e0f1a",
    name: "Fashion",
    slug: "fashion",
    icon: "t-shirt",
    parentId: null,
    children: []
  },
  {
    id: "category:0192d4e4-1a2b-7c3d-8e4f-5a6b7c8d9e0f",
    name: "Grocery & Vegetables",
    slug: "grocery-vegetables",
    icon: "salad",
    parentId: null,
    children: []
  }
];

const products = [
  {
    id: "product:0192d4e6-2c4e-7a6b-8d8f-0a1b2c3d4e5f",
    sku: "GROC-BROC-001",
    name: "Taylor Farms Broccoli Florets Vegetables",
    slug: "taylor-farms-broccoli-florets",
    description: "Fresh and crisp organic broccoli florets, pre-washed and ready to cook.",
    shortDescription: "Organic pre-washed broccoli florets",
    categoryId: "category:0192d4e4-1a2b-7c3d-8e4f-5a6b7c8d9e0f",
    vendorId: "vendor:0192d4e7-4d5e-7b7c-9e9f-1a2b3c4d5e6f",
    brand: "Taylor Farms",
    price: {
      amount: 14.99,
      compareAt: 28.99,
      currency: "USD"
    },
    image: "assets/images/thumbs/product-img1.png",
    rating: 4.8,
    reviewCount: 17000,
    vendorName: "Lucky Supermarket",
    inventory: 35,
    sold: 18
  },
  {
    id: "product:0192d4e6-3a7b-7c8d-9e0f-1a2b3c4d5e6f",
    sku: "GROC-BANANA-002",
    name: "Fresh Organic Bananas Bunch",
    slug: "fresh-organic-bananas-bunch",
    description: "Sweet, ripe organic bananas, packed with potassium and natural energy.",
    shortDescription: "Sweet, ripe organic bananas",
    categoryId: "category:0192d4e4-1a2b-7c3d-8e4f-5a6b7c8d9e0f",
    vendorId: "vendor:0192d4e7-4d5e-7b7c-9e9f-1a2b3c4d5e6f",
    brand: "Chiquita",
    price: {
      amount: 4.99,
      compareAt: 8.99,
      currency: "USD"
    },
    image: "assets/images/thumbs/product-img2.png",
    rating: 4.6,
    reviewCount: 9400,
    vendorName: "Lucky Supermarket",
    inventory: 50,
    sold: 32
  },
  {
    id: "product:0192d4e6-4b8c-8d9e-0f1a-2b3c4d5e6f7a",
    sku: "GROC-STRAW-003",
    name: "Organic Fresh Strawberries Pack",
    slug: "organic-fresh-strawberries-pack",
    description: "Deliciously sweet and juicy fresh strawberries, locally sourced and organic.",
    shortDescription: "Delicious, sweet organic strawberries",
    categoryId: "category:0192d4e4-1a2b-7c3d-8e4f-5a6b7c8d9e0f",
    vendorId: "vendor:0192d4e7-4d5e-7b7c-9e9f-1a2b3c4d5e6f",
    brand: "Driscoll's",
    price: {
      amount: 7.99,
      compareAt: 12.99,
      currency: "USD"
    },
    image: "assets/images/thumbs/product-img3.png",
    rating: 4.9,
    reviewCount: 12500,
    vendorName: "Lucky Supermarket",
    inventory: 40,
    sold: 15
  },
  {
    id: "product:0192d4e6-5c9d-9e0f-1a2b-3c4d5e6f7a8b",
    sku: "GROC-APPLE-004",
    name: "Crisp Honeycrisp Apples",
    slug: "crisp-honeycrisp-apples",
    description: "Premium quality Honeycrisp apples, crisp, sweet, and slightly tart.",
    shortDescription: "Premium Honeycrisp apples",
    categoryId: "category:0192d4e4-1a2b-7c3d-8e4f-5a6b7c8d9e0f",
    vendorId: "vendor:0192d4e7-4d5e-7b7c-9e9f-1a2b3c4d5e6f",
    brand: "Washington Apples",
    price: {
      amount: 9.99,
      compareAt: 15.99,
      currency: "USD"
    },
    image: "assets/images/thumbs/product-img5.png",
    rating: 4.7,
    reviewCount: 8200,
    vendorName: "Lucky Supermarket",
    inventory: 60,
    sold: 28
  },
  {
    id: "product:0192d4e6-6d0e-0f1a-2b3c-4d5e6f7a8b9c",
    sku: "GROC-ORANGE-005",
    name: "Seedless Navel Oranges Bag",
    slug: "seedless-navel-oranges-bag",
    description: "Sweet, seedless, and easy-to-peel navel oranges, full of vitamin C.",
    shortDescription: "Sweet, juicy seedless navel oranges",
    categoryId: "category:0192d4e4-1a2b-7c3d-8e4f-5a6b7c8d9e0f",
    vendorId: "vendor:0192d4e7-4d5e-7b7c-9e9f-1a2b3c4d5e6f",
    brand: "Sunkist",
    price: {
      amount: 11.99,
      compareAt: 19.99,
      currency: "USD"
    },
    image: "assets/images/thumbs/product-img6.png",
    rating: 4.5,
    reviewCount: 5100,
    vendorName: "Lucky Supermarket",
    inventory: 30,
    sold: 10
  },
  {
    id: "product:0192d4e6-7e1f-1a2b-3c4d-5e6f7a8b9c0d",
    sku: "SUPP-C500-006",
    name: "C-500 Antioxidant Protect Dietary Supplement",
    slug: "c-500-antioxidant-protect",
    description: "Antioxidant protect vitamin supplement bottle, 100 tablets.",
    shortDescription: "C-500 Vitamin Dietary Supplement",
    categoryId: "category:0192d4e4-1a2b-7c3d-8e4f-5a6b7c8d9e0f",
    vendorId: "vendor:0192d4e7-4d5e-7b7c-9e9f-1a2b3c4d5e6f",
    brand: "Antioxidant Protect",
    price: {
      amount: 14.99,
      compareAt: 28.99,
      currency: "USD"
    },
    image: "assets/images/thumbs/product-img7.png",
    rating: 4.8,
    reviewCount: 17000,
    vendorName: "Lucky Supermarket",
    inventory: 40,
    sold: 25
  },
  {
    id: "product:0192d4e6-8f2a-2b3c-4d5e-6f7a8b9c0d1e",
    sku: "GROC-ALMOND-007",
    name: "Marcel's Modern Pantry Almond Unsweetened",
    slug: "marcels-almond-unsweetened",
    description: "Unsweetened rich almond milk carton, low calorie dairy alternative.",
    shortDescription: "Unsweetened almond milk dairy alternative",
    categoryId: "category:0192d4e4-1a2b-7c3d-8e4f-5a6b7c8d9e0f",
    vendorId: "vendor:0192d4e7-4d5e-7b7c-9e9f-1a2b3c4d5e6f",
    brand: "Marcel's",
    price: {
      amount: 14.99,
      compareAt: 28.99,
      currency: "USD"
    },
    image: "assets/images/thumbs/product-img8.png",
    rating: 4.8,
    reviewCount: 17000,
    vendorName: "Lucky Supermarket",
    inventory: 50,
    sold: 15
  },
  {
    id: "product:0192d4e6-9a3b-3c4d-5e6f-7a8b9c0d1e2f",
    sku: "GROC-MILK-008",
    name: "O Organics Whole Milk, Vitamin D",
    slug: "o-organics-whole-milk",
    description: "Fresh organic vitamin D whole milk carton, pasteurized and locally sourced.",
    shortDescription: "Fresh organic whole milk",
    categoryId: "category:0192d4e4-1a2b-7c3d-8e4f-5a6b7c8d9e0f",
    vendorId: "vendor:0192d4e7-4d5e-7b7c-9e9f-1a2b3c4d5e6f",
    brand: "O Organics",
    price: {
      amount: 14.99,
      compareAt: 28.99,
      currency: "USD"
    },
    image: "assets/images/thumbs/product-img9.png",
    rating: 4.8,
    reviewCount: 17000,
    vendorName: "Lucky Supermarket",
    inventory: 35,
    sold: 19
  },
  {
    id: "product:0192d4e6-a4c5-4d5e-6f7a-8b9c0d1e2f3a",
    sku: "GROC-BREAD-009",
    name: "Whole Grains and Seeds Organic Bread",
    slug: "whole-grains-seeds-bread",
    description: "Nutritious organic bread loaf baked with whole grains and seeds.",
    shortDescription: "Nutritious whole grain and seed bread",
    categoryId: "category:0192d4e4-1a2b-7c3d-8e4f-5a6b7c8d9e0f",
    vendorId: "vendor:0192d4e7-4d5e-7b7c-9e9f-1a2b3c4d5e6f",
    brand: "Grains & Seeds",
    price: {
      amount: 14.99,
      compareAt: 28.99,
      currency: "USD"
    },
    image: "assets/images/thumbs/product-img10.png",
    rating: 4.8,
    reviewCount: 17000,
    vendorName: "Lucky Supermarket",
    inventory: 45,
    sold: 23
  },
  {
    id: "product:0192d4e6-b5d6-5e6f-7a8b-9c0d1e2f3a4b",
    sku: "GROC-YOGURT-010",
    name: "Lucerne Yogurt, Lowfat, Strawberry",
    slug: "lucerne-yogurt-strawberry",
    description: "Creamy lowfat yogurt cup loaded with fresh strawberries.",
    shortDescription: "Creamy strawberry lowfat yogurt",
    categoryId: "category:0192d4e4-1a2b-7c3d-8e4f-5a6b7c8d9e0f",
    vendorId: "vendor:0192d4e7-4d5e-7b7c-9e9f-1a2b3c4d5e6f",
    brand: "Lucerne",
    price: {
      amount: 14.99,
      compareAt: 28.99,
      currency: "USD"
    },
    image: "assets/images/thumbs/product-img11.png",
    rating: 4.8,
    reviewCount: 17000,
    vendorName: "Lucky Supermarket",
    inventory: 30,
    sold: 12
  },
  {
    id: "product:0192d4e6-c6e7-6f7a-8b9c-0d1e2f3a4b5c",
    sku: "GROC-OATS-011",
    name: "Nature Valley Whole Grain Oats and Honey Protein",
    slug: "nature-valley-oats-honey",
    description: "Nature Valley oats and honey protein bars, crunchy and protein packed.",
    shortDescription: "Oats & Honey granola protein bars",
    categoryId: "category:0192d4e4-1a2b-7c3d-8e4f-5a6b7c8d9e0f",
    vendorId: "vendor:0192d4e7-4d5e-7b7c-9e9f-1a2b3c4d5e6f",
    brand: "Nature Valley",
    price: {
      amount: 14.99,
      compareAt: 28.99,
      currency: "USD"
    },
    image: "assets/images/thumbs/product-img12.png",
    rating: 4.8,
    reviewCount: 17000,
    vendorName: "Lucky Supermarket",
    inventory: 40,
    sold: 18
  },
  {
    id: "product:0192d4e6-d7f8-7a8b-9c0d-1e2f3a4b5c6d",
    sku: "SEAF-SALMON-012",
    name: "Good & Gather Farmed Atlantic Salmon",
    slug: "good-gather-atlantic-salmon",
    description: "Premium skin-on raw Atlantic salmon fillet, perfect for grilling.",
    shortDescription: "Premium raw Atlantic salmon fillet",
    categoryId: "category:0192d4e4-1a2b-7c3d-8e4f-5a6b7c8d9e0f",
    vendorId: "vendor:0192d4e7-4d5e-7b7c-9e9f-1a2b3c4d5e6f",
    brand: "Good & Gather",
    price: {
      amount: 14.99,
      compareAt: 28.99,
      currency: "USD"
    },
    image: "assets/images/thumbs/product-img16.png",
    rating: 4.8,
    reviewCount: 17000,
    vendorName: "Lucky Supermarket",
    inventory: 35,
    sold: 14
  },
  {
    id: "product:0192d4e6-elec-macbook-m3-001",
    sku: "ELEC-MAC-001",
    name: "MacBook Pro 16-inch M3",
    slug: "macbook-pro-16-inch-m3",
    description: "Apple MacBook Pro with M3 Pro chip, 18GB Unified Memory, 512GB SSD, 16-inch Liquid Retina XDR display.",
    shortDescription: "Apple MacBook Pro M3 16-inch",
    categoryId: "category:0192d4e2-1f5a-7c3d-9b2e-8a4f6d0c1e3b",
    vendorId: "vendor:0192d4e7-elec-vendor-001",
    brand: "Apple",
    price: {
      amount: 1999.99,
      compareAt: 2499.99,
      currency: "USD"
    },
    image: "assets/images/thumbs/product-two-img1.png",
    rating: 4.9,
    reviewCount: 350,
    vendorName: "Best Buy Tech",
    inventory: 15,
    sold: 10
  },
  {
    id: "product:0192d4e6-elec-sony-headphones-002",
    sku: "ELEC-SONY-002",
    name: "Sony WH-1000XM5 Wireless Headphones",
    slug: "sony-wh-1000xm5-headphones",
    description: "Industry leading noise canceling wireless headphones with auto noise canceling optimizer.",
    shortDescription: "Sony wireless noise canceling headphones",
    categoryId: "category:0192d4e2-1f5a-7c3d-9b2e-8a4f6d0c1e3b",
    vendorId: "vendor:0192d4e7-elec-vendor-001",
    brand: "Sony",
    price: {
      amount: 349.99,
      compareAt: 399.99,
      currency: "USD"
    },
    image: "assets/images/thumbs/product-two-img3.png",
    rating: 4.8,
    reviewCount: 1200,
    vendorName: "Best Buy Tech",
    inventory: 40,
    sold: 22
  },
  {
    id: "product:0192d4e6-elec-apple-watch-003",
    sku: "ELEC-WATCH-003",
    name: "Apple Watch Series 9 GPS",
    slug: "apple-watch-series-9-gps",
    description: "Apple Watch Series 9 with aluminum case and sports band, advanced health tracking features.",
    shortDescription: "Apple Watch Series 9 GPS",
    categoryId: "category:0192d4e2-1f5a-7c3d-9b2e-8a4f6d0c1e3b",
    vendorId: "vendor:0192d4e7-elec-vendor-001",
    brand: "Apple",
    price: {
      amount: 399.99,
      compareAt: 449.99,
      currency: "USD"
    },
    image: "assets/images/thumbs/product-two-img4.png",
    rating: 4.7,
    reviewCount: 890,
    vendorName: "Best Buy Tech",
    inventory: 25,
    sold: 14
  },
  {
    id: "product:0192d4e6-phone-iphone15-001",
    sku: "ELEC-IPHONE-001",
    name: "iPhone 15 Pro Max 256GB",
    slug: "iphone-15-pro-max-256gb",
    description: "The ultimate iPhone with titanium design, A17 Pro chip, customizable Action button, and 5x Telephoto camera.",
    shortDescription: "iPhone 15 Pro Max with Titanium",
    categoryId: "category:0192d4e2-3a7b-7e1f-8c4d-2b6a9f0e5d7c",
    vendorId: "vendor:0192d4e7-elec-vendor-001",
    brand: "Apple",
    price: {
      amount: 1199.99,
      compareAt: 1299.99,
      currency: "USD"
    },
    image: "assets/images/thumbs/product-two-img2.png",
    rating: 4.9,
    reviewCount: 2500,
    vendorName: "Best Buy Tech",
    inventory: 30,
    sold: 18
  },
  {
    id: "product:0192d4e6-phone-s24ultra-002",
    sku: "ELEC-SAMSUNG-002",
    name: "Samsung Galaxy S24 Ultra",
    slug: "samsung-galaxy-s24-ultra",
    description: "Galaxy S24 Ultra with Galaxy AI, 200MP camera, built-in S Pen, and Snapdragon 8 Gen 3 processor.",
    shortDescription: "Samsung Galaxy S24 Ultra with AI",
    categoryId: "category:0192d4e2-3a7b-7e1f-8c4d-2b6a9f0e5d7c",
    vendorId: "vendor:0192d4e7-elec-vendor-001",
    brand: "Samsung",
    price: {
      amount: 1299.99,
      compareAt: 1399.99,
      currency: "USD"
    },
    image: "assets/images/thumbs/product-two-img5.png",
    rating: 4.8,
    reviewCount: 1900,
    vendorName: "Best Buy Tech",
    inventory: 20,
    sold: 12
  },
  {
    id: "product:0192d4e6-fash-leather-jacket-001",
    sku: "FASH-JACKET-001",
    name: "Classic Leather Rider Jacket",
    slug: "classic-leather-rider-jacket",
    description: "Premium full-grain leather motorcycle jacket, handcrafted with metal zippers and lining.",
    shortDescription: "Premium leather rider jacket",
    categoryId: "category:0192d4e3-7b1c-7d4e-8a2f-9c3b5d6e0f1a",
    vendorId: "vendor:0192d4e7-fash-vendor-001",
    brand: "RiderCo",
    price: {
      amount: 149.99,
      compareAt: 249.99,
      currency: "USD"
    },
    image: "assets/images/thumbs/trending-three-img1.png",
    rating: 4.6,
    reviewCount: 450,
    vendorName: "Style Hub",
    inventory: 50,
    sold: 35
  },
  {
    id: "product:0192d4e6-fash-nike-shoes-002",
    sku: "FASH-NIKE-002",
    name: "Nike Zoom Pegasus Running Shoes",
    slug: "nike-zoom-pegasus-running-shoes",
    description: "Nike Zoom Air Pegasus with breathable mesh upper and highly responsive foam cushioning.",
    shortDescription: "Nike Zoom Air Pegasus running shoes",
    categoryId: "category:0192d4e3-7b1c-7d4e-8a2f-9c3b5d6e0f1a",
    vendorId: "vendor:0192d4e7-fash-vendor-001",
    brand: "Nike",
    price: {
      amount: 120.00,
      compareAt: 150.00,
      currency: "USD"
    },
    image: "assets/images/thumbs/trending-three-img2.png",
    rating: 4.8,
    reviewCount: 3400,
    vendorName: "Style Hub",
    inventory: 80,
    sold: 64
  },
  {
    id: "product:0192d4e6-fash-hoodie-003",
    sku: "FASH-HOODIE-003",
    name: "Urban Essentials Pullover Hoodie",
    slug: "urban-essentials-pullover-hoodie",
    description: "Cozy fleece pullover hoodie with dynamic drawstring and heavy pocket build.",
    shortDescription: "Comfy heavy fleece hoodie",
    categoryId: "category:0192d4e3-7b1c-7d4e-8a2f-9c3b5d6e0f1a",
    vendorId: "vendor:0192d4e7-fash-vendor-001",
    brand: "UrbanCo",
    price: {
      amount: 49.99,
      compareAt: 79.99,
      currency: "USD"
    },
    image: "assets/images/thumbs/trending-three-img3.png",
    rating: 4.5,
    reviewCount: 670,
    vendorName: "Style Hub",
    inventory: 120,
    sold: 88
  },
  {
    id: "product:0192d4e6-fash-backpack-004",
    sku: "FASH-BACKPACK-004",
    name: "Everlast Canvas Travel Backpack",
    slug: "everlast-canvas-travel-backpack",
    description: "Rugged water-resistant canvas travel backpack with laptop sleeve and multiple storage slots.",
    shortDescription: "Water-resistant travel backpack",
    categoryId: "category:0192d4e3-7b1c-7d4e-8a2f-9c3b5d6e0f1a",
    vendorId: "vendor:0192d4e7-fash-vendor-001",
    brand: "Everlast",
    price: {
      amount: 79.99,
      compareAt: 119.99,
      currency: "USD"
    },
    image: "assets/images/thumbs/trending-three-img4.png",
    rating: 4.7,
    reviewCount: 1100,
    vendorName: "Style Hub",
    inventory: 60,
    sold: 42
  }
];

async function seedDatabase() {
  const db = getClient();
  console.log("Seeding data into Valkey...");

  try {
    // 1. Seed categories
    for (const category of categories) {
      await db.call("JSON.SET", category.id, "$", JSON.stringify(category));
      await db.sadd("categories_list", category.id);
    }

    // 2. Seed products
    for (const product of products) {
      await db.call("JSON.SET", product.id, "$", JSON.stringify(product));
      await db.sadd("products_list", product.id);
      
      // Seed indexes
      // Category products index
      await db.zadd(`category_products:${product.categoryId}`, Date.now(), product.id);
      // Price range index
      await db.zadd("price_index", Math.round(product.price.amount * 100), product.id);
    }

    console.log("Database seeded successfully!");
  } catch (err) {
    console.error("Error seeding database: ", err);
  }
}

module.exports = {
  seedDatabase,
  categories,
  products
};
