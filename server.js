import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import Database from 'better-sqlite3';
import cron from 'node-cron';
import { v4 as uuidv4 } from 'uuid';
import crypto from 'crypto';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const DB_PATH = path.resolve(__dirname, 'farm_market.db');

const VALID_CATEGORIES = new Set(['vegetables', 'fruits', 'grains', 'others']);
const TWENTY_FOUR_HOURS_MS = 24 * 60 * 60 * 1000;
const FORTY_EIGHT_HOURS_MS = 48 * 60 * 60 * 1000;

const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// Initialize schema
db.exec(`
  CREATE TABLE IF NOT EXISTS farmers (
    id TEXT PRIMARY KEY,
    farm_name TEXT,
    district TEXT,
    story TEXT,
    certifications TEXT,
    contact TEXT,
    created_at TEXT
  );

  CREATE TABLE IF NOT EXISTS products (
    id TEXT PRIMARY KEY,
    farmer_id TEXT,
    name_en TEXT,
    name_ta TEXT,
    category TEXT,
    price REAL,
    unit TEXT,
    district TEXT,
    image TEXT,
    quantity INTEGER,
    harvested_at TEXT,
    expires_at TEXT NOT NULL,
    status TEXT DEFAULT 'active',
    created_at TEXT,
    FOREIGN KEY (farmer_id) REFERENCES farmers(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS orders (
    id TEXT PRIMARY KEY,
    name TEXT,
    phone TEXT,
    fulfilment TEXT,
    time_slot TEXT,
    items TEXT,
    total REAL,
    status TEXT DEFAULT 'placed',
    created_at TEXT
  );

  CREATE TABLE IF NOT EXISTS order_items (
    order_id TEXT,
    product_id TEXT,
    quantity INTEGER,
    unit_price REAL,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS archived_products (
    id TEXT PRIMARY KEY,
    farmer_id TEXT,
    name_en TEXT,
    name_ta TEXT,
    category TEXT,
    price REAL,
    unit TEXT,
    district TEXT,
    image TEXT,
    quantity INTEGER,
    harvested_at TEXT,
    expires_at TEXT NOT NULL,
    status TEXT,
    created_at TEXT,
    archived_at TEXT,
    reason TEXT
  );

  CREATE TABLE IF NOT EXISTS product_meta (
    product_id TEXT PRIMARY KEY,
    market_price REAL
  );

  CREATE TABLE IF NOT EXISTS farmer_meta (
    farmer_id TEXT PRIMARY KEY,
    banner_image TEXT,
    tamil_name TEXT
  );

  CREATE TABLE IF NOT EXISTS admin_settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS payments (
    id TEXT PRIMARY KEY,
    order_id TEXT NOT NULL,
    method TEXT NOT NULL,
    amount REAL NOT NULL,
    currency TEXT DEFAULT 'INR',
    status TEXT NOT NULL,
    masked_details TEXT,
    created_at TEXT NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
  );

  CREATE INDEX IF NOT EXISTS idx_products_status_expires ON products(status, expires_at);
  CREATE INDEX IF NOT EXISTS idx_products_farmer ON products(farmer_id);
  CREATE INDEX IF NOT EXISTS idx_payments_order ON payments(order_id);
`);

// Safely add payment and address columns to existing orders table if missing
{
  const existingCols = new Set(
    db
      .prepare('PRAGMA table_info(orders)')
      .all()
      .map((c) => c.name)
  );
  const orderAlterColumns = [
    ['address', 'TEXT'],
    ['subtotal', 'REAL DEFAULT 0'],
    ['delivery_fee', 'REAL DEFAULT 0'],
    ['payment_method', "TEXT DEFAULT 'cod'"],
    ['payment_status', "TEXT DEFAULT 'pending_cod'"],
    ['payment_reference', 'TEXT'],
    ['payment_summary', 'TEXT'],
  ];
  for (const [colName, colType] of orderAlterColumns) {
    if (!existingCols.has(colName)) {
      db.exec(`ALTER TABLE orders ADD COLUMN ${colName} ${colType}`);
    }
  }
}

function sanitizeText(value, maxLen = 200, { allowNewlines = false } = {}) {
  if (value === null || value === undefined) return '';
  let str = String(value);
  // Remove control characters except tab/newline if permitted
  str = allowNewlines
    ? str.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '')
    : str.replace(/[\x00-\x1F\x7F]/g, ' ');
  // Strip angle brackets to prevent HTML injection
  str = str.replace(/[<>]/g, '');
  str = str.trim();
  if (str.length > maxLen) {
    str = str.slice(0, maxLen).trim();
  }
  return str;
}

function sanitizeImageUrl(value) {
  if (value === null || value === undefined || value === '') return '';
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!trimmed) return '';
  if (trimmed.length > 7 * 1024 * 1024) return null;
  if (/^\/(src\/assets\/images|assets\/products|assets\/aistudio)\/[a-zA-Z0-9_.-]+$/.test(trimmed)) {
    return trimmed;
  }
  if (/^data:image\/(png|jpe?g|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return trimmed;
    }
  } catch {
    return null;
  }
  return null;
}

function parseFutureIsoDate(value) {
  if (!value || typeof value !== 'string') return null;
  const date = new Date(value.trim());
  if (Number.isNaN(date.getTime())) return null;
  if (date.getTime() <= Date.now()) return null;
  return date.toISOString();
}

function parseIsoDateOrNull(value) {
  if (!value) return null;
  const date = new Date(String(value).trim());
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString();
}

function parseCertifications(raw) {
  if (Array.isArray(raw)) {
    return raw.map((c) => sanitizeText(c, 50)).filter(Boolean);
  }
  if (typeof raw === 'string') {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.map((c) => sanitizeText(c, 50)).filter(Boolean);
      }
    } catch {
      return raw
        .split(',')
        .map((c) => sanitizeText(c, 50))
        .filter(Boolean);
    }
  }
  return [];
}

function computeProductWarning(product, nowMs = Date.now()) {
  const expiresMs = new Date(product.expires_at).getTime();
  const diffMs = expiresMs - nowMs;
  const warning = product.status === 'active' && diffMs > 0 && diffMs <= TWENTY_FOUR_HOURS_MS;
  const hoursRemaining = Math.max(0, Math.round((diffMs / (60 * 60 * 1000)) * 10) / 10);
  return {
    ...product,
    warning,
    hours_remaining: hoursRemaining,
  };
}

