import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import type { Pool as PgPool } from "pg";

interface SqliteStatement {
  all(...params: unknown[]): Record<string, unknown>[];
  get(...params: unknown[]): Record<string, unknown> | undefined;
  run(...params: unknown[]): { lastInsertRowid?: number | bigint; changes?: number };
}

interface SqliteDatabase {
  exec(sql: string): void;
  prepare(sql: string): SqliteStatement;
}

const isPostgres = Boolean(
  process.env.DATABASE_URL &&
    (process.env.DATABASE_URL.startsWith("postgres://") ||
      process.env.DATABASE_URL.startsWith("postgresql://"))
);

export const DB_ENGINE: "postgresql" | "sqlite" = isPostgres ? "postgresql" : "sqlite";

let pgPool: PgPool | null = null;
let sqliteDb: SqliteDatabase | null = null;
let initPromise: Promise<void> | null = null;

function getSqlite(): SqliteDatabase {
  if (sqliteDb) return sqliteDb;
  const dataDir = process.env.VERCEL
    ? path.join(os.tmpdir(), "fourline-data")
    : path.join(process.cwd(), "data");
  fs.mkdirSync(dataDir, { recursive: true });
  const dbPath = path.join(dataDir, "fourline.db");
  const mod = process.getBuiltinModule?.("node:sqlite") as
    | { DatabaseSync: new (filePath: string) => SqliteDatabase }
    | undefined;
  if (!mod) {
    throw new Error("Node built-in node:sqlite module is unavailable in this runtime.");
  }
  sqliteDb = new mod.DatabaseSync(dbPath);
  sqliteDb.exec("PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;");
  return sqliteDb;
}

async function getPgPool(): Promise<PgPool> {
  if (pgPool) return pgPool;
  const { Pool } = await import("pg");
  pgPool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl:
      process.env.DATABASE_URL?.includes("localhost") ||
      process.env.DATABASE_URL?.includes("127.0.0.1")
        ? false
        : { rejectUnauthorized: false },
  });
  return pgPool;
}

function toPgPlaceholders(sql: string): string {
  let idx = 0;
  return sql.replace(/\?/g, () => `$${++idx}`);
}

export async function dbAll<T = Record<string, unknown>>(
  sql: string,
  params: unknown[] = []
): Promise<T[]> {
  await ensureDbInitialized();
  if (isPostgres) {
    const pool = await getPgPool();
    const res = await pool.query(toPgPlaceholders(sql), params);
    return res.rows as T[];
  }
  const db = getSqlite();
  return db.prepare(sql).all(...params) as T[];
}

export async function dbOne<T = Record<string, unknown>>(
  sql: string,
  params: unknown[] = []
): Promise<T | null> {
  await ensureDbInitialized();
  if (isPostgres) {
    const pool = await getPgPool();
    const res = await pool.query(toPgPlaceholders(sql), params);
    return (res.rows[0] as T) ?? null;
  }
  const db = getSqlite();
  return (db.prepare(sql).get(...params) as T | undefined) ?? null;
}

export async function dbRun(
  sql: string,
  params: unknown[] = []
): Promise<{ lastInsertId: number | null; changes: number }> {
  await ensureDbInitialized();
  if (isPostgres) {
    const pool = await getPgPool();
    const normalized = toPgPlaceholders(sql);
    const isInsert = /^\s*INSERT\s+/i.test(normalized) && !/\bRETURNING\b/i.test(normalized);
    const execSql = isInsert ? `${normalized} RETURNING id` : normalized;
    try {
      const res = await pool.query(execSql, params);
      const id = isInsert && res.rows[0]?.id ? Number(res.rows[0].id) : null;
      return { lastInsertId: id, changes: res.rowCount ?? 0 };
    } catch {
      const res = await pool.query(normalized, params);
      return { lastInsertId: null, changes: res.rowCount ?? 0 };
    }
  }
  const db = getSqlite();
  const info = db.prepare(sql).run(...params);
  return {
    lastInsertId: info.lastInsertRowid !== undefined ? Number(info.lastInsertRowid) : null,
    changes: info.changes ?? 0,
  };
}

export async function ensureDbInitialized(): Promise<void> {
  if (initPromise) return initPromise;
  initPromise = initializeSchemaAndSeeds();
  return initPromise;
}

async function rawExec(sql: string): Promise<void> {
  if (isPostgres) {
    const pool = await getPgPool();
    await pool.query(sql);
  } else {
    const db = getSqlite();
    db.exec(sql);
  }
}

