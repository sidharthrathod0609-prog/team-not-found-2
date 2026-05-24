const Redis = require("ioredis");
require("dotenv").config();

let activeClient = null;
let realClient = null;
let isMock = false;

// Basic in-memory store representing Redis datastructures
const memoryStore = {
  strings: new Map(), // key -> { value, expiresAt }
  hashes: new Map(),  // key -> Map(field -> value)
  sets: new Map(),    // key -> Set(members)
  sortedSets: new Map(), // key -> Map(member -> score)
  json: new Map(),    // key -> JSON string
};

const mockClient = {
  isMock: true,

  // Strings
  async set(key, value, ...args) {
    let ttl = null;
    const exIndex = args.indexOf("EX");
    if (exIndex !== -1 && args[exIndex + 1]) {
      ttl = parseInt(args[exIndex + 1]) * 1000;
    }
    const expiresAt = ttl ? Date.now() + ttl : null;
    memoryStore.strings.set(key, { value: String(value), expiresAt });
    return "OK";
  },

  async get(key) {
    const entry = memoryStore.strings.get(key);
    if (!entry) return null;
    if (entry.expiresAt && Date.now() > entry.expiresAt) {
      memoryStore.strings.delete(key);
      return null;
    }
    return entry.value;
  },

  async del(key) {
    let deleted = 0;
    if (memoryStore.strings.delete(key)) deleted = 1;
    if (memoryStore.hashes.delete(key)) deleted = 1;
    if (memoryStore.sets.delete(key)) deleted = 1;
    if (memoryStore.sortedSets.delete(key)) deleted = 1;
    if (memoryStore.json.delete(key)) deleted = 1;
    return deleted;
  },

  async expire(key, seconds) {
    const entry = memoryStore.strings.get(key);
    if (entry) {
      entry.expiresAt = Date.now() + seconds * 1000;
      return 1;
    }
    return 0;
  },

  // Hashes
  async hset(key, field, value) {
    if (!memoryStore.hashes.has(key)) {
      memoryStore.hashes.set(key, new Map());
    }
    memoryStore.hashes.get(key).set(field, String(value));
    return 1;
  },

  async hget(key, field) {
    const hash = memoryStore.hashes.get(key);
    if (!hash) return null;
    return hash.get(field) || null;
  },

  async hgetall(key) {
    const hash = memoryStore.hashes.get(key);
    if (!hash) return {};
    const obj = {};
    for (const [f, v] of hash.entries()) {
      obj[f] = v;
    }
    return obj;
  },

  async hdel(key, field) {
    const hash = memoryStore.hashes.get(key);
    if (!hash) return 0;
    return hash.delete(field) ? 1 : 0;
  },

  // JSON module (Valkey JSON)
  async call(cmd, ...args) {
    const upperCmd = cmd.toUpperCase();
    if (upperCmd === "JSON.SET") {
      const [key, path, val] = args;
      let parsedVal = typeof val === "string" ? JSON.parse(val) : val;
      memoryStore.json.set(key, JSON.stringify(parsedVal));
      return "OK";
    }
    if (upperCmd === "JSON.GET") {
      const [key] = args;
      const data = memoryStore.json.get(key);
      return data || null;
    }
    if (upperCmd === "JSON.NUMINCRBY") {
      const [key, path, increment] = args;
      const data = memoryStore.json.get(key);
      if (!data) return null;
      let obj = JSON.parse(data);
      if (path === "$.usedCount") {
        obj.usedCount = (obj.usedCount || 0) + Number(increment);
      }
      memoryStore.json.set(key, JSON.stringify(obj));
      return obj;
    }
    throw new Error(`Mock doesn't support command: ${cmd}`);
  },

  // Sets
  async sadd(key, ...members) {
    if (!memoryStore.sets.has(key)) {
      memoryStore.sets.set(key, new Set());
    }
    const set = memoryStore.sets.get(key);
    let added = 0;
    for (const m of members) {
      if (!set.has(String(m))) {
        set.add(String(m));
        added++;
      }
    }
    return added;
  },

  async sismember(key, member) {
    const set = memoryStore.sets.get(key);
    if (!set) return 0;
    return set.has(String(member)) ? 1 : 0;
  },

  async smembers(key) {
    const set = memoryStore.sets.get(key);
    if (!set) return [];
    return Array.from(set);
  },

  // Sorted Sets
  async zadd(key, score, member) {
    if (!memoryStore.sortedSets.has(key)) {
      memoryStore.sortedSets.set(key, new Map());
    }
    const zset = memoryStore.sortedSets.get(key);
    zset.set(String(member), Number(score));
    return 1;
  },

  async zincrby(key, increment, member) {
    if (!memoryStore.sortedSets.has(key)) {
      memoryStore.sortedSets.set(key, new Map());
    }
    const zset = memoryStore.sortedSets.get(key);
    const current = zset.get(String(member)) || 0;
    const next = current + Number(increment);
    zset.set(String(member), next);
    return String(next);
  },

  async zrevrange(key, start, stop, withScores) {
    const zset = memoryStore.sortedSets.get(key);
    if (!zset) return [];
    const items = Array.from(zset.entries())
      .sort((a, b) => b[1] - a[1]); // Descending by score
    
    const slice = items.slice(start, stop === -1 ? undefined : stop + 1);
    if (withScores) {
      const result = [];
      for (const [m, s] of slice) {
        result.push(m, String(s));
      }
      return result;
    }
    return slice.map(item => item[0]);
  },
  
  async zrangebyscore(key, min, max) {
    const zset = memoryStore.sortedSets.get(key);
    if (!zset) return [];
    
    let minVal = min === "-inf" ? -Infinity : Number(min);
    let maxVal = max === "+inf" ? Infinity : Number(max);
    
    const items = Array.from(zset.entries())
      .filter(([_, score]) => score >= minVal && score <= maxVal)
      .sort((a, b) => a[1] - b[1]); // Ascending by score
      
    return items.map(item => item[0]);
  }
};