function hashSecret(secret) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(secret, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyHashedSecret(secret, storedHash) {
  const parts = String(storedHash || '').split(':');
  if (parts.length !== 2) return false;
  const [salt, hexHash] = parts;
  if (!salt || !hexHash) return false;
  const candidate = crypto.scryptSync(secret, salt, 64);
  const target = Buffer.from(hexHash, 'hex');
  if (candidate.length !== target.length) return false;
  return crypto.timingSafeEqual(candidate, target);
}

function constantTimeEquals(a, b) {
  const digestA = crypto.createHash('sha256').update(String(a)).digest();
  const digestB = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(digestA, digestB);
}

function getStoredAdminKeyHash() {
  const row = db.prepare('SELECT value FROM admin_settings WHERE key = ?').get('admin_key_hash');
  return row ? row.value : null;
}

function extractAdminKey(req) {
  const headerKey = req.headers['x-admin-key'];
  if (typeof headerKey === 'string' && headerKey.trim()) {
    return headerKey.trim();
  }
  const authHeader = req.headers.authorization;
  if (typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  return '';
}

function requireAdminKey(req, res, next) {
  const envKey = (process.env.ADMIN_KEY || '').trim();
  const storedHash = getStoredAdminKeyHash();

  if (!envKey && !storedHash) {
    return res.status(401).json({
      success: false,
      error:
        'Admin key is not configured. Set ADMIN_KEY on the server or claim an initial admin key in the Farmer Dashboard.',
    });
  }

  const providedKey = extractAdminKey(req);
  if (!providedKey) {
    return res.status(401).json({
      success: false,
      error: 'Admin API key is required in the x-admin-key header.',
    });
  }

  const isValid = envKey
    ? constantTimeEquals(providedKey, envKey)
    : verifyHashedSecret(providedKey, storedHash);

  if (!isValid) {
    return res.status(403).json({
      success: false,
      error: 'Invalid admin API key.',
    });
  }

  return next();
}

// Hourly cleanup task: marks expired & sold-out items, archives them, and deletes from live products
function runCleanup(source = 'cron') {
  const nowIso = new Date().toISOString();

  const result = db.transaction(() => {
    const expiredUpdate = db
      .prepare(
        `UPDATE products
         SET status = 'expired'
         WHERE status = 'active' AND expires_at <= ?`
      )
      .run(nowIso);

    const soldOutUpdate = db
      .prepare(
        `UPDATE products
         SET status = 'sold_out'
         WHERE status = 'active' AND quantity <= 0`
      )
      .run();

    const toArchive = db
      .prepare(
        `SELECT id, farmer_id, name_en, name_ta, category, price, unit, district, image,
                quantity, harvested_at, expires_at, status, created_at
         FROM products
         WHERE status IN ('expired', 'sold_out')`
      )
      .all();

    if (toArchive.length > 0) {
      const insertArchive = db.prepare(`
        INSERT OR REPLACE INTO archived_products (
          id, farmer_id, name_en, name_ta, category, price, unit, district, image,
          quantity, harvested_at, expires_at, status, created_at, archived_at, reason
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);

      for (const row of toArchive) {
        const reason = row.status === 'expired' ? 'expired' : 'sold_out';
        insertArchive.run(
          row.id,
          row.farmer_id,
          row.name_en,
          row.name_ta,
          row.category,
          row.price,
          row.unit,
          row.district,
          row.image,
          row.quantity,
          row.harvested_at,
          row.expires_at,
          row.status,
          row.created_at,
          nowIso,
          reason
        );
      }

      db.prepare(`DELETE FROM products WHERE status IN ('expired', 'sold_out')`).run();
    }

    return {
      expiredCount: expiredUpdate.changes,
      soldOutCount: soldOutUpdate.changes,
      archivedCount: toArchive.length,
      timestamp: nowIso,
    };
  })();

  console.log(
    `[Cleanup:${source} ${result.timestamp}] Removed ${result.archivedCount} product(s) (${result.expiredCount} marked expired, ${result.soldOutCount} marked sold_out).`
  );
  return result;
}

function seedDatabase() {
  const countRow = db.prepare('SELECT COUNT(*) AS count FROM farmers').get();
  if (countRow && countRow.count > 0) {
    return;
  }

  const now = Date.now();
  const hoursFromNow = (h) => new Date(now + h * 60 * 60 * 1000).toISOString();
  const daysFromNow = (d) => new Date(now + d * 24 * 60 * 60 * 1000).toISOString();
  const hoursAgo = (h) => new Date(now - h * 60 * 60 * 1000).toISOString();
  const nowIso = new Date(now).toISOString();

  const farmersSeed = [
    {
      id: 'farm-kaveri',
      farm_name: 'Kaveri Delta Heritage Farm',
      tamil_name: 'காவிரி டெல்டா பாரம்பரிய பண்ணை',
      district: 'Thanjavur',
      banner_image: '/src/assets/images/tn_farm_landscape_1795673298473.jpg',
      certifications: ['Traditional', 'Organic', 'Pesticide-Free'],
      contact: '+91 98422 11408',
      story:
        'Cultivating flood-fed paddy and alluvial orchards along the Kaveri banks in Thanjavur and Trichy for four generations. We preserve traditional samba and ponni seed varieties using green manure and natural pest deterrents.',
    },
    {
      id: 'farm-erode',
      farm_name: 'Bharathi Kongu Agro & Dairy',
      tamil_name: 'பாரதி கொங்கு வேளாண் & பால் பண்ணை',
      district: 'Erode',
      banner_image: '/assets/products/erode_turmeric.jpg',
      certifications: ['Organic', 'Pesticide-Free', 'Traditional'],
      contact: '+91 94430 77812',
      story:
        'Nestled near the Bhavani river basin in Erode, our family farm sun-cures GI-tagged Erode turmeric rhizomes, tends Kangeyam native cows for A2 milk and bilona ghee, and harvests crisp ridge gourds and okra each dawn.',
    },
    {
      id: 'farm-pollachi',
      farm_name: 'Pollachi Coconut & Garden Groves',
      tamil_name: 'பொள்ளாச்சி தென்னை & தோட்டப் பண்ணை',
      district: 'Coimbatore',
      banner_image: '/assets/products/pollachi_coconut.jpg',
      certifications: ['Organic', 'Pesticide-Free'],
      contact: '+91 97894 55320',
      story:
        'Under the shade of tall Pollachi coconut palms and Anaimalai foothills, we intercrop pomegranates, country okra, and seasonal greens with drip irrigation and vermicompost.',
    },
    {
      id: 'farm-theni',
      farm_name: 'Cumbum Valley Vineyards & Farms',
      tamil_name: 'கம்பம் பள்ளத்தாக்கு திராட்சை & காய்கறி பண்ணை',
      district: 'Theni',
      banner_image: '/assets/products/theni_grapes.jpg',
      certifications: ['Pesticide-Free', 'Traditional'],
      contact: '+91 98651 30219',
      story:
        'Grown in the fertile red soil of Cumbum Valley surrounded by the Western Ghats, our trellised seeded black grapes, Poovan bananas, bitter gourds, and Madurai-belt brinjals ripen naturally under warm valley sun.',
    },
    {
      id: 'farm-nilgiri',
      farm_name: 'Nilgiri Shola Hills & Apiary',
      tamil_name: 'நீலகிரி சோலை மலை & தேன் பண்ணை',
      district: 'Nilgiris',
      banner_image: '/assets/products/carrot.jpg',
      certifications: ['Organic', 'Pesticide-Free'],
      contact: '+91 94421 68903',
      story:
        'High-altitude terraced gardens near Kotagiri and Ooty yielding sweet frost-kissed carrots, deep red beetroots, and sustainably harvested wild shola forest honey.',
    },
    {
      id: 'farm-salem',
      farm_name: 'Salem & Dharmapuri Dryland Collective',
      tamil_name: 'சேலம் & தர்மபுரி சிறுதானிய & மாந்தோப்பு கூட்டமைப்பு',
      district: 'Salem',
      banner_image: '/assets/products/salem_mango.jpg',
      certifications: ['Traditional', 'Organic', 'Pesticide-Free'],
      contact: '+91 93602 44195',
      story:
        'A cooperative of rain-fed farmers across Salem, Dharmapuri, Krishnagiri, and Perambalur raising fragrant Malgova and Imam Pasand mangoes alongside drought-resilient native millets—ragi, kambu, varagu, and thenai.',
    },
  ];

  // Expires between 1 day (~22h-24h for immediate 24h warning demos) and 14 days
  const productsSeed = [
    {
      id: 'tn-f1',
      farmer_id: 'farm-salem',
      name_en: 'Salem Mango',
      name_ta: 'சேலம் மாம்பழம் / Salem Mampazham',
      category: 'fruits',
      price: 145,
      market_price: 195,
      unit: 'kg',
      district: 'Salem',
      image: '/assets/products/salem_mango.jpg',
      quantity: 38,
      harvested_at: hoursAgo(6),
      expires_at: daysFromNow(5),
    },
    {
      id: 'tn-f2',
      farmer_id: 'farm-theni',
      name_en: 'Poovan Banana',
      name_ta: 'பூவன் வாழைப்பழம் / Poovan Vazhaipazham',
      category: 'fruits',
      price: 60,
      market_price: 80,
      unit: 'dozen',
      district: 'Theni',
      image: '/assets/products/poovan_banana.jpg',
      quantity: 28,
      harvested_at: hoursAgo(12),
      expires_at: hoursFromNow(22), // < 24h triggers warning badge
    },
    {
      id: 'tn-o1',
      farmer_id: 'farm-erode',
      name_en: 'Erode Turmeric',
      name_ta: 'ஈரோடு மஞ்சள் / Erode Manjal',
      category: 'others',
      price: 215,
      market_price: 280,
      unit: '500g',
      district: 'Erode',
      image: '/assets/products/erode_turmeric.jpg',
      quantity: 50,
      harvested_at: hoursAgo(24),
      expires_at: daysFromNow(14),
    },
    {
      id: 'tn-o4',
      farmer_id: 'farm-nilgiri',
      name_en: 'Nilgiri Honey',
      name_ta: 'நீலகிரி தேன் / Nilgiri Then',
      category: 'others',
      price: 420,
      market_price: 540,
      unit: '500g jar',
      district: 'Nilgiris',
      image: '/assets/products/nilgiri_honey.jpg',
      quantity: 24,
      harvested_at: hoursAgo(36),
      expires_at: daysFromNow(14),
    },
    {
      id: 'tn-g1',
      farmer_id: 'farm-kaveri',
      name_en: 'Ponni Rice',
      name_ta: 'பொன்னி அரிசி / Ponni Arisi',
      category: 'grains',
      price: 82,
      market_price: 106,
      unit: 'kg',
      district: 'Thanjavur',
      image: '/assets/products/ponni_rice.jpg',
      quantity: 120,
      harvested_at: hoursAgo(48),
      expires_at: daysFromNow(13),
    },
    {
      id: 'tn-o3',
      farmer_id: 'farm-pollachi',
      name_en: 'Pollachi Coconut',
      name_ta: 'பொள்ளாச்சி தேங்காய் / Pollachi Thengai',
      category: 'others',
      price: 38,
      market_price: 50,
      unit: 'piece',
      district: 'Coimbatore',
      image: '/assets/products/pollachi_coconut.jpg',
      quantity: 85,
      harvested_at: hoursAgo(10),
      expires_at: daysFromNow(10),
    },
    {
      id: 'tn-g2',
      farmer_id: 'farm-salem',
      name_en: 'Ragi',
      name_ta: 'கேழ்வரகு / Kelvaragu',
      category: 'grains',
      price: 66,
      market_price: 88,
      unit: 'kg',
      district: 'Dharmapuri',
      image: '/assets/products/ragi.jpg',
      quantity: 75,
      harvested_at: hoursAgo(40),
      expires_at: daysFromNow(12),
    },
    {
      id: 'tn-v1',
      farmer_id: 'farm-theni',
      name_en: 'Brinjal',
      name_ta: 'கத்திரிக்காய் / Kathirikai',
      category: 'vegetables',
      price: 48,
      market_price: 64,
      unit: 'kg',
      district: 'Madurai',
      image: '/assets/products/brinjal.jpg',
      quantity: 35,
      harvested_at: hoursAgo(4),
      expires_at: hoursFromNow(44), // 48h harvest shelf life
    },
    {
      id: 'tn-v2',
      farmer_id: 'farm-pollachi',
      name_en: 'Okra',
      name_ta: 'வெண்டைக்காய் / Vendakkai',
      category: 'vegetables',
      price: 44,
      market_price: 58,
      unit: 'kg',
      district: 'Coimbatore',
      image: '/assets/products/okra.jpg',
      quantity: 30,
      harvested_at: hoursAgo(5),
      expires_at: hoursFromNow(42),
    },
    {
      id: 'tn-v3',
      farmer_id: 'farm-theni',
      name_en: 'Drumstick',
      name_ta: 'முருங்கைக்காய் / Murungakkai',
      category: 'vegetables',
      price: 68,
      market_price: 90,
      unit: 'kg',
      district: 'Dindigul',
      image: '/assets/products/drumstick.jpg',
      quantity: 26,
      harvested_at: hoursAgo(8),
      expires_at: daysFromNow(3),
    },
    {
      id: 'tn-v4',
      farmer_id: 'farm-kaveri',
      name_en: 'Ash Gourd',
      name_ta: 'பூசணிக்காய் / Poosanikai',
      category: 'vegetables',
      price: 34,
      market_price: 45,
      unit: 'kg',
      district: 'Tirunelveli',
      image: '/assets/products/ash_gourd.jpg',
      quantity: 40,
      harvested_at: hoursAgo(14),
      expires_at: daysFromNow(8),
    },
    {
      id: 'tn-v5',
      farmer_id: 'farm-theni',
      name_en: 'Bitter Gourd',
      name_ta: 'பாகற்காய் / Pavakkai',
      category: 'vegetables',
      price: 56,
      market_price: 74,
      unit: 'kg',
      district: 'Theni',
      image: '/assets/products/bitter_gourd.jpg',
      quantity: 22,
      harvested_at: hoursAgo(10),
      expires_at: hoursFromNow(38),
    },
    {
      id: 'tn-v6',
      farmer_id: 'farm-erode',
      name_en: 'Ridge Gourd',
      name_ta: 'பீர்க்கங்காய் / Peerkangai',
      category: 'vegetables',
      price: 46,
      market_price: 62,
      unit: 'kg',
      district: 'Erode',
      image: '/assets/products/ridge_gourd.jpg',
      quantity: 25,
      harvested_at: hoursAgo(7),
      expires_at: hoursFromNow(41),
    },
    {
      id: 'tn-v7',
      farmer_id: 'farm-salem',
      name_en: 'Tomato',
      name_ta: 'தக்காளி / Thakkali',
      category: 'vegetables',
      price: 38,
      market_price: 52,
      unit: 'kg',
      district: 'Krishnagiri',
      image: '/assets/products/tomato.jpg',
      quantity: 52,
      harvested_at: hoursAgo(6),
      expires_at: daysFromNow(2),
    },
    {
      id: 'tn-v8',
      farmer_id: 'farm-salem',
      name_en: 'Small Onion',
      name_ta: 'சின்ன வெங்காயம் / Chinna Vengayam',
      category: 'vegetables',
      price: 88,
      market_price: 115,
      unit: 'kg',
      district: 'Perambalur',
      image: '/assets/products/small_onion.jpg',
      quantity: 60,
      harvested_at: hoursAgo(18),
      expires_at: daysFromNow(11),
    },
    {
      id: 'tn-v9',
      farmer_id: 'farm-nilgiri',
      name_en: 'Carrot',
      name_ta: 'கேரட் / Carrot',
      category: 'vegetables',
      price: 62,
      market_price: 82,
      unit: 'kg',
      district: 'Nilgiris',
      image: '/assets/products/carrot.jpg',
      quantity: 45,
      harvested_at: hoursAgo(9),
      expires_at: daysFromNow(5),
    },
    {
      id: 'tn-v10',
      farmer_id: 'farm-nilgiri',
      name_en: 'Beetroot',
      name_ta: 'பீட்ரூட் / Beetroot',
      category: 'vegetables',
      price: 54,
      market_price: 72,
      unit: 'kg',
      district: 'Nilgiris',
      image: '/assets/products/beetroot.jpg',
      quantity: 38,
      harvested_at: hoursAgo(12),
      expires_at: daysFromNow(6),
    },
    {
      id: 'tn-f3',
      farmer_id: 'farm-theni',
      name_en: 'Theni Grapes',
      name_ta: 'தேனி திராட்சை / Theni Thiratchai',
      category: 'fruits',
      price: 115,
      market_price: 150,
      unit: 'kg',
      district: 'Theni',
      image: '/assets/products/theni_grapes.jpg',
      quantity: 30,
      harvested_at: hoursAgo(8),
      expires_at: daysFromNow(3),
    },
    {
      id: 'tn-f4',
      farmer_id: 'farm-kaveri',
      name_en: 'Jackfruit',
      name_ta: 'பலாப்பழம் / Palapazham',
      category: 'fruits',
      price: 95,
      market_price: 125,
      unit: 'kg',
      district: 'Cuddalore',
      image: '/assets/products/jackfruit.jpg',
      quantity: 18,
      harvested_at: hoursAgo(10),
      expires_at: daysFromNow(3),
    },
    {
      id: 'tn-f5',
      farmer_id: 'farm-salem',
      name_en: 'Sapota',
      name_ta: 'சப்போட்டா / Sappotta',
      category: 'fruits',
      price: 72,
      market_price: 95,
      unit: 'kg',
      district: 'Krishnagiri',
      image: '/assets/products/sapota.jpg',
      quantity: 34,
      harvested_at: hoursAgo(6),
      expires_at: daysFromNow(4),
    },
    {
      id: 'tn-f6',
      farmer_id: 'farm-salem',
      name_en: 'Custard Apple',
      name_ta: 'சீதாப்பழம் / Seethapazham',
      category: 'fruits',
      price: 92,
      market_price: 120,
      unit: 'kg',
      district: 'Vellore',
      image: '/assets/products/custard_apple.jpg',
      quantity: 20,
      harvested_at: hoursAgo(8),
      expires_at: daysFromNow(2),
    },
    {
      id: 'tn-f7',
      farmer_id: 'farm-pollachi',
      name_en: 'Pomegranate',
      name_ta: 'மாதுளை / Madhulai',
      category: 'fruits',
      price: 165,
      market_price: 215,
      unit: 'kg',
      district: 'Coimbatore',
      image: '/assets/products/pomegranate.jpg',
      quantity: 32,
      harvested_at: hoursAgo(14),
      expires_at: daysFromNow(7),
    },
    {
      id: 'tn-g3',
      farmer_id: 'farm-salem',
      name_en: 'Kambu',
      name_ta: 'கம்பு / Kambu',
      category: 'grains',
      price: 58,
      market_price: 76,
      unit: 'kg',
      district: 'Thoothukudi',
      image: '/assets/products/kambu.jpg',
      quantity: 65,
      harvested_at: hoursAgo(30),
      expires_at: daysFromNow(13),
    },
    {
      id: 'tn-g4',
      farmer_id: 'farm-salem',
      name_en: 'Varagu',
      name_ta: 'வரகு / Varagu',
      category: 'grains',
      price: 118,
      market_price: 152,
      unit: 'kg',
      district: 'Villupuram',
      image: '/assets/products/varagu.jpg',
      quantity: 48,
      harvested_at: hoursAgo(30),
      expires_at: daysFromNow(14),
    },
    {
      id: 'tn-g5',
      farmer_id: 'farm-salem',
      name_en: 'Thenai',
      name_ta: 'தினை / Thenai',
      category: 'grains',
      price: 124,
      market_price: 160,
      unit: 'kg',
      district: 'Tiruvannamalai',
      image: '/assets/products/thenai.jpg',
      quantity: 44,
      harvested_at: hoursAgo(30),
      expires_at: daysFromNow(14),
    },
    {
      id: 'tn-o2',
      farmer_id: 'farm-salem',
      name_en: 'Groundnut',
      name_ta: 'நிலக்கடலை / Nilakkadalai',
      category: 'others',
      price: 135,
      market_price: 175,
      unit: 'kg',
      district: 'Villupuram',
      image: '/assets/products/groundnut.jpg',
      quantity: 55,
      harvested_at: hoursAgo(20),
      expires_at: daysFromNow(12),
    },
    {
      id: 'tn-o5',
      farmer_id: 'farm-erode',
      name_en: 'Cow Milk',
      name_ta: 'பசும்பால் / Pasumpal',
      category: 'others',
      price: 68,
      market_price: 86,
      unit: 'litre',
      district: 'Erode',
      image: '/assets/products/cow_milk.jpg',
      quantity: 25,
      harvested_at: hoursAgo(2),
      expires_at: hoursFromNow(20), // < 24h dairy shelf life warning
    },
    {
      id: 'tn-o6',
      farmer_id: 'farm-erode',
      name_en: 'Ghee',
      name_ta: 'பசு நெய் / Pasu Nei',
      category: 'others',
      price: 680,
      market_price: 860,
      unit: '500ml jar',
      district: 'Tiruppur',
      image: '/assets/products/ghee.jpg',
      quantity: 20,
      harvested_at: hoursAgo(24),
      expires_at: daysFromNow(14),
    },
  ];

  const insertFarmer = db.prepare(`
    INSERT INTO farmers (id, farm_name, district, story, certifications, contact, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  const insertFarmerMeta = db.prepare(`
    INSERT INTO farmer_meta (farmer_id, banner_image, tamil_name)
    VALUES (?, ?, ?)
  `);
  const insertProduct = db.prepare(`
    INSERT INTO products (
      id, farmer_id, name_en, name_ta, category, price, unit, district,
      image, quantity, harvested_at, expires_at, status, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active', ?)
  `);
  const insertProductMeta = db.prepare(`
    INSERT INTO product_meta (product_id, market_price)
    VALUES (?, ?)
  `);

  db.transaction(() => {
    for (const f of farmersSeed) {
      insertFarmer.run(
        f.id,
        f.farm_name,
        f.district,
        f.story,
        JSON.stringify(f.certifications),
        f.contact,
        nowIso
      );
      insertFarmerMeta.run(f.id, f.banner_image, f.tamil_name);
    }

    for (const p of productsSeed) {
      insertProduct.run(
        p.id,
        p.farmer_id,
        p.name_en,
        p.name_ta,
        p.category,
        p.price,
        p.unit,
        p.district,
        p.image,
        p.quantity,
        p.harvested_at,
        p.expires_at,
        nowIso
      );
      insertProductMeta.run(p.id, p.market_price);
    }
  })();

  console.log(
    `[Seed] Inserted ${farmersSeed.length} Tamil Nadu farmers and ${productsSeed.length} products into farm_market.db`
  );
}

function migrateLegacyProductImages() {
  const imageMapping = [
    ['/src/assets/images/single_brinjal_1795676869979.jpg', '/assets/products/brinjal.jpg'],
    ['/src/assets/images/single_okra_1795676870355.jpg', '/assets/products/okra.jpg'],
    ['/src/assets/images/single_drumstick_1795676870656.jpg', '/assets/products/drumstick.jpg'],
    ['/src/assets/images/single_ash_gourd_1795676870382.jpg', '/assets/products/ash_gourd.jpg'],
    ['/src/assets/images/single_bitter_gourd_1795676871898.jpg', '/assets/products/bitter_gourd.jpg'],
    ['/src/assets/images/single_ridge_gourd_1795676871606.jpg', '/assets/products/ridge_gourd.jpg'],
    ['/src/assets/images/single_tomato_1795676873195.jpg', '/assets/products/tomato.jpg'],
    ['/src/assets/images/single_small_onion_1795676872352.jpg', '/assets/products/small_onion.jpg'],
    ['/src/assets/images/single_carrot_1795676872800.jpg', '/assets/products/carrot.jpg'],
    ['/src/assets/images/single_beetroot_1795676873604.jpg', '/assets/products/beetroot.jpg'],
    ['/src/assets/images/tn_salem_mango_1795673299757.jpg', '/assets/products/salem_mango.jpg'],
    ['/src/assets/images/single_poovan_banana_1795676874109.jpg', '/assets/products/poovan_banana.jpg'],
    ['/src/assets/images/single_theni_grapes_1795676873940.jpg', '/assets/products/theni_grapes.jpg'],
    ['/src/assets/images/single_jackfruit_1795676991202.jpg', '/assets/products/jackfruit.jpg'],
    ['/src/assets/images/single_sapota_1795676946314.jpg', '/assets/products/sapota.jpg'],
    ['/src/assets/images/single_custard_apple_1795676991924.jpg', '/assets/products/custard_apple.jpg'],
    ['/src/assets/images/single_pomegranate_1795676875615.jpg', '/assets/products/pomegranate.jpg'],
    ['/src/assets/images/single_ponni_rice_crop.jpg', '/assets/products/ponni_rice.jpg'],
    ['/src/assets/images/single_ragi_1795676888500.jpg', '/assets/products/ragi.jpg'],
    ['/src/assets/images/single_kambu_1795676991684.jpg', '/assets/products/kambu.jpg'],
    ['/src/assets/images/single_varagu_clean.jpg', '/assets/products/varagu.jpg'],
    ['/src/assets/images/single_thenai_crop.jpg', '/assets/products/thenai.jpg'],
    ['/src/assets/images/single_erode_turmeric_crop.jpg', '/assets/products/erode_turmeric.jpg'],
    ['/src/assets/images/single_groundnut_1795676946137.jpg', '/assets/products/groundnut.jpg'],
    ['/src/assets/images/tn_pollachi_coconut_1795673346547.jpg', '/assets/products/pollachi_coconut.jpg'],
    ['/src/assets/images/single_nilgiri_honey_crop.jpg', '/assets/products/nilgiri_honey.jpg'],
    ['/src/assets/images/single_cow_milk_clean.jpg', '/assets/products/cow_milk.jpg'],
    ['/src/assets/images/single_ghee_clean.jpg', '/assets/products/ghee.jpg'],
  ];

  const updateProductImg = db.prepare('UPDATE products SET image = ? WHERE image = ?');
  const updateArchivedImg = db.prepare('UPDATE archived_products SET image = ? WHERE image = ?');
  const updateBannerImg = db.prepare('UPDATE farmer_meta SET banner_image = ? WHERE banner_image = ?');

  db.transaction(() => {
    for (const [oldPath, newPath] of imageMapping) {
      updateProductImg.run(newPath, oldPath);
      updateArchivedImg.run(newPath, oldPath);
      updateBannerImg.run(newPath, oldPath);
    }
  })();
}

seedDatabase();
migrateLegacyProductImages();
runCleanup('startup');

// Schedule cleanup every hour at minute 0
cron.schedule('0 * * * *', () => {
  runCleanup('hourly-cron');
});

const app = express();
app.set('trust proxy', 1);

const ALLOWED_LOCAL_ORIGINS = new Set([
  'http://localhost:3000',
  'http://127.0.0.1:3000',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
]);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin) return callback(null, true);
      if (ALLOWED_LOCAL_ORIGINS.has(origin)) return callback(null, true);
      if (process.env.APP_URL && origin === process.env.APP_URL) return callback(null, true);
      try {
        const parsed = new URL(origin);
        if (
          parsed.protocol === 'https:' &&
          (parsed.hostname.endsWith('.run.app') || parsed.hostname.endsWith('.aistudio.google.com'))
        ) {
          return callback(null, true);
        }
      } catch {
        return callback(new Error('Origin not allowed by CORS'));
      }
      return callback(new Error('Origin not allowed by CORS'));
    },
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'x-admin-key'],
  })
);

app.use(express.json({ limit: '6mb' }));

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ success: true, status: 'ok', timestamp: new Date().toISOString() });
});