async function rawOne<T = Record<string, unknown>>(
  sql: string,
  params: unknown[] = []
): Promise<T | null> {
  if (isPostgres) {
    const pool = await getPgPool();
    const res = await pool.query(toPgPlaceholders(sql), params);
    return (res.rows[0] as T) ?? null;
  }
  const db = getSqlite();
  return (db.prepare(sql).get(...params) as T | undefined) ?? null;
}

async function rawRun(sql: string, params: unknown[] = []): Promise<void> {
  if (isPostgres) {
    const pool = await getPgPool();
    await pool.query(toPgPlaceholders(sql), params);
  } else {
    const db = getSqlite();
    db.prepare(sql).run(...params);
  }
}

async function initializeSchemaAndSeeds(): Promise<void> {
  if (isPostgres) {
    const schemaPath = path.join(process.cwd(), "supabase", "schema.sql");
    if (fs.existsSync(schemaPath)) {
      const schemaSql = fs.readFileSync(schemaPath, "utf8");
      await rawExec(schemaSql);
    }
  } else {
    await rawExec(`
      CREATE TABLE IF NOT EXISTS site_settings (
        id INTEGER PRIMARY KEY,
        business_name TEXT NOT NULL,
        tagline TEXT NOT NULL,
        address TEXT NOT NULL,
        primary_phone TEXT NOT NULL,
        whatsapp_number TEXT NOT NULL,
        secondary_phones_json TEXT NOT NULL DEFAULT '[]',
        instagram_handle TEXT NOT NULL,
        instagram_url TEXT NOT NULL,
        google_rating_baseline REAL NOT NULL DEFAULT 4.7,
        google_review_count_baseline INTEGER NOT NULL DEFAULT 18,
        google_place_id TEXT NOT NULL DEFAULT '',
        google_maps_url TEXT NOT NULL,
        opening_hours_json TEXT NOT NULL DEFAULT '[]',
        opening_hours_verified INTEGER NOT NULL DEFAULT 0,
        hero_headline TEXT NOT NULL,
        hero_subheadline TEXT NOT NULL,
        hero_description TEXT NOT NULL,
        hero_image_url TEXT NOT NULL,
        about_heading TEXT NOT NULL,
        about_description TEXT NOT NULL,
        about_image_url TEXT NOT NULL,
        updated_at TEXT NOT NULL DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS services (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        slug TEXT UNIQUE NOT NULL,
        name TEXT NOT NULL,
        short_description TEXT NOT NULL,
        full_description TEXT NOT NULL,
        image_url TEXT NOT NULL,
        highlights_json TEXT NOT NULL DEFAULT '[]',
        sort_order INTEGER NOT NULL DEFAULT 0,
        is_published INTEGER NOT NULL DEFAULT 1,
        updated_at TEXT NOT NULL DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS categories (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        slug TEXT UNIQUE NOT NULL,
        name TEXT NOT NULL,
        description TEXT NOT NULL DEFAULT '',
        image_url TEXT NOT NULL DEFAULT '',
        sort_order INTEGER NOT NULL DEFAULT 0,
        is_active INTEGER NOT NULL DEFAULT 1
      );

      CREATE TABLE IF NOT EXISTS products (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        slug TEXT UNIQUE NOT NULL,
        name TEXT NOT NULL,
        brand TEXT NOT NULL DEFAULT '',
        category_id INTEGER NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
        short_description TEXT NOT NULL,
        full_description TEXT NOT NULL DEFAULT '',
        image_url TEXT NOT NULL DEFAULT '',
        images_json TEXT NOT NULL DEFAULT '[]',
        availability_status TEXT DEFAULT NULL,
        specs_json TEXT NOT NULL DEFAULT '[]',
        is_featured INTEGER NOT NULL DEFAULT 0,
        is_published INTEGER NOT NULL DEFAULT 1,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        updated_at TEXT NOT NULL DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS brands (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT UNIQUE NOT NULL,
        category_note TEXT NOT NULL DEFAULT '',
        verification_status TEXT NOT NULL DEFAULT 'pending_shop_verification',
        show_disclaimer INTEGER NOT NULL DEFAULT 1,
        sort_order INTEGER NOT NULL DEFAULT 0,
        is_active INTEGER NOT NULL DEFAULT 1
      );

      CREATE TABLE IF NOT EXISTS gallery_categories (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        slug TEXT UNIQUE NOT NULL,
        name TEXT UNIQUE NOT NULL,
        sort_order INTEGER NOT NULL DEFAULT 0,
        is_active INTEGER NOT NULL DEFAULT 1
      );

      CREATE TABLE IF NOT EXISTS gallery_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        category TEXT NOT NULL,
        vehicle_model TEXT NOT NULL DEFAULT '',
        caption TEXT NOT NULL DEFAULT '',
        description TEXT NOT NULL DEFAULT '',
        image_url TEXT NOT NULL DEFAULT '',
        before_image_url TEXT NOT NULL DEFAULT '',
        after_image_url TEXT NOT NULL DEFAULT '',
        is_before_after INTEGER NOT NULL DEFAULT 0,
        is_featured INTEGER NOT NULL DEFAULT 0,
        is_published INTEGER NOT NULL DEFAULT 1,
        sort_order INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS testimonials (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        author_name TEXT NOT NULL,
        rating INTEGER NOT NULL,
        review_text TEXT NOT NULL,
        source_name TEXT NOT NULL,
        source_url TEXT NOT NULL DEFAULT '',
        review_date TEXT NOT NULL DEFAULT '',
        is_verified INTEGER NOT NULL DEFAULT 1,
        is_published INTEGER NOT NULL DEFAULT 1,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS enquiries (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        customer_name TEXT NOT NULL,
        phone TEXT NOT NULL,
        vehicle_model TEXT NOT NULL DEFAULT '',
        service_or_product TEXT NOT NULL DEFAULT '',
        message TEXT NOT NULL DEFAULT '',
        source_page TEXT NOT NULL DEFAULT 'home',
        status TEXT NOT NULL DEFAULT 'new',
        admin_notes TEXT NOT NULL DEFAULT '',
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        updated_at TEXT NOT NULL DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS banners (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        subtitle TEXT NOT NULL DEFAULT '',
        cta_label TEXT NOT NULL DEFAULT '',
        cta_href TEXT NOT NULL DEFAULT '',
        image_url TEXT NOT NULL DEFAULT '',
        placement TEXT NOT NULL DEFAULT 'hero',
        is_active INTEGER NOT NULL DEFAULT 1,
        sort_order INTEGER NOT NULL DEFAULT 0
      );

      CREATE TABLE IF NOT EXISTS seo_metadata (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        route_key TEXT UNIQUE NOT NULL,
        meta_title TEXT NOT NULL,
        meta_description TEXT NOT NULL,
        keywords TEXT NOT NULL DEFAULT '',
        og_title TEXT NOT NULL DEFAULT '',
        og_description TEXT NOT NULL DEFAULT '',
        updated_at TEXT NOT NULL DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS integration_cache (
        cache_key TEXT PRIMARY KEY,
        payload_json TEXT NOT NULL,
        expires_at INTEGER NOT NULL
      );
    `);
  }

  // Safe additive column migrations for existing DB files
  const safeAlters = [
    "ALTER TABLE categories ADD COLUMN image_url TEXT NOT NULL DEFAULT ''",
    "ALTER TABLE products ADD COLUMN images_json TEXT NOT NULL DEFAULT '[]'",
    "ALTER TABLE gallery_items ADD COLUMN caption TEXT NOT NULL DEFAULT ''",
    "ALTER TABLE gallery_items ADD COLUMN is_featured INTEGER NOT NULL DEFAULT 0",
  ];
  for (const stmt of safeAlters) {
    try {
      await rawExec(stmt);
    } catch {
      // Column already exists
    }
  }

  // Seed verified supplied business information (ZERO fake products, ZERO fake reviews, ZERO fake hours)
  const existingSettings = await rawOne<{ id: number }>("SELECT id FROM site_settings WHERE id = 1");
  if (!existingSettings) {
    await rawRun(
      `INSERT INTO site_settings (
        id, business_name, tagline, address, primary_phone, whatsapp_number,
        secondary_phones_json, instagram_handle, instagram_url,
        google_rating_baseline, google_review_count_baseline, google_place_id, google_maps_url,
        opening_hours_json, opening_hours_verified,
        hero_headline, hero_subheadline, hero_description, hero_image_url,
        about_heading, about_description, about_image_url
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        1,
        "4 LINE CAR DECORS",
        "4 LINE CAR DECORS — ELEVATE YOUR DRIVE.",
        "Nehru Stadium Building, Shop No. 5, VOC Park, Coimbatore, Tamil Nadu – 641018",
        "+91 86677 50732",
        "918667750732",
        JSON.stringify(["+91 99765 76716", "+91 72002 34732"]),
        "@fourlinecar_decors",
        "https://www.instagram.com/fourlinecar_decors/",
        4.7,
        18,
        process.env.GOOGLE_PLACE_ID ?? "",
        "https://www.google.com/maps/search/?api=1&query=4+LINE+CAR+DECORS,+Nehru+Stadium+Building,+Shop+No.+5,+VOC+Park,+Coimbatore,+Tamil+Nadu+641018",
        JSON.stringify([]),
        0,
        "TRANSFORM YOUR DRIVE.",
        "Premium Car Accessories. Precision Installation. Exceptional Style.",
        "Discover premium automotive accessories and customisation solutions designed to elevate your driving experience.",
        "/images/hero-porsche-911.jpg",
        "MORE THAN ACCESSORIES. IT'S AN EXPERIENCE.",
        "Located at Nehru Stadium Building in VOC Park, Coimbatore, 4 LINE CAR DECORS is a dedicated automotive accessories and customization showroom built around quality products, tailored cabin & exterior solutions, and clean professional installation. Every upgrade is executed with sharp attention to finishing and lasting customer satisfaction.",
        "/images/about-showroom.jpg",
      ]
    );
  }

  // Seed 10 confirmed services
  const serviceCount = await rawOne<{ cnt: number }>("SELECT COUNT(*) AS cnt FROM services");
  if (!serviceCount || Number(serviceCount.cnt) === 0) {
    const confirmedServices = [
      {
        slug: "premium-car-seat-covers",
        name: "Premium Car Seat Covers",
        short_description:
          "Precision-tailored automotive upholstery crafted for contour fitment, breathability, and refined cabin presence.",
        full_description:
          "Upgrade your vehicle interior with custom-fitted seat covers engineered for clean bolster wrapping, neat seam alignment, and durable everyday comfort. Installed by experienced technicians at our VOC Park, Coimbatore showroom with attention to headrest, armrest, and OEM contour finishing.",
        image_url: "/images/services/seat-covers.jpg",
        highlights: [
          "Vehicle-specific contour pattern fitment",
          "Precision stitch alignment and clean edge tucking",
          "Comfort-oriented cushioning and breathable finishes",
          "Tailored colour and texture consultation in showroom",
        ],
      },
      {
        slug: "car-audio-systems",
        name: "Car Audio Systems",
        short_description:
          "Balanced acoustic staging, component speakers, amplification, and clean concealed wiring for crisp cabin clarity.",
        full_description:
          "Transform cabin acoustics with tailored speaker, subwoofer, and amplifier installations. We focus on distortion-free tuning, rattle-controlled door preparation, and neat concealed harness routing that preserves factory interior aesthetics.",
        image_url: "/images/services/car-audio.jpg",
        highlights: [
          "Component & coaxial speaker upgrades",
          "Amplifier and subwoofer integration",
          "Clean concealed power and signal routing",
          "Acoustic clarity matched to your vehicle cabin",
        ],
      },
      {
        slug: "android-infotainment-systems",
        name: "Android Infotainment Systems",
        short_description:
          "Seamless large-format touchscreen head units integrated cleanly with factory dashboard geometry and steering controls.",
        full_description:
          "Modernize your cockpit with responsive Android infotainment displays paired with flush OEM-style frames, coupler-to-coupler harness integration, reverse camera synchronization, and steering-wheel control retention.",
        image_url: "/images/services/android-infotainment.jpg",
        highlights: [
          "Flush OEM-grade fascia fitment",
          "Plug-and-play coupler wiring integration",
          "Smartphone connectivity & navigation ready",
          "Reverse & parking camera display integration",
        ],
      },
      {
        slug: "premium-lighting-fog-lamps",
        name: "Premium Lighting & Fog Lamps",
        short_description:
          "High-definition LED headlamps, projector fog upgrades, and clean beam alignment for confident night visibility.",
        full_description:
          "Enhance road illumination and nocturnal presence with precision-mounted LED headlamps and fog lamp upgrades. Every lighting installation is carefully aimed to maximize beam clarity while keeping factory wiring protected.",
        image_url: "/images/services/lighting-fog-lamps.jpg",
        highlights: [
          "Bi-LED projector & fog lamp installations",
          "Crisp white cut-off beam calibration",
          "Weather-sealed relay & harness protection",
          "Clean OEM-aligned bumper housing fitment",
        ],
      },
      {
        slug: "sun-control-films",
        name: "Sun Control Films",
        short_description:
          "Heat-rejecting automotive window films applied in a clean dust-controlled bay for thermal comfort and UV protection.",
        full_description:
          "Shield your cabin from Coimbatore heat and glare with precision-trimmed sun control window films. Smooth bubble-free edge finishing reduces interior heat soak, protects upholstery from UV fade, and improves daytime driving comfort.",
        image_url: "/images/services/sun-control-films.jpg",
        highlights: [
          "Solar heat & UV glare reduction",
          "Edge-to-edge precision glass trimming",
          "Bubble-free optical clarity",
          "Consultative shade options compliant with regulations",
        ],
      },
      {
        slug: "interior-customization",
        name: "Interior Customization",
        short_description:
          "Cohesive cockpit styling featuring ambient lighting accents, trim detailing, and bespoke cabin refinement.",
        full_description:
          "Elevate your cabin atmosphere with subtle architectural ambient lighting, steering & console trim upgrades, and tailored interior styling elements designed to feel factory-integrated rather than aftermarket.",
        image_url: "/images/services/interior-customization.jpg",
        highlights: [
          "Recessed cabin ambient light integration",
          "Steering and center console detailing",
          "Clean wire-free visual presentation",
          "Custom trim coordination matched to upholstery",
        ],
      },
      {
        slug: "exterior-accessories",
        name: "Exterior Accessories",
        short_description:
          "Architectural exterior accents, protective body cladding, visors, and finishing touches installed with exact alignment.",
        full_description:
          "Refine and protect your car's exterior silhouette with precision-fitted guards, trim garnishes, rain visors, and protective exterior accessories mounted with clean alignment and durable adhesion.",
        image_url: "/images/services/exterior-accessories.jpg",
        highlights: [
          "Precision-aligned body trim & protective guards",
          "Weather-resistant surface preparation",
          "Clean visual integration with factory lines",
          "Hatchback, sedan, and SUV fitment coverage",
        ],
      },
      {
        slug: "car-modification",
        name: "Car Modification",
        short_description:
          "Comprehensive visual and functional customization packages planned around your vehicle platform and driving style.",
        full_description:
          "From subtle darkened stealth styling to full multi-system cabin, lighting, and exterior enhancements, our team works closely with enthusiasts in Coimbatore to deliver cohesive, clean car modification projects.",
        image_url: "/images/services/car-modification.jpg",
        highlights: [
          "End-to-end styling & functional upgrade planning",
          "Coordinated interior, lighting & exterior finish",
          "Clean reversible OEM-friendly mounting practices",
          "Dedicated walkthrough & post-install check",
        ],
      },
      {
        slug: "dashcam-installation",
        name: "Dashcam Installation",
        short_description:
          "Discreet single and dual-channel dashcam mounting with neatly hidden pillar routing and clean power management.",
        full_description:
          "Capture clear road evidence day and night without dangling cords. We mount front and rear dashcams discreetly behind the rearview mirror with concealed A-pillar and headliner routing.",
        image_url: "/images/services/dashcam-installation.jpg",
        highlights: [
          "Discreet OEM-hidden cable routing",
          "Front & dual-channel rear camera placement",
          "Clean fuse-tap / hardwire installation options",
          "App pairing & angle calibration before handover",
        ],
      },
      {
        slug: "car-mats-accessories",
        name: "Car Mats & Accessories",
        short_description:
          "Tailored floor protection mats and essential daily cabin accessories cut cleanly for edge-to-edge footwell coverage.",
        full_description:
          "Keep your cabin floor protected against dust, moisture, and wear with tailored floor mats engineered to clear pedals safely and lock cleanly into factory contours alongside practical interior utility accessories.",
        image_url: "/images/services/car-mats.jpg",
        highlights: [
          "Edge-to-edge custom vehicle footwell molding",
          "Safe non-slip pedal clearance fitting",
          "Easy-to-clean waterproof & dust-trap layers",
          "Matching trunk & daily cabin essentials",
        ],
      },
    ];

    for (let i = 0; i < confirmedServices.length; i++) {
      const s = confirmedServices[i];
      await rawRun(
        `INSERT INTO services (slug, name, short_description, full_description, image_url, highlights_json, sort_order, is_published)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          s.slug,
          s.name,
          s.short_description,
          s.full_description,
          s.image_url,
          JSON.stringify(s.highlights),
          i + 1,
          1,
        ]
      );
    }
  }

  // Seed 9 confirmed product categories with dedicated 4:5 studio WebP visuals
  const defaultCategoryData = [
    { slug: "seat-covers", name: "Seat Covers", image_url: "/images/products/seat-covers.webp", description: "Tailored interior seat upholstery, diamond-stitched leatherette, and comfort upgrades." },
    { slug: "audio-systems", name: "Audio Systems", image_url: "/images/products/audio-systems.webp", description: "Speakers, amplifiers, subwoofers, and acoustic accessories." },
    { slug: "android-systems", name: "Android Systems", image_url: "/images/products/android-systems.webp", description: "Smart touchscreen infotainment units and vehicle-specific fascia kits." },
    { slug: "fog-lamps", name: "Fog Lamps", image_url: "/images/products/fog-lamps.webp", description: "LED fog lamp projectors, headlamps, and automotive lighting upgrades." },
    { slug: "interior-accessories", name: "Interior Accessories", image_url: "/images/products/interior-accessories.webp", description: "Ambient lighting, cabin organizers, steering trims, and cockpit upgrades." },
    { slug: "exterior-accessories", name: "Exterior Accessories", image_url: "/images/products/exterior-accessories.webp", description: "Exterior styling trims, guards, visors, and protective body accessories." },
    { slug: "car-mats", name: "Car Mats", image_url: "/images/products/car-mats.webp", description: "Custom-fitted vehicle floor mats, 7D mats, boot mats, and footwell protection." },
    { slug: "sun-films", name: "Sun Films", image_url: "/images/products/sun-films.webp", description: "Heat-rejection and UV-protection automotive window sun control films." },
    { slug: "jbl-products", name: "JBL Products", image_url: "/images/products/jbl-products.webp", description: "Automotive audio systems and speakers — enquire for confirmed stock and models." },
  ];
  const catCount = await rawOne<{ cnt: number }>("SELECT COUNT(*) AS cnt FROM categories");
  if (!catCount || Number(catCount.cnt) === 0) {
    for (let i = 0; i < defaultCategoryData.length; i++) {
      const c = defaultCategoryData[i];
      await rawRun(
        `INSERT INTO categories (slug, name, description, image_url, sort_order, is_active) VALUES (?, ?, ?, ?, ?, ?)`,
        [c.slug, c.name, c.description, c.image_url, i + 1, 1]
      );
    }
  } else {
    // Ensure existing categories receive their dedicated 4:5 studio image if empty
    for (const c of defaultCategoryData) {
      await rawRun(
        `UPDATE categories SET image_url = ? WHERE slug = ? AND (image_url IS NULL OR image_url = '')`,
        [c.image_url, c.slug]
      );
    }
  }

  // Seed 7 gallery categories
  const galleryCatCount = await rawOne<{ cnt: number }>("SELECT COUNT(*) AS cnt FROM gallery_categories");
  if (!galleryCatCount || Number(galleryCatCount.cnt) === 0) {
    const gCats = [
      { slug: "interior-customization", name: "Interior Customization" },
      { slug: "seat-cover-installation", name: "Seat Cover Installation" },
      { slug: "audio-system-installation", name: "Audio System Installation" },
      { slug: "lighting-upgrades", name: "Lighting Upgrades" },
      { slug: "exterior-modifications", name: "Exterior Modifications" },
      { slug: "premium-accessories", name: "Premium Accessories" },
      { slug: "complete-car-transformation", name: "Complete Car Transformation" },
    ];
    for (let i = 0; i < gCats.length; i++) {
      await rawRun(
        `INSERT INTO gallery_categories (slug, name, sort_order, is_active) VALUES (?, ?, ?, 1)`,
        [gCats[i].slug, gCats[i].name, i + 1]
      );
    }
  }

  // Seed initial 2 brand entries marked pending shop verification (NO fake dealership claims)
  const brandCount = await rawOne<{ cnt: number }>("SELECT COUNT(*) AS cnt FROM brands");
  if (!brandCount || Number(brandCount.cnt) === 0) {
    await rawRun(
      `INSERT INTO brands (name, category_note, verification_status, show_disclaimer, sort_order, is_active)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        "JBL",
        "Car Audio & Acoustic Systems — Confirm current model availability with our showroom",
        "pending_shop_verification",
        1,
        1,
        1,
      ]
    );
    await rawRun(
      `INSERT INTO brands (name, category_note, verification_status, show_disclaimer, sort_order, is_active)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        "Aozoom",
        "Automotive Projector Lighting & Fog Lamps — Confirm current model availability with our showroom",
        "pending_shop_verification",
        1,
        2,
        1,
      ]
    );
  }

  // Seed main banner
  const bannerCount = await rawOne<{ cnt: number }>("SELECT COUNT(*) AS cnt FROM banners");
  if (!bannerCount || Number(bannerCount.cnt) === 0) {
    await rawRun(
      `INSERT INTO banners (title, subtitle, cta_label, cta_href, image_url, placement, is_active, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        "TRANSFORM YOUR DRIVE.",
        "Premium Car Accessories. Precision Installation. Exceptional Style.",
        "EXPLORE OUR SERVICES",
        "#services",
        "/images/hero-porsche-911.jpg",
        "hero",
        1,
        1,
      ]
    );
  }

  // Seed SEO metadata for routes targeting Coimbatore keywords cleanly
  const seoCount = await rawOne<{ cnt: number }>("SELECT COUNT(*) AS cnt FROM seo_metadata");
  if (!seoCount || Number(seoCount.cnt) === 0) {
    const seoRows = [
      {
        route_key: "home",
        meta_title: "4 LINE CAR DECORS | Premium Car Accessories & Customization in Coimbatore",
        meta_description:
          "Visit 4 LINE CAR DECORS at Nehru Stadium Building, VOC Park, Coimbatore for premium car accessories, seat covers, car audio systems, Android infotainment, LED fog lamps, sun films, and precision installation.",
        keywords:
          "Car accessories in Coimbatore, Car decor shop in Coimbatore, Car seat covers in Coimbatore, Car audio systems in Coimbatore, Car modification in Coimbatore, Premium car accessories in Coimbatore",
      },
      {
        route_key: "services",
        meta_title: "Services | 4 LINE CAR DECORS — Car Modification & Accessories in Coimbatore",
        meta_description:
          "Explore bespoke automotive services at 4 LINE CAR DECORS Coimbatore: seat covers, car audio, Android infotainment, lighting & fog lamps, sun control films, dashcams, and car modification.",
        keywords:
          "Car modification in Coimbatore, Car seat covers in Coimbatore, Car audio systems in Coimbatore, Sun control film Coimbatore",
      },
      {
        route_key: "products",
        meta_title: "Product Catalogue | 4 LINE CAR DECORS — Premium Car Accessories Coimbatore",
        meta_description:
          "Browse audio systems, Android units, seat covers, fog lamps, car mats, and interior/exterior accessories at 4 LINE CAR DECORS, VOC Park, Coimbatore.",
        keywords:
          "Premium car accessories in Coimbatore, Car accessories in Coimbatore, JBL car audio Coimbatore, Car mats Coimbatore",
      },
      {
        route_key: "gallery",
        meta_title: "Our Work & Gallery | 4 LINE CAR DECORS Coimbatore",
        meta_description:
          "View authentic vehicle interior upgrades, audio setups, lighting installations, and custom projects curated by 4 LINE CAR DECORS in Coimbatore.",
        keywords:
          "Car decor shop in Coimbatore, Car modification in Coimbatore, 4 LINE CAR DECORS gallery",
      },
      {
        route_key: "contact",
        meta_title: "Contact & Location | 4 LINE CAR DECORS — VOC Park, Coimbatore",
        meta_description:
          "Visit 4 LINE CAR DECORS at Nehru Stadium Building, Shop No. 5, VOC Park, Coimbatore – 641018 or call +91 86677 50732 for quotes and installation slots.",
        keywords:
          "4 LINE CAR DECORS Coimbatore, Car accessories Nehru Stadium Coimbatore, Car decor VOC Park Coimbatore",
      },
    ];
    for (const row of seoRows) {
      await rawRun(
        `INSERT INTO seo_metadata (route_key, meta_title, meta_description, keywords, og_title, og_description)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [
          row.route_key,
          row.meta_title,
          row.meta_description,
          row.keywords,
          row.meta_title,
          row.meta_description,
        ]
      );
    }
  }
}