const clientProxy = new Proxy({}, {
  get(target, prop) {
    if (prop === "isMock") {
      return isMock;
    }
    return (...args) => {
      const current = activeClient || mockClient;
      const fn = current[prop];
      if (typeof fn !== "function") {
        return fn;
      }
      
      try {
        const res = fn.apply(current, args);
        if (res && typeof res.catch === "function") {
          return res.catch((err) => {
            if (current !== mockClient) {
              console.warn("Valkey connection lost/failed on database query. Falling back to In-Memory Mock and retrying...");
              isMock = true;
              activeClient = mockClient;
              return mockClient[prop].apply(mockClient, args);
            }
            throw err;
          });
        }
        return res;
      } catch (err) {
        if (current !== mockClient) {
          console.warn("Valkey connection failed on database query execution. Falling back to In-Memory Mock and retrying...");
          isMock = true;
          activeClient = mockClient;
          return mockClient[prop].apply(mockClient, args);
        }
        throw err;
      }
    };
  }
});

function getClient() {
  if (activeClient) return clientProxy;

  const host = process.env.VALKEY_HOST || "127.0.0.1";
  const port = parseInt(process.env.VALKEY_PORT || "6379");

  console.log(`Connecting to Valkey at ${host}:${port}...`);

  isMock = false;
  realClient = new Redis({
    host,
    port,
    connectTimeout: 1500,
    maxRetriesPerRequest: 1,
    retryStrategy(times) {
      if (times > 1) {
        console.warn("Valkey port unreachable. Falling back to In-Memory Mock database.");
        isMock = true;
        activeClient = mockClient;
        return null;
      }
      return 300;
    }
  });

  activeClient = realClient;

  realClient.on("error", (err) => {
    if (!isMock) {
      console.warn("Valkey connection failed. Falling back to In-Memory Mock database.");
      isMock = true;
      activeClient = mockClient;
    }
  });

  return clientProxy;
}

module.exports = {
  getClient,
  getIsMock: () => isMock
};
