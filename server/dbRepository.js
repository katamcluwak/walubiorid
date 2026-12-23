import pool from './db.js';
import { readCollection, writeCollection, registerWriteHook } from './fileDb.js';

const MAX_MYSQL_INT32 = 0x7fffffff;

export const SYNCED_COLLECTIONS = [
  'turnstile_config',
  'warta_dunia_settings',
  'frontpage_settings',
  'dpd_accounts',
  'majelis_accounts',
  'admin_credentials',
  'staff_accounts',
  'role_permissions',
  'dpd',
  'majelis',
  'dpc',
  'agendas',
  'magazines',
  'waisak_books',
  'videos',
  'aspirations',
  'buddhist_liturgy',
  'vihara_directory',
  'site_modules',
  'menu_titles',
  'site_maintenance',
  'secure_config',
  'email_config'
];
const SYNCED_COLLECTION_SET = new Set(SYNCED_COLLECTIONS);

let isMysqlConnected = false;
let isHookRegistered = false;

/**
 * Normalisasi ID artikel agar aman untuk kolom INT (signed 32-bit) di MySQL.
 * Mengembalikan angka positif jika sudah valid INT32, atau hash deterministik 31-bit positif untuk string seperti wbn-*.
 */
export function normalizeArticleIdForMysql(rawId) {
  if (typeof rawId === 'number' && Number.isSafeInteger(rawId) && rawId > 0 && rawId <= MAX_MYSQL_INT32) {
    return rawId;
  }
  if (typeof rawId === 'string') {
    const trimmed = rawId.trim();
    if (/^\d+$/.test(trimmed)) {
      const parsed = Number(trimmed);
      if (Number.isSafeInteger(parsed) && parsed > 0 && parsed <= MAX_MYSQL_INT32) {
        return parsed;
      }
    }
  }
  const input = rawId === undefined || rawId === null ? '' : String(rawId);
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  const positive31 = (hash >>> 0) & MAX_MYSQL_INT32;
  return positive31 === 0 ? 1 : positive31;
}

/**
 * Uji koneksi MySQL dan perbarui status
 */
export async function verifyDatabaseConnection() {
  try {
    const conn = await pool.getConnection();
    conn.release();
    isMysqlConnected = true;
    if (!isHookRegistered) {
      registerWriteHook(syncCollectionToMysql);
      isHookRegistered = true;
    }
    console.log('[DB] ✅ Database Relasional MySQL terhubung dan aktif sebagai Primary Data Store.');
    return true;
  } catch (err) {
    isMysqlConnected = false;
    console.warn('[DB] ⚠️ MySQL tidak aktif. Sistem beralih ke Embedded FileDB (JSON) sebagai Fallback & Seed Data.');
    return false;
  }
}

/**
 * Inisialisasi skema tabel MySQL secara otomatis (Auto-Migration)
 */
export async function initMysqlSchema() {
  if (!isMysqlConnected) return false;
  try {
    const conn = await pool.getConnection();
    await conn.query(`
      CREATE TABLE IF NOT EXISTS \`site_settings\` (
        \`key_name\` VARCHAR(100) PRIMARY KEY,
        \`value_json\` LONGTEXT NOT NULL,
        \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    await conn.query(`
      CREATE TABLE IF NOT EXISTS \`articles\` (
        \`id\` INT PRIMARY KEY,
        \`title\` VARCHAR(255) NOT NULL,
        \`category\` VARCHAR(100) DEFAULT 'Warta Walubi',
        \`date\` VARCHAR(50),
        \`author\` VARCHAR(100) DEFAULT 'DPP WALUBI',
        \`read_time\` VARCHAR(30) DEFAULT '3 min read',
        \`image\` TEXT,
        \`excerpt\` TEXT,
        \`content\` LONGTEXT,
        \`status\` VARCHAR(30) DEFAULT 'published',
        \`is_breaking\` TINYINT(1) DEFAULT 0,
        \`is_trending\` TINYINT(1) DEFAULT 0,
        \`dpd_province\` VARCHAR(100) NULL,
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    await conn.query(`
      CREATE TABLE IF NOT EXISTS \`activity_logs\` (
        \`id\` INT AUTO_INCREMENT PRIMARY KEY,
        \`user_id\` INT NULL,
        \`username\` VARCHAR(50) NOT NULL,
        \`action\` VARCHAR(50) NOT NULL,
        \`target_type\` VARCHAR(50) NOT NULL,
        \`target_id\` VARCHAR(50) NULL,
        \`details\` TEXT NULL,
        \`ip_address\` VARCHAR(50) NULL,
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    conn.release();
    console.log('[DB] ✅ Skema tabel relasional MySQL telah diverifikasi / dibuat.');
    return true;
  } catch (err) {
    console.error('[DB] Gagal membuat skema MySQL:', err.message);
    return false;
  }
}

/**
 * Migrasikan seluruh data dari JSON FileDB ke MySQL (1-Click Migration)
 */
export async function migrateJsonToMysql() {
  if (!isMysqlConnected) {
    throw new Error('Koneksi MySQL belum aktif. Pastikan server MySQL berjalan dan kredensial di file .env sudah sesuai.');
  }

  const conn = await pool.getConnection();
  const summary = { articles: 0, settings: 0 };

  try {
    await conn.beginTransaction();

    // 1. Migrasi Artikel
    const articles = readCollection('articles', []);
    for (const art of articles) {
      const artId = normalizeArticleIdForMysql(art.id);
      await conn.query(`
        INSERT INTO \`articles\` (\`id\`, \`title\`, \`category\`, \`date\`, \`author\`, \`read_time\`, \`image\`, \`excerpt\`, \`content\`, \`status\`, \`is_breaking\`, \`is_trending\`, \`dpd_province\`)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE
          \`title\` = VALUES(\`title\`),
          \`category\` = VALUES(\`category\`),
          \`date\` = VALUES(\`date\`),
          \`author\` = VALUES(\`author\`),
          \`image\` = VALUES(\`image\`),
          \`excerpt\` = VALUES(\`excerpt\`),
          \`content\` = VALUES(\`content\`),
          \`status\` = VALUES(\`status\`);
      `, [
        artId,
        art.title || 'Tanpa Judul',
        art.category || 'Warta Walubi',
        art.date || new Date().toISOString().split('T')[0],
        art.author || 'DPP WALUBI',
        art.readTime || '3 min read',
        art.image || '',
        art.excerpt || '',
        art.content || '',
        art.status || 'published',
        art.isBreaking ? 1 : 0,
        art.isTrending ? 1 : 0,
        art.dpdProvince || null
      ]);
      summary.articles++;
    }

    // 2. Migrasi seluruh koleksi tersinkronisasi ke tabel site_settings
    for (const coll of SYNCED_COLLECTIONS) {
      const data = readCollection(coll, null);
      if (data !== null && data !== undefined) {
        await conn.query(`
          INSERT INTO \`site_settings\` (\`key_name\`, \`value_json\`)
          VALUES (?, ?)
          ON DUPLICATE KEY UPDATE \`value_json\` = VALUES(\`value_json\`);
        `, [coll, JSON.stringify(data)]);
        summary.settings++;
      }
    }

    await conn.commit();
    conn.release();
    console.log(`[DB Migration] ✅ Berhasil migrasi ${summary.articles} artikel & ${summary.settings} pengaturan ke MySQL!`);
    return summary;
  } catch (err) {
    await conn.rollback();
    conn.release();
    throw err;
  }
}