// Admin status & first-run claim endpoints (used when ADMIN_KEY env is unset)
app.get('/api/admin/status', (_req, res) => {
  const envKeyConfigured = Boolean((process.env.ADMIN_KEY || '').trim());
  const claimed = Boolean(getStoredAdminKeyHash());
  res.json({
    success: true,
    configured: envKeyConfigured || claimed,
    source: envKeyConfigured ? 'env' : claimed ? 'claimed' : 'unclaimed',
  });
});

app.post('/api/admin/claim', (req, res) => {
  const envKeyConfigured = Boolean((process.env.ADMIN_KEY || '').trim());
  if (envKeyConfigured || getStoredAdminKeyHash()) {
    return res.status(409).json({
      success: false,
      error: 'An admin key is already configured.',
    });
  }

  const candidate = typeof req.body?.adminKey === 'string' ? req.body.adminKey.trim() : '';
  if (candidate.length < 6 || candidate.length > 128) {
    return res.status(400).json({
      success: false,
      error: 'Admin key must be between 6 and 128 characters.',
    });
  }

  const nowIso = new Date().toISOString();
  const hashed = hashSecret(candidate);
  db.prepare(
    `INSERT INTO admin_settings (key, value, updated_at)
     VALUES ('admin_key_hash', ?, ?)`
  ).run(hashed, nowIso);

  return res.status(201).json({ success: true, claimed: true });
});

