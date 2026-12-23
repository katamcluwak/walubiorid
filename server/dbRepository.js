import pool from './db.js';
import { readCollection, writeCollection } from './fileDb.js';

let isMysqlConnected = false;

/**
 * Uji koneksi MySQL dan perbarui status
 */
export async function verifyDatabaseConnection() {
  try {
    const conn = await pool.getConnection();
    conn.release();
    isMysqlConnected = true;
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
      const artId = Number(art.id) || Date.now();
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

    // 2. Migrasi Pengaturan Modul & Menu
    const collectionsToSettings = [
      'site_modules',
      'menu_titles',
      'site_maintenance',
      'secure_config'
    ];

    for (const coll of collectionsToSettings) {
      const data = readCollection(coll, null);
      if (data) {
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
    timestamp: new Date().toISOString()
  };
}