/**
 * Sinkronkan satu koleksi FileDB ke tabel site_settings MySQL secara langsung
 */
export async function syncCollectionToMysql(collection, data) {
  if (!isMysqlConnected || !SYNCED_COLLECTION_SET.has(collection) || data === undefined) {
    return false;
  }
  try {
    await pool.query(
      `INSERT INTO \`site_settings\` (\`key_name\`, \`value_json\`)
       VALUES (?, ?)
       ON DUPLICATE KEY UPDATE \`value_json\` = VALUES(\`value_json\`);`,
      [collection, JSON.stringify(data)]
    );
    return true;
  } catch (err) {
    console.warn(`[DB Sync] Gagal sinkronisasi "${collection}" ke MySQL:`, err.message);
    return false;
  }
}

/**
 * Hidrasi koleksi FileDB lokal dari tabel site_settings MySQL bila tersedia
 */
export async function hydrateCollectionsFromMysql() {
  if (!isMysqlConnected || SYNCED_COLLECTIONS.length === 0) {
    return { hydrated: 0, collections: [] };
  }
  try {
    const [rows] = await pool.query(
      'SELECT `key_name`, `value_json` FROM `site_settings` WHERE `key_name` IN (?)',
      [SYNCED_COLLECTIONS]
    );
    if (!Array.isArray(rows) || rows.length === 0) {
      return { hydrated: 0, collections: [] };
    }
    const hydratedCollections = [];
    for (const row of rows) {
      if (!SYNCED_COLLECTION_SET.has(row.key_name) || row.value_json == null) continue;
      try {
        const parsed = typeof row.value_json === 'string' ? JSON.parse(row.value_json) : row.value_json;
        writeCollection(row.key_name, parsed, { skipHooks: true });
        hydratedCollections.push(row.key_name);
      } catch (parseErr) {
        console.warn(`[DB Hydrate] JSON tidak valid untuk "${row.key_name}":`, parseErr.message);
      }
    }
    return { hydrated: hydratedCollections.length, collections: hydratedCollections };
  } catch (err) {
    console.warn('[DB Hydrate] Gagal hidrasi koleksi dari MySQL:', err.message);
    return { hydrated: 0, collections: [] };
  }
}

/**
 * Operasi Data Artikel (Otomatis MySQL dengan JSON Fallback)
 */
export async function getArticles() {
  if (isMysqlConnected) {
    try {
      const [rows] = await pool.query('SELECT * FROM `articles` ORDER BY `id` DESC');
      if (rows && rows.length > 0) {
        return rows.map(r => ({
          ...r,
          isBreaking: Boolean(r.is_breaking),
          isTrending: Boolean(r.is_trending),
          readTime: r.read_time,
          dpdProvince: r.dpd_province
        }));
      }
    } catch (err) {
      console.warn('[DB] Gagal membaca dari MySQL, membaca dari FileDB:', err.message);
    }
  }
  return readCollection('articles', []);
}

export async function saveArticles(articles) {
  // Selalu perbarui FileDB sebagai cache & seed fallback
  writeCollection('articles', articles);

  if (isMysqlConnected) {
    try {
      // Async background sync ke MySQL
      migrateJsonToMysql().catch(err => console.warn('[DB Sync] MySQL sync error:', err.message));
    } catch (e) {
      console.warn('[DB Sync]', e.message);
    }
  }
  return true;
}

export function getDatabaseStatus() {
  return {
    isMysqlConnected,
    primaryDriver: isMysqlConnected ? 'MySQL Relational DBMS' : 'Embedded JSON FileDB (Fallback Mode)',
    fallbackActive: !isMysqlConnected,
    syncedCollectionsCount: SYNCED_COLLECTIONS.length,
    timestamp: new Date().toISOString()
  };
}