// GET /api/products?category=&district=&search=
app.get('/api/products', (req, res) => {
  try {
    const category = sanitizeText(req.query.category || '', 40).toLowerCase();
    const district = sanitizeText(req.query.district || '', 80);
    const search = sanitizeText(req.query.search || '', 120).toLowerCase();
    const nowIso = new Date().toISOString();

    const conditions = [`p.status = 'active'`, `p.expires_at > ?`, `p.quantity > 0`];
    const params = [nowIso];

    if (category && category !== 'all') {
      conditions.push(`LOWER(p.category) = ?`);
      params.push(category);
    }

    if (district && district.toLowerCase() !== 'all') {
      conditions.push(`LOWER(p.district) = ?`);
      params.push(district.toLowerCase());
    }

    if (search) {
      const tokens = search.split(/\s+/).filter(Boolean);
      const categoryKeywordMap = {
        vegetables: ['vegetable', 'vegetables', 'veggie', 'காய்கறிகள்'],
        fruits: ['fruit', 'fruits', 'பழங்கள்'],
        grains: ['grain', 'grains', 'millet', 'millets', 'தானியங்கள்', 'சிறுதானியங்கள்'],
        others: ['other', 'others', 'spice', 'spices', 'dairy', 'honey', 'மற்றவை'],
      };

      for (const token of tokens) {
        const likePattern = `%${token}%`;
        const matchedCats = Object.entries(categoryKeywordMap)
          .filter(([, words]) => words.some((w) => w.includes(token)))
          .map(([catId]) => catId);

        if (matchedCats.length > 0) {
          const catPlaceholders = matchedCats.map(() => '?').join(', ');
          conditions.push(`(
            LOWER(p.name_en) LIKE ?
            OR LOWER(p.name_ta) LIKE ?
            OR LOWER(p.category) LIKE ?
            OR LOWER(p.district) LIKE ?
            OR LOWER(f.farm_name) LIKE ?
            OR LOWER(p.category) IN (${catPlaceholders})
          )`);
          params.push(
            likePattern,
            likePattern,
            likePattern,
            likePattern,
            likePattern,
            ...matchedCats
          );
        } else {
          conditions.push(`(
            LOWER(p.name_en) LIKE ?
            OR LOWER(p.name_ta) LIKE ?
            OR LOWER(p.category) LIKE ?
            OR LOWER(p.district) LIKE ?
            OR LOWER(f.farm_name) LIKE ?
          )`);
          params.push(likePattern, likePattern, likePattern, likePattern, likePattern);
        }
      }
    }

    const sql = `
      SELECT
        p.id, p.farmer_id, p.name_en, p.name_ta, p.category, p.price, p.unit,
        p.district, p.image, p.quantity, p.harvested_at, p.expires_at, p.status, p.created_at,
        pm.market_price,
        f.farm_name, f.district AS farmer_district, f.certifications AS farmer_certifications
      FROM products p
      LEFT JOIN farmers f ON f.id = p.farmer_id
      LEFT JOIN product_meta pm ON pm.product_id = p.id
      WHERE ${conditions.join(' AND ')}
      ORDER BY p.created_at DESC, p.name_en ASC
    `;

    const nowMs = Date.now();
    const rows = db
      .prepare(sql)
      .all(...params)
      .map((row) => ({
        ...computeProductWarning(row, nowMs),
        farmer_certifications: parseCertifications(row.farmer_certifications),
      }));

    return res.json({ success: true, products: rows });
  } catch (err) {
    console.error('[GET /api/products]', err);
    return res.status(500).json({ success: false, error: 'Failed to load products.' });
  }
});

// GET /api/products/:id
app.get('/api/products/:id', (req, res) => {
  try {
    const id = sanitizeText(req.params.id, 80);
    if (!id) {
      return res.status(400).json({ success: false, error: 'Product ID is required.' });
    }

    const row = db
      .prepare(
        `SELECT
          p.id, p.farmer_id, p.name_en, p.name_ta, p.category, p.price, p.unit,
          p.district, p.image, p.quantity, p.harvested_at, p.expires_at, p.status, p.created_at,
          pm.market_price,
          f.id AS f_id, f.farm_name, f.district AS farmer_district, f.story AS farmer_story,
          f.certifications AS farmer_certifications, f.contact AS farmer_contact,
          fm.banner_image AS farmer_banner, fm.tamil_name AS farmer_tamil_name
        FROM products p
        LEFT JOIN farmers f ON f.id = p.farmer_id
        LEFT JOIN product_meta pm ON pm.product_id = p.id
        LEFT JOIN farmer_meta fm ON fm.farmer_id = f.id
        WHERE p.id = ?`
      )
      .get(id);

    if (!row) {
      return res.status(404).json({ success: false, error: 'Product not found.' });
    }

    const productWithWarning = computeProductWarning({
      id: row.id,
      farmer_id: row.farmer_id,
      name_en: row.name_en,
      name_ta: row.name_ta,
      category: row.category,
      price: row.price,
      market_price: row.market_price,
      unit: row.unit,
      district: row.district,
      image: row.image,
      quantity: row.quantity,
      harvested_at: row.harvested_at,
      expires_at: row.expires_at,
      status: row.status,
      created_at: row.created_at,
    });

    return res.json({
      success: true,
      product: productWithWarning,
      farmer: row.f_id
        ? {
            id: row.f_id,
            farm_name: row.farm_name,
            tamil_name: row.farmer_tamil_name || '',
            district: row.farmer_district,
            story: row.farmer_story,
            certifications: parseCertifications(row.farmer_certifications),
            contact: row.farmer_contact,
            banner_image:
              row.farmer_banner || '/src/assets/images/tn_farm_landscape_1795673298473.jpg',
          }
        : null,
    });
  } catch (err) {
    console.error('[GET /api/products/:id]', err);
    return res.status(500).json({ success: false, error: 'Failed to fetch product details.' });
  }
});

// GET /api/farmers
app.get('/api/farmers', (_req, res) => {
  try {
    const nowIso = new Date().toISOString();
    const rows = db
      .prepare(
        `SELECT
          f.id, f.farm_name, f.district, f.story, f.certifications, f.contact, f.created_at,
          fm.banner_image, fm.tamil_name,
          (SELECT COUNT(*) FROM products p WHERE p.farmer_id = f.id AND p.status = 'active' AND p.expires_at > ? AND p.quantity > 0) AS active_product_count
        FROM farmers f
        LEFT JOIN farmer_meta fm ON fm.farmer_id = f.id
        ORDER BY f.created_at DESC, f.farm_name ASC`
      )
      .all(nowIso);

    const farmers = rows.map((f) => ({
      ...f,
      certifications: parseCertifications(f.certifications),
      banner_image: f.banner_image || '/src/assets/images/tn_farm_landscape_1795673298473.jpg',
      tamil_name: f.tamil_name || '',
    }));

    return res.json({ success: true, farmers });
  } catch (err) {
    console.error('[GET /api/farmers]', err);
    return res.status(500).json({ success: false, error: 'Failed to load farmers.' });
  }
});

// GET /api/farmers/:id (includes farmer's products with 24h warning flag)
app.get('/api/farmers/:id', (req, res) => {
  try {
    const id = sanitizeText(req.params.id, 80);
    if (!id) {
      return res.status(400).json({ success: false, error: 'Farmer ID is required.' });
    }

    const farmerRow = db
      .prepare(
        `SELECT f.id, f.farm_name, f.district, f.story, f.certifications, f.contact, f.created_at,
                fm.banner_image, fm.tamil_name
         FROM farmers f
         LEFT JOIN farmer_meta fm ON fm.farmer_id = f.id
         WHERE f.id = ?`
      )
      .get(id);

    if (!farmerRow) {
      return res.status(404).json({ success: false, error: 'Farmer not found.' });
    }

    const nowMs = Date.now();
    const productRows = db
      .prepare(
        `SELECT p.*, pm.market_price
         FROM products p
         LEFT JOIN product_meta pm ON pm.product_id = p.id
         WHERE p.farmer_id = ?
         ORDER BY p.expires_at ASC`
      )
      .all(id)
      .map((p) => computeProductWarning(p, nowMs));

    return res.json({
      success: true,
      farmer: {
        ...farmerRow,
        certifications: parseCertifications(farmerRow.certifications),
        banner_image:
          farmerRow.banner_image || '/src/assets/images/tn_farm_landscape_1795673298473.jpg',
        tamil_name: farmerRow.tamil_name || '',
      },
      products: productRows,
    });
  } catch (err) {
    console.error('[GET /api/farmers/:id]', err);
    return res.status(500).json({ success: false, error: 'Failed to load farmer profile.' });
  }
});

// POST /api/farmers — register farmer + products in one transaction
app.post('/api/farmers', (req, res) => {
  try {
    const body = req.body || {};
    const farmName = sanitizeText(body.farm_name ?? body.name, 120);
    const tamilName = sanitizeText(body.tamil_name ?? '', 120);
    const district = sanitizeText(body.district, 80);
    const story = sanitizeText(body.story, 1200, { allowNewlines: true });
    const contact = sanitizeText(body.contact ?? '', 80);
    const certifications = parseCertifications(body.certifications);
    const bannerImage = sanitizeImageUrl(body.banner_image ?? body.bannerImage ?? '');

    if (!farmName) {
      return res.status(400).json({ success: false, error: 'Farm name is required.' });
    }
    if (!district) {
      return res.status(400).json({ success: false, error: 'District is required.' });
    }
    if (bannerImage === null) {
      return res.status(400).json({ success: false, error: 'Invalid farm banner image URL.' });
    }

    const rawProducts = Array.isArray(body.products) ? body.products : [];
    if (rawProducts.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'At least one product listing is required.',
      });
    }

    const normalizedProducts = [];
    for (let i = 0; i < rawProducts.length; i += 1) {
      const p = rawProducts[i] || {};
      const nameEn = sanitizeText(p.name_en ?? p.englishName ?? p.name, 120);
      const nameTa = sanitizeText(p.name_ta ?? p.tamilName ?? nameEn, 120);
      const category = sanitizeText(p.category, 40).toLowerCase();
      const price = Number(p.price);
      const marketPriceRaw = p.market_price !== undefined ? Number(p.market_price) : NaN;
      const unit = sanitizeText(p.unit, 40);
      const quantity = p.quantity !== undefined ? Number(p.quantity) : 25;
      const expiresAtIso = parseFutureIsoDate(p.expires_at);
      const harvestedAtIso =
        parseIsoDateOrNull(p.harvested_at) || new Date().toISOString();
      const imageUrl = sanitizeImageUrl(p.image ?? '');

      if (!nameEn) {
        return res.status(400).json({
          success: false,
          error: `Product #${i + 1}: Product name is required.`,
        });
      }
      if (!VALID_CATEGORIES.has(category)) {
        return res.status(400).json({
          success: false,
          error: `Product #${i + 1}: Category must be one of vegetables, fruits, grains, or others.`,
        });
      }
      if (!Number.isFinite(price) || price <= 0) {
        return res.status(400).json({
          success: false,
          error: `Product #${i + 1}: Price must be greater than 0.`,
        });
      }
      if (!unit) {
        return res.status(400).json({
          success: false,
          error: `Product #${i + 1}: Unit (e.g. kg, litre, dozen) is required.`,
        });
      }
      if (!Number.isInteger(quantity) || quantity < 1) {
        return res.status(400).json({
          success: false,
          error: `Product #${i + 1}: Quantity must be a whole number of at least 1.`,
        });
      }
      if (!expiresAtIso) {
        return res.status(400).json({
          success: false,
          error: `Product #${i + 1}: A valid future expires_at deadline is required.`,
        });
      }
      if (imageUrl === null) {
        return res.status(400).json({
          success: false,
          error: `Product #${i + 1}: Invalid product image URL or format.`,
        });
      }

      normalizedProducts.push({
        id: `prod-${uuidv4().slice(0, 8)}`,
        name_en: nameEn,
        name_ta: nameTa || nameEn,
        category,
        price: Math.round(price * 100) / 100,
        market_price:
          Number.isFinite(marketPriceRaw) && marketPriceRaw >= price
            ? Math.round(marketPriceRaw * 100) / 100
            : Math.round(price * 1.25),
        unit,
        district: sanitizeText(p.district || district, 80) || district,
        image: imageUrl || '/src/assets/images/single_brinjal_1795676869979.jpg',
        quantity,
        harvested_at: harvestedAtIso,
        expires_at: expiresAtIso,
      });
    }

    const nowIso = new Date().toISOString();
    const farmerId = `farm-${uuidv4().slice(0, 8)}`;
    const defaultStory =
      story ||
      `${farmName} is a local family farmstead in ${district} district growing fresh seasonal harvests directly for Tamil Nadu households.`;
    const finalCerts = certifications.length > 0 ? certifications : ['Traditional'];
    const finalBanner =
      bannerImage || '/src/assets/images/tn_farm_landscape_1795673298473.jpg';

    const insertFarmer = db.prepare(`
      INSERT INTO farmers (id, farm_name, district, story, certifications, contact, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    const insertFarmerMeta = db.prepare(`
      INSERT INTO farmer_meta (farmer_id, banner_image, tamil_name)
      VALUES (?, ?, ?)
    `);
    const insertProduct = db.prepare(`
      INSERT INTO products (
        id, farmer_id, name_en, name_ta, category, price, unit, district,
        image, quantity, harvested_at, expires_at, status, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active', ?)
    `);
    const insertProductMeta = db.prepare(`
      INSERT INTO product_meta (product_id, market_price)
      VALUES (?, ?)
    `);

    const created = db.transaction(() => {
      insertFarmer.run(
        farmerId,
        farmName,
        district,
        defaultStory,
        JSON.stringify(finalCerts),
        contact || 'Direct via Uzhavar Sandhai Hub',
        nowIso
      );
      insertFarmerMeta.run(farmerId, finalBanner, tamilName);

      for (const prod of normalizedProducts) {
        insertProduct.run(
          prod.id,
          farmerId,
          prod.name_en,
          prod.name_ta,
          prod.category,
          prod.price,
          prod.unit,
          prod.district,
          prod.image,
          prod.quantity,
          prod.harvested_at,
          prod.expires_at,
          nowIso
        );
        insertProductMeta.run(prod.id, prod.market_price);
      }

      return {
        farmer: {
          id: farmerId,
          farm_name: farmName,
          tamil_name: tamilName,
          district,
          story: defaultStory,
          certifications: finalCerts,
          contact: contact || 'Direct via Uzhavar Sandhai Hub',
          banner_image: finalBanner,
          created_at: nowIso,
        },
        products: normalizedProducts.map((p) =>
          computeProductWarning({
            ...p,
            farmer_id: farmerId,
            status: 'active',
            created_at: nowIso,
          })
        ),
      };
    })();

    return res.status(201).json({ success: true, ...created });
  } catch (err) {
    console.error('[POST /api/farmers]', err);
    return res.status(500).json({ success: false, error: 'Failed to register farmer.' });
  }
});

const ALLOWED_NETBANKING_BANKS = new Set([
  'State Bank of India',
  'Indian Bank',
  'Karur Vysya Bank',
  'Tamilnad Mercantile Bank',
  'HDFC Bank',
  'ICICI Bank',
  'Canara Bank',
  'Axis Bank',
  'Indian Overseas Bank',
]);

function maskUpiId(upiId) {
  const parts = String(upiId || '').split('@');
  if (parts.length !== 2) return 'UPI Verified';
  const [user, handle] = parts;
  const prefix = user.slice(0, Math.min(2, user.length));
  return `${prefix}***@${handle}`;
}

function detectCardBrand(digits) {
  if (/^4/.test(digits)) return 'Visa';
  if (/^(5[1-5]|2[2-7])/.test(digits)) return 'Mastercard';
  if (/^(60|65|81|82|508)/.test(digits)) return 'RuPay';
  return 'Card';
}

function passesLuhnCheck(digits) {
  let sum = 0;
  let shouldDouble = false;
  for (let i = digits.length - 1; i >= 0; i -= 1) {
    let digit = Number(digits[i]);
    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    shouldDouble = !shouldDouble;
  }
  return sum % 10 === 0;
}

function validateCardExpiry(expiryRaw) {
  const match = /^(\d{2})\/(\d{2})$/.exec(String(expiryRaw || '').trim());
  if (!match) return false;
  const month = Number(match[1]);
  const year = 2000 + Number(match[2]);
  if (month < 1 || month > 12) return false;
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;
  if (year < currentYear || (year === currentYear && month < currentMonth)) {
    return false;
  }
  return true;
}

function validateAndPreparePayment(rawMethod, rawDetails = {}) {
  const method = sanitizeText(rawMethod || 'cod', 30).toLowerCase();
  const details = rawDetails && typeof rawDetails === 'object' ? rawDetails : {};

  if (!['upi', 'card', 'netbanking', 'cod'].includes(method)) {
    return {
      error: 'Payment method must be one of upi, card, netbanking, or cod.',
    };
  }

  if (method === 'cod') {
    return {
      method: 'cod',
      status: 'pending_cod',
      summary: 'Cash / UPI on Delivery',
    };
  }

  if (method === 'upi') {
    const upiApp = sanitizeText(details.upi_app ?? details.upiApp ?? 'UPI', 40) || 'UPI';
    const upiId = sanitizeText(details.upi_id ?? details.upiId ?? '', 80);
    if (upiId) {
      if (!/^[a-zA-Z0-9._-]{2,64}@[a-zA-Z0-9]{2,32}$/.test(upiId)) {
        return { error: 'Please enter a valid UPI ID (for example, name@oksbi).' };
      }
      return {
        method: 'upi',
        status: 'paid',
        summary: `${upiApp} · ${maskUpiId(upiId)}`,
      };
    }
    if (!['GPay', 'PhonePe', 'BHIM', 'Paytm', 'QR', 'UPI'].includes(upiApp)) {
      return { error: 'Please select a valid UPI app or enter your UPI ID.' };
    }
    return {
      method: 'upi',
      status: 'paid',
      summary: `${upiApp} Instant UPI`,
    };
  }

  if (method === 'card') {
    const holder = sanitizeText(details.card_holder ?? details.cardHolder ?? '', 80);
    const expiry = sanitizeText(details.card_expiry ?? details.cardExpiry ?? '', 10);
    const rawNumber = String(details.card_number ?? details.cardNumber ?? '').replace(/\D/g, '');
    let last4 = sanitizeText(details.card_last4 ?? details.cardLast4 ?? '', 4).replace(/\D/g, '');
    let brand = sanitizeText(details.card_brand ?? details.cardBrand ?? '', 30);

    if (!holder || holder.length < 2) {
      return { error: 'Cardholder name is required.' };
    }
    if (!validateCardExpiry(expiry)) {
      return { error: 'Please provide a valid future card expiry (MM/YY).' };
    }

    if (rawNumber) {
      if (rawNumber.length < 13 || rawNumber.length > 19 || !passesLuhnCheck(rawNumber)) {
        return { error: 'Please enter a valid debit or credit card number.' };
      }
      last4 = rawNumber.slice(-4);
      brand = brand || detectCardBrand(rawNumber);
    } else if (!/^\d{4}$/.test(last4)) {
      return { error: 'Card last 4 digits are required.' };
    }

    const safeBrand = ['Visa', 'Mastercard', 'RuPay', 'Card'].includes(brand) ? brand : 'Card';
    return {
      method: 'card',
      status: 'paid',
      summary: `${safeBrand} •••• ${last4}`,
    };
  }

  if (method === 'netbanking') {
    const bankName = sanitizeText(details.bank_name ?? details.bankName ?? '', 80);
    if (!ALLOWED_NETBANKING_BANKS.has(bankName)) {
      return { error: 'Please select a supported bank for Net Banking.' };
    }
    return {
      method: 'netbanking',
      status: 'paid',
      summary: `Net Banking · ${bankName}`,
    };
  }

  return { error: 'Invalid payment configuration.' };
}

// POST /api/orders — transactional order placement & payment recording with stock checks & decrement
app.post('/api/orders', (req, res) => {
  try {
    const body = req.body || {};
    const name = sanitizeText(body.name ?? body.customerName, 120);
    const phone = sanitizeText(body.phone, 30);
    const fulfilment = sanitizeText(
      body.fulfilment ?? body.fulfillment ?? 'pickup',
      30
    ).toLowerCase();
    const address = sanitizeText(body.address ?? '', 260);
    const timeSlot = sanitizeText(body.time_slot ?? body.timeSlot, 120);
    const items = Array.isArray(body.items) ? body.items : [];
    const paymentPrep = validateAndPreparePayment(
      body.payment_method ?? body.paymentMethod,
      body.payment_details ?? body.paymentDetails
    );

    if (!name) {
      return res.status(400).json({ success: false, error: 'Customer name is required.' });
    }
    if (!phone || phone.replace(/\D/g, '').length < 7) {
      return res.status(400).json({ success: false, error: 'A valid phone number is required.' });
    }
    if (fulfilment !== 'pickup' && fulfilment !== 'delivery') {
      return res.status(400).json({
        success: false,
        error: 'Fulfilment must be either pickup or delivery.',
      });
    }
    if (fulfilment === 'delivery' && !address) {
      return res.status(400).json({
        success: false,
        error: 'Delivery address is required for doorstep delivery.',
      });
    }
    if (!timeSlot) {
      return res.status(400).json({ success: false, error: 'Preferred time slot is required.' });
    }
    if (items.length === 0) {
      return res.status(400).json({ success: false, error: 'Order must contain at least one item.' });
    }
    if (paymentPrep.error) {
      return res.status(400).json({ success: false, error: paymentPrep.error });
    }

    // Aggregate quantities per product_id in case duplicates are passed
    const requestedMap = new Map();
    for (const item of items) {
      const productId = sanitizeText(item.product_id ?? item.productId, 80);
      const qty = Number(item.quantity);
      if (!productId || !Number.isInteger(qty) || qty < 1) {
        return res.status(400).json({
          success: false,
          error: 'Each order item requires a valid product_id and positive integer quantity.',
        });
      }
      requestedMap.set(productId, (requestedMap.get(productId) || 0) + qty);
    }

    const nowIso = new Date().toISOString();

    const generateUniqueOrderId = () => {
      for (let attempt = 0; attempt < 10; attempt += 1) {
        const candidate = `TNF-${Math.floor(100000 + Math.random() * 900000)}`;
        const existing = db.prepare('SELECT id FROM orders WHERE id = ?').get(candidate);
        if (!existing) return candidate;
      }
      return `TNF-${String(Date.now()).slice(-6)}`;
    };

    const generatePaymentId = () => `PAY-${uuidv4().slice(0, 8).toUpperCase()}`;

    const orderResult = db.transaction(() => {
      const verifiedItems = [];
      let subtotal = 0;

      for (const [productId, reqQty] of requestedMap.entries()) {
        const product = db
          .prepare(
            `SELECT p.*, f.farm_name
             FROM products p
             LEFT JOIN farmers f ON f.id = p.farmer_id
             WHERE p.id = ?`
          )
          .get(productId);

        if (!product) {
          throw Object.assign(new Error(`Product "${productId}" was not found.`), {
            statusCode: 400,
          });
        }
        if (product.status !== 'active' || product.expires_at <= nowIso) {
          throw Object.assign(
            new Error(`"${product.name_en}" has expired or is no longer available.`),
            { statusCode: 400 }
          );
        }
        if (product.quantity < reqQty) {
          throw Object.assign(
            new Error(
              `Insufficient stock for "${product.name_en}" (requested ${reqQty}, available ${product.quantity}).`
            ),
            { statusCode: 400 }
          );
        }

        const newQuantity = product.quantity - reqQty;
        const newStatus = newQuantity === 0 ? 'sold_out' : 'active';
        db.prepare(`UPDATE products SET quantity = ?, status = ? WHERE id = ?`).run(
          newQuantity,
          newStatus,
          productId
        );

        const lineTotal = Math.round(product.price * reqQty * 100) / 100;
        subtotal += lineTotal;

        verifiedItems.push({
          product_id: product.id,
          name_en: product.name_en,
          name_ta: product.name_ta,
          district: product.district,
          farm_name: product.farm_name || 'Tamil Nadu Farm',
          unit: product.unit,
          quantity: reqQty,
          unit_price: product.price,
          line_total: lineTotal,
        });
      }

      const roundedSubtotal = Math.round(subtotal * 100) / 100;
      const deliveryFee = fulfilment === 'delivery' && roundedSubtotal < 600 ? 40 : 0;
      const total = Math.round((roundedSubtotal + deliveryFee) * 100) / 100;
      const orderId = generateUniqueOrderId();
      const paymentReference = generatePaymentId();
      const finalAddress =
        fulfilment === 'delivery' ? address : address || 'Nearest Uzhavar Sandhai Hub';
      const orderStatus = paymentPrep.status === 'paid' ? 'confirmed' : 'placed';

      db.prepare(
        `INSERT INTO orders (
          id, name, phone, fulfilment, address, time_slot, items,
          subtotal, delivery_fee, total, status,
          payment_method, payment_status, payment_reference, payment_summary, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      ).run(
        orderId,
        name,
        phone,
        fulfilment,
        finalAddress,
        timeSlot,
        JSON.stringify(verifiedItems),
        roundedSubtotal,
        deliveryFee,
        total,
        orderStatus,
        paymentPrep.method,
        paymentPrep.status,
        paymentReference,
        paymentPrep.summary,
        nowIso
      );

      db.prepare(
        `INSERT INTO payments (id, order_id, method, amount, currency, status, masked_details, created_at)
         VALUES (?, ?, ?, ?, 'INR', ?, ?, ?)`
      ).run(
        paymentReference,
        orderId,
        paymentPrep.method,
        total,
        paymentPrep.status,
        paymentPrep.summary,
        nowIso
      );

      const insertOrderItem = db.prepare(
        `INSERT INTO order_items (order_id, product_id, quantity, unit_price)
         VALUES (?, ?, ?, ?)`
      );
      for (const item of verifiedItems) {
        insertOrderItem.run(orderId, item.product_id, item.quantity, item.unit_price);
      }

      return {
        id: orderId,
        name,
        phone,
        fulfilment,
        address: finalAddress,
        time_slot: timeSlot,
        delivery_fee: deliveryFee,
        subtotal: roundedSubtotal,
        total,
        status: orderStatus,
        payment_method: paymentPrep.method,
        payment_status: paymentPrep.status,
        payment_reference: paymentReference,
        payment_summary: paymentPrep.summary,
        items: verifiedItems,
        created_at: nowIso,
      };
    })();

    return res.status(201).json({ success: true, order: orderResult });
  } catch (err) {
    if (err.statusCode === 400) {
      return res.status(400).json({ success: false, error: err.message });
    }
    console.error('[POST /api/orders]', err);
    return res.status(500).json({ success: false, error: 'Failed to place order.' });
  }
});

// GET /api/orders/lookup?orderId=&phone= — customer order & payment receipt verification
app.get('/api/orders/lookup', (req, res) => {
  try {
    const orderId = sanitizeText(req.query.orderId || '', 40).toUpperCase();
    const phoneDigits = String(req.query.phone || '').replace(/\D/g, '');

    if (!orderId || !/^TNF-\d{6,}$/.test(orderId)) {
      return res.status(400).json({
        success: false,
        error: 'Please enter a valid Order ID (e.g., TNF-123456).',
      });
    }
    if (phoneDigits.length < 7) {
      return res.status(400).json({
        success: false,
        error: 'Please enter the phone number used when placing the order.',
      });
    }

    const row = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId);
    if (!row) {
      return res.status(404).json({
        success: false,
        error: 'No order found matching that Order ID and phone number.',
      });
    }

    const storedDigits = String(row.phone || '').replace(/\D/g, '');
    const reqLast = phoneDigits.slice(-10);
    const storedLast = storedDigits.slice(-10);
    if (!storedLast || !constantTimeEquals(reqLast, storedLast)) {
      return res.status(404).json({
        success: false,
        error: 'No order found matching that Order ID and phone number.',
      });
    }

    let parsedItems = [];
    try {
      parsedItems = JSON.parse(row.items || '[]');
    } catch {
      parsedItems = [];
    }

    return res.json({
      success: true,
      order: {
        id: row.id,
        name: row.name,
        phone: row.phone,
        fulfilment: row.fulfilment,
        address: row.address || 'Nearest Uzhavar Sandhai Hub',
        time_slot: row.time_slot,
        subtotal: row.subtotal ?? row.total,
        delivery_fee: row.delivery_fee ?? 0,
        total: row.total,
        status: row.status,
        payment_method: row.payment_method || 'cod',
        payment_status: row.payment_status || 'pending_cod',
        payment_reference: row.payment_reference || '',
        payment_summary: row.payment_summary || 'Cash / UPI on Delivery',
        items: parsedItems,
        created_at: row.created_at,
      },
    });
  } catch (err) {
    console.error('[GET /api/orders/lookup]', err);
    return res.status(500).json({ success: false, error: 'Failed to look up order.' });
  }
});

// PATCH /api/products/:id — farmer/admin updates price, quantity, or expires_at
app.patch('/api/products/:id', requireAdminKey, (req, res) => {
  try {
    const id = sanitizeText(req.params.id, 80);
    if (!id) {
      return res.status(400).json({ success: false, error: 'Product ID is required.' });
    }

    const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
    if (!existing) {
      return res.status(404).json({ success: false, error: 'Product not found.' });
    }

    const body = req.body || {};
    const updates = {};

    if (body.price !== undefined) {
      const parsedPrice = Number(body.price);
      if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
        return res.status(400).json({ success: false, error: 'Price must be greater than 0.' });
      }
      updates.price = Math.round(parsedPrice * 100) / 100;
    }

    if (body.quantity !== undefined) {
      const parsedQty = Number(body.quantity);
      if (!Number.isInteger(parsedQty) || parsedQty < 0) {
        return res.status(400).json({
          success: false,
          error: 'Quantity must be a non-negative integer.',
        });
      }
      updates.quantity = parsedQty;
    }

    if (body.expires_at !== undefined) {
      const iso = parseFutureIsoDate(body.expires_at);
      if (!iso) {
        return res.status(400).json({
          success: false,
          error: 'expires_at must be a valid future date.',
        });
      }
      updates.expires_at = iso;
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Provide at least one field to update: price, quantity, or expires_at.',
      });
    }

    const nextPrice = updates.price ?? existing.price;
    const nextQty = updates.quantity ?? existing.quantity;
    const nextExpiresAt = updates.expires_at ?? existing.expires_at;
    const nowIso = new Date().toISOString();
    const nextStatus =
      nextQty <= 0 ? 'sold_out' : nextExpiresAt <= nowIso ? 'expired' : 'active';

    db.prepare(
      `UPDATE products
       SET price = ?, quantity = ?, expires_at = ?, status = ?
       WHERE id = ?`
    ).run(nextPrice, nextQty, nextExpiresAt, nextStatus, id);

    const updated = db
      .prepare(
        `SELECT p.*, pm.market_price
         FROM products p
         LEFT JOIN product_meta pm ON pm.product_id = p.id
         WHERE p.id = ?`
      )
      .get(id);

    return res.json({ success: true, product: computeProductWarning(updated) });
  } catch (err) {
    console.error('[PATCH /api/products/:id]', err);
    return res.status(500).json({ success: false, error: 'Failed to update product.' });
  }
});

// DELETE /api/products/:id — manual product deletion
app.delete('/api/products/:id', requireAdminKey, (req, res) => {
  try {
    const id = sanitizeText(req.params.id, 80);
    if (!id) {
      return res.status(400).json({ success: false, error: 'Product ID is required.' });
    }

    const existing = db.prepare('SELECT id FROM products WHERE id = ?').get(id);
    if (!existing) {
      return res.status(404).json({ success: false, error: 'Product not found.' });
    }

    db.prepare('DELETE FROM products WHERE id = ?').run(id);
    db.prepare('DELETE FROM product_meta WHERE product_id = ?').run(id);

    return res.json({ success: true, deletedId: id });
  } catch (err) {
    console.error('[DELETE /api/products/:id]', err);
    return res.status(500).json({ success: false, error: 'Failed to delete product.' });
  }
});

// GET /api/admin/expiring — lists all active products expiring within the next 48 hours
app.get('/api/admin/expiring', requireAdminKey, (_req, res) => {
  try {
    const nowMs = Date.now();
    const nowIso = new Date(nowMs).toISOString();
    const cutoffIso = new Date(nowMs + FORTY_EIGHT_HOURS_MS).toISOString();

    const rows = db
      .prepare(
        `SELECT p.*, pm.market_price, f.farm_name
         FROM products p
         LEFT JOIN farmers f ON f.id = p.farmer_id
         LEFT JOIN product_meta pm ON pm.product_id = p.id
         WHERE p.status = 'active' AND p.expires_at > ? AND p.expires_at <= ?
         ORDER BY p.expires_at ASC`
      )
      .all(nowIso, cutoffIso)
      .map((row) => computeProductWarning(row, nowMs));

    return res.json({ success: true, products: rows });
  } catch (err) {
    console.error('[GET /api/admin/expiring]', err);
    return res.status(500).json({ success: false, error: 'Failed to fetch expiring products.' });
  }
});

// POST /api/admin/run-cleanup — triggers cleanup manually for testing
app.post('/api/admin/run-cleanup', requireAdminKey, (_req, res) => {
  try {
    const stats = runCleanup('manual-admin');
    return res.json({ success: true, ...stats });
  } catch (err) {
    console.error('[POST /api/admin/run-cleanup]', err);
    return res.status(500).json({ success: false, error: 'Failed to execute cleanup.' });
  }
});

// JSON 404 for unknown API routes
app.use('/api/*', (_req, res) => {
  res.status(404).json({ success: false, error: 'API route not found.' });
});

// JSON error handler (malformed JSON bodies, CORS rejections, etc.)
app.use((err, req, res, next) => {
  if (err && err.type === 'entity.parse.failed') {
    return res.status(400).json({ success: false, error: 'Malformed JSON request body.' });
  }
  if (err && err.message === 'Origin not allowed by CORS') {
    return res.status(403).json({ success: false, error: 'CORS origin not allowed.' });
  }
  if (req.path.startsWith('/api')) {
    console.error('[API Error]', err);
    return res.status(500).json({ success: false, error: 'Internal server error.' });
  }
  return next(err);
});

async function startServer() {
  const distDir = path.resolve(__dirname, 'dist');
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd && fs.existsSync(path.resolve(__dirname, 'index.html'))) {
    try {
      const { createServer: createViteServer } = await import('vite');
      const vite = await createViteServer({
        server: { middlewareMode: true },
        appType: 'spa',
      });
      app.use(vite.middlewares);
    } catch {
      // Standalone API mode if Vite is not installed
      if (fs.existsSync(distDir)) {
        app.use(express.static(distDir));
      }
    }
  } else if (fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Tamil Nadu Farm Market server running on http://localhost:${PORT}`);
  });
}

startServer();
