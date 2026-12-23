import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  WALUBI_INFO,
  STATS_DATA,
  AGENDAS_DATA,
  MAGAZINES_DATA,
  MAJELIS_DATA,
  DPD_DATA,
  FEATURED_VIDEO,
  ARTICLES_DATA
} from '../src/data/walubiData.js';

function escapeSql(val) {
  if (val === null || val === undefined) return 'NULL';
  if (typeof val === 'number') return val;
  if (typeof val === 'boolean') return val ? 1 : 0;
  if (typeof val === 'object') {
    val = JSON.stringify(val);
  }
  const str = String(val)
    .replace(/\\/g, '\\\\')
    .replace(/'/g, "\\'")
    .replace(/\0/g, '\\0')
    .replace(/\n/g, '\\n')
    .replace(/\r/g, '\\r')
    .replace(/\x1a/g, '\\Z');
  return `'${str}'`;
}

let sql = `-- =====================================================================
-- DATABASE SCHEMA & FULL DATA DUMP UNTUK PORTAL DPP WALUBI
-- Perwakilan Umat Buddha Indonesia (https://walubi.or.id)
-- Dihasilkan Otomatis dengan 140 Artikel Berita, 34 DPD, 14 Majelis, Agenda & Pengaturan
-- Engine: MySQL 5.7+ / MySQL 8.0+ / MariaDB 10.3+
-- Charset: utf8mb4 / Collation: utf8mb4_unicode_ci
-- =====================================================================

SET FOREIGN_KEY_CHECKS = 0;
SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
SET AUTOCOMMIT = 0;
START TRANSACTION;
SET time_zone = "+07:00";

-- ---------------------------------------------------------------------
-- 1. PEMBUATAN DATABASE
-- ---------------------------------------------------------------------
CREATE DATABASE IF NOT EXISTS \`walubi_db\` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE \`walubi_db\`;

-- ---------------------------------------------------------------------
-- 2. TABEL: users (Pengguna Admin & Kontributor)
-- ---------------------------------------------------------------------
DROP TABLE IF EXISTS \`users\`;
CREATE TABLE \`users\` (
  \`id\` INT AUTO_INCREMENT PRIMARY KEY,
  \`username\` VARCHAR(50) NOT NULL UNIQUE,
  \`password_hash\` VARCHAR(255) NOT NULL,
  \`full_name\` VARCHAR(100) NOT NULL,
  \`email\` VARCHAR(100) NOT NULL UNIQUE,
  \`role\` ENUM('Super Administrator', 'Kontributor Berita') NOT NULL DEFAULT 'Kontributor Berita',
  \`avatar\` VARCHAR(255) DEFAULT '/logos/walubi-icon.png',
  \`can_publish_directly\` TINYINT(1) DEFAULT 1,
  \`can_export_reports\` TINYINT(1) DEFAULT 0,
  \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO \`users\` (\`id\`, \`username\`, \`password_hash\`, \`full_name\`, \`email\`, \`role\`, \`avatar\`, \`can_publish_directly\`, \`can_export_reports\`) VALUES
(1, 'admin', '$2b$10$e7QJ6X3eFfQzRzY7eT5yxeHj1H7G0C4F6xI2kL4nM6oP8qR0sT2uW', 'Administrator DPP WALUBI', 'dppwalubi@gmail.com', 'Super Administrator', '/logos/walubi-icon.png', 1, 1),
(2, 'kontributor', '$2b$10$e7QJ6X3eFfQzRzY7eT5yxeHj1H7G0C4F6xI2kL4nM6oP8qR0sT2uW', 'Kontributor Berita WALUBI', 'kontributor@walubi.or.id', 'Kontributor Berita', '/logos/walubi-icon.png', 1, 0);

-- ---------------------------------------------------------------------
-- 3. TABEL: categories (Kategori Berita)
-- ---------------------------------------------------------------------
DROP TABLE IF EXISTS \`categories\`;
CREATE TABLE \`categories\` (
  \`id\` INT AUTO_INCREMENT PRIMARY KEY,
  \`name\` VARCHAR(100) NOT NULL UNIQUE,
  \`slug\` VARCHAR(100) NOT NULL UNIQUE,
  \`description\` TEXT,
  \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO \`categories\` (\`id\`, \`name\`, \`slug\`, \`description\`) VALUES
(1, 'Warta Walubi', 'warta-walubi', 'Berita utama kegiatan dan kebijakan DPP WALUBI'),
(2, 'Warta DPD Walubi', 'warta-dpd-walubi', 'Kegiatan Dewan Pengurus Daerah WALUBI se-Indonesia'),
(3, 'Warta Majelis', 'warta-majelis', 'Warta dari 14 Majelis Agama Buddha anggota WALUBI'),
(4, 'Bakti Sosial', 'bakti-sosial', 'Kegiatan kemanusiaan, bakti kesehatan, dan pengobatan gratis'),
(5, 'Artikel Dharma', 'artikel-dharma', 'Ulasan ajaran Buddha, renungan kehidupan, dan wawasan Dharma'),
(6, 'Waisak', 'waisak', 'Informasi dan dokumentasi perayaan Tri Suci Waisak'),
(7, 'KCBI', 'kcbi', 'Keluarga Cendekiawan Buddhis Indonesia'),
(8, 'Wacana', 'wacana', 'Opini, artikel refleksi, dan pandangan tokoh');

-- ---------------------------------------------------------------------
-- 4. TABEL: articles (140 Berita Lengkap)
-- ---------------------------------------------------------------------
DROP TABLE IF EXISTS \`articles\`;
CREATE TABLE \`articles\` (
  \`id\` BIGINT PRIMARY KEY,
  \`slug\` VARCHAR(255) NOT NULL,
  \`title\` VARCHAR(350) NOT NULL,
  \`category_id\` INT NULL,
  \`category_name\` VARCHAR(100) NOT NULL,
  \`dpd\` VARCHAR(100) NULL,
  \`majelis\` VARCHAR(100) NULL,
  \`author_id\` INT DEFAULT 1,
  \`author_name\` VARCHAR(100) NOT NULL,
  \`excerpt\` TEXT,
  \`content\` LONGTEXT,
  \`image\` VARCHAR(500),
  \`images\` JSON,
  \`hashtags\` JSON,
  \`quote\` TEXT,
  \`views\` INT DEFAULT 100,
  \`comments_count\` INT DEFAULT 0,
  \`likes\` INT DEFAULT 10,
  \`read_time\` VARCHAR(50) DEFAULT '3 min read',
  \`status\` ENUM('draft', 'published', 'archived') DEFAULT 'published',
  \`published_date\` VARCHAR(50),
  \`iso_date\` DATETIME,
  \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX \`idx_slug\` (\`slug\`),
  INDEX \`idx_category\` (\`category_name\`),
  INDEX \`idx_dpd\` (\`dpd\`),
  INDEX \`idx_majelis\` (\`majelis\`),
  INDEX \`idx_iso_date\` (\`iso_date\`),
  FULLTEXT INDEX \`idx_search\` (\`title\`, \`excerpt\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

`;

// Insert all 140 articles
sql += `-- Memasukkan 140 data artikel berita kloningan WALUBI\n`;
sql += `INSERT INTO \`articles\` (\`id\`, \`slug\`, \`title\`, \`category_id\`, \`category_name\`, \`dpd\`, \`majelis\`, \`author_name\`, \`excerpt\`, \`content\`, \`image\`, \`images\`, \`hashtags\`, \`quote\`, \`views\`, \`comments_count\`, \`likes\`, \`read_time\`, \`published_date\`, \`iso_date\`) VALUES\n`;

const articleValues = ARTICLES_DATA.map((art, idx) => {
  const images = Array.isArray(art.images) && art.images.length > 0 ? art.images : [art.image];
  const tags = Array.isArray(art.hashtags) ? art.hashtags : ['#Walubi', '#Buddhisme'];
  let isoDate = art.isoDate;
  if (!isoDate || isNaN(new Date(isoDate).getTime())) {
    isoDate = new Date().toISOString();
  }
  const isoFormatted = new Date(isoDate).toISOString().slice(0, 19).replace('T', ' ');

  return `(${art.id}, ${escapeSql(art.slug)}, ${escapeSql(art.title)}, 1, ${escapeSql(art.category || 'Warta Walubi')}, ${escapeSql(art.dpd || null)}, ${escapeSql(art.majelis || null)}, ${escapeSql(art.author || 'walubi_4dm1n')}, ${escapeSql(art.excerpt)}, ${escapeSql(art.content)}, ${escapeSql(art.image)}, ${escapeSql(images)}, ${escapeSql(tags)}, ${escapeSql(art.quote || null)}, ${art.views || 100}, ${art.comments || 0}, ${art.likes || 15}, ${escapeSql(art.readTime || '4 min read')}, ${escapeSql(art.date)}, '${isoFormatted}')`;
});

sql += articleValues.join(',\n') + ';\n\n';

// ---------------------------------------------------------------------
// 5. TABEL: dpd (34 DPD WALUBI se-Indonesia)
// ---------------------------------------------------------------------
sql += `-- ---------------------------------------------------------------------
-- 5. TABEL: dpd (Direktori 34 DPD WALUBI se-Indonesia)
-- ---------------------------------------------------------------------
DROP TABLE IF EXISTS \`dpd\`;
CREATE TABLE \`dpd\` (
  \`id\` INT AUTO_INCREMENT PRIMARY KEY,
  \`province\` VARCHAR(100) NOT NULL,
  \`code\` VARCHAR(20),
  \`location\` VARCHAR(100),
  \`leader\` VARCHAR(150),
  \`secretary\` VARCHAR(150),
  \`office_address\` TEXT,
  \`instagram\` VARCHAR(100),
  \`email\` VARCHAR(100),
  \`google_maps\` VARCHAR(500),
  \`status\` ENUM('active', 'inactive') DEFAULT 'active',
  \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX \`idx_province\` (\`province\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO \`dpd\` (\`province\`, \`code\`, \`location\`, \`leader\`, \`office_address\`, \`instagram\`, \`status\`) VALUES
`;

const dpdValues = DPD_DATA.map((d) => {
  return `(${escapeSql(d.province)}, ${escapeSql(d.code || '')}, ${escapeSql(d.location || '')}, ${escapeSql(d.leader || '')}, ${escapeSql(d.address || '')}, ${escapeSql(d.instagram || '')}, 'active')`;
});

sql += dpdValues.join(',\n') + ';\n\n';

// ---------------------------------------------------------------------
// 6. TABEL: majelis (14 Majelis Agama Buddha Anggota WALUBI)
// ---------------------------------------------------------------------
sql += `-- ---------------------------------------------------------------------
-- 6. TABEL: majelis, majelis_officials, majelis_vihara, majelis_programs
-- ---------------------------------------------------------------------
DROP TABLE IF EXISTS \`majelis_programs\`;
DROP TABLE IF EXISTS \`majelis_vihara\`;
DROP TABLE IF EXISTS \`majelis_officials\`;
DROP TABLE IF EXISTS \`majelis\`;

CREATE TABLE \`majelis\` (
  \`id\` INT AUTO_INCREMENT PRIMARY KEY,
  \`code\` VARCHAR(50) NOT NULL UNIQUE,
  \`name\` VARCHAR(255) NOT NULL,
  \`tradition\` VARCHAR(100) NOT NULL,
  \`leader\` VARCHAR(150) NOT NULL,
  \`secretary\` VARCHAR(150),
  \`office_address\` TEXT,
  \`city\` VARCHAR(100) DEFAULT 'Jakarta',
  \`instagram\` VARCHAR(100),
  \`email\` VARCHAR(100),
  \`website\` VARCHAR(255),
  \`logo\` VARCHAR(255),
  \`scripture\` VARCHAR(255) DEFAULT 'Tripitaka',
  \`description\` LONGTEXT,
  \`founded_year\` INT,
  \`vihara_count\` INT DEFAULT 0,
  \`membership_status\` ENUM('Anggota Penuh', 'Anggota Luar Biasa', 'Dalam Peninjauan') DEFAULT 'Anggota Penuh',
  \`display_order\` INT DEFAULT 1,
  \`status\` ENUM('active', 'inactive') DEFAULT 'active',
  \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX \`idx_tradition\` (\`tradition\`),
  INDEX \`idx_display_order\` (\`display_order\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE \`majelis_officials\` (
  \`id\` INT AUTO_INCREMENT PRIMARY KEY,
  \`majelis_id\` INT NOT NULL,
  \`name\` VARCHAR(150) NOT NULL,
  \`title\` VARCHAR(100),
  \`position\` VARCHAR(100) NOT NULL,
  \`instagram\` VARCHAR(100),
  \`email\` VARCHAR(100),
  \`photo\` VARCHAR(255) DEFAULT '/logos/walubi-icon.png',
  \`period\` VARCHAR(50) DEFAULT '2022 - 2027',
  \`display_order\` INT DEFAULT 1,
  \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (\`majelis_id\`) REFERENCES \`majelis\`(\`id\`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE \`majelis_vihara\` (
  \`id\` INT AUTO_INCREMENT PRIMARY KEY,
  \`majelis_id\` INT NOT NULL,
  \`name\` VARCHAR(200) NOT NULL,
  \`province\` VARCHAR(100) NOT NULL,
  \`city\` VARCHAR(100) NOT NULL,
  \`address\` TEXT,
  \`abbot_leader\` VARCHAR(150),
  \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (\`majelis_id\`) REFERENCES \`majelis\`(\`id\`) ON DELETE CASCADE,
  INDEX \`idx_province\` (\`province\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE \`majelis_programs\` (
  \`id\` INT AUTO_INCREMENT PRIMARY KEY,
  \`majelis_id\` INT NOT NULL,
  \`title\` VARCHAR(255) NOT NULL,
  \`category\` ENUM('Pembinaan Umat', 'Sosial Kemanusiaan', 'Pendidikan & Pelatihan', 'Perayaan Keagamaan', 'Penerbitan Buku Dharma') DEFAULT 'Pembinaan Umat',
  \`schedule_info\` VARCHAR(150),
  \`description\` TEXT,
  \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (\`majelis_id\`) REFERENCES \`majelis\`(\`id\`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO \`majelis\` (
  \`id\`, \`code\`, \`name\`, \`tradition\`, \`leader\`, \`secretary\`, \`office_address\`, \`city\`, \`instagram\`, \`email\`, \`website\`, \`logo\`, \`scripture\`, \`description\`, \`founded_year\`, \`vihara_count\`, \`display_order\`
) VALUES
(1, 'Majubuthi', 'Majelis Umat Buddha Theravada Indonesia', 'Theravada', 'YM. Bhikkhu Dhammasubho Mahathera', 'Pdt. S. Dharmamitta', 'Jl. Griya Agung No. 68, Sunter Agung, Tanjung Priok', 'Jakarta Utara', '@majubuthi.pusat', 'sekretariat@majubuthi.or.id', 'https://majubuthi.or.id', '/logos/01-majubuthi.png', 'Tipitaka Pali (Vinaya, Sutta, Abhidhamma)', 'Wadah pembinaan dan pelayanan umat Buddha Theravada di Indonesia yang berpedoman pada Kitab Suci Tipitaka Pali, menjunjung tinggi nilai-nilai Dhamma dan sila.', 1984, 85, 1),
(2, 'Majubumi', 'Majelis Umat Buddha Mahayana Indonesia', 'Mahayana', 'YM. Bhiksu Dutavira Sthavira (Suhu Benny)', 'Dra. S. Hartati Murdaya', 'Komp. Vihara Avalokitesvara, Jl. Mangga Besar VI No. 8', 'Jakarta Barat', '@majubumi.indonesia', 'dpp@majubumi.org', 'https://majubumi.org', '/logos/02-majubumi.png', 'Tripitaka Mahayana (Taisho Daizokyo)', 'Majelis yang menaungi vihara dan umat tradisi Mahayana di Indonesia dengan semangat Bodhisattva untuk menolong semua makhluk hidup.', 1979, 120, 2),
(3, 'Mahabudhi', 'Majelis Mahayana Buddhis Indonesia', 'Mahayana', 'YM. Bhiksu Samantha Kusala Mahasthavira (Suhu Pushan)', 'Romo Budiman Santoso', 'Vihara AVG Bisma Sunter, Jl. Bisma Raya Blok A No. 12', 'Jakarta Utara', '@mahabudhi.indonesia', 'sekretariat@mahabudhi.or.id', 'https://mahabudhi.or.id', '/logos/03-mahabudhi.png', 'Sutra Teratai & Avatamsaka Sutra', 'Organisasi keagamaan Buddha Mahayana yang aktif dalam pembabaran Dharma, pendidikan buddhis, dan karya sosial kemanusiaan lintas daerah.', 1986, 65, 3),
(4, 'MUNI', 'Majelis Umat Nyingma Indonesia', 'Tantrayana / Vajrayana', 'Lama Karma Rinchen', 'Pdt. Hendra Wijaya', 'Nyingma Palyul Dharma Center, Jl. Pluit Selatan Raya No. 18', 'Jakarta Utara', '@muni.vajrayana', 'info@muni-vajrayana.or.id', 'https://muni-vajrayana.or.id', '/logos/04-muni.png', 'Kangyur & Tengyur, Tantra Dzogchen', 'Majelis silsilah Nyingma tertua dalam tradisi Vajrayana, berfokus pada pelestarian ajaran Dzogchen dan praktik kebajikan mendalam.', 1998, 25, 4),
(5, 'Majabumi TS', 'Majelis Agama Buddha Mahayana Tanah Suci', 'Tanah Suci (Pure Land)', 'Pdt. Sukirno Budiman', 'YM. Bhiksu Prajnavira', 'Pusat Meditasi Sukhavati, Jl. Teluk Gong Raya No. 45', 'Jakarta Utara', '@majabumi.ts', 'kontak@majabumi-ts.or.id', 'https://majabumi-ts.or.id', '/logos/05-majabumi-ts.png', 'Tiga Sutra Sukhavati (Amitabha Sutra)', 'Majelis berlandaskan ajaran Sukhavati (Tanah Suci Amitabha Buddha), mengajarkan praktik pelafalan nama Buddha dengan penuh keyakinan.', 1992, 40, 5),
(6, 'Martrisia', 'Majelis Rohaniawan Tridharma Seluruh Indonesia', 'Tridharma', 'Suhu Wong Sin Kon', 'Romo Teddy Sutedja', 'Vihara Dharma Bakti (Jin De Yuan), Jl. Kemenangan III No. 19, Glodok', 'Jakarta Barat', '@martrisia.indonesia', 'dpp@martrisia.or.id', 'https://martrisia.or.id', '/logos/06-martrisia.png', 'Sutra Intan, Tao Te Ching, Sabda Suci Khonghucu', 'Wadah pembinaan rohaniawan dan umat Tridharma (Buddha, Tao, Khonghucu) yang harmonis mengakar dalam tradisi dan budaya nusantara.', 1978, 140, 6),
(7, 'Mapanbumi', 'Majelis Pandita Buddha Maitreya Indonesia', 'Maitreya', 'Pdt. Citrawira', 'Maha Pandita Anna Monita', 'Pusdiklat Maitreyawira, Jl. Daan Mogot KM. 13', 'Jakarta Barat', '@mapanbumi.official', 'pusat@mapanbumi.or.id', 'https://mapanbumi.or.id', '/logos/07-mapanbumi.png', 'Sutra Maitreya, Sutra Kasih Semesta', 'Majelis pembina umat dan pandita Maitreya yang menyebarkan kasih semesta, vegetarianisme, dan perdamaian bagi seluruh umat manusia.', 1983, 110, 7),
(8, 'PBDNSI', 'Parisadha Buddha Dharma Niciren Syosyu Indonesia', 'Nichiren Shoshu', 'Seno Soenoto', 'Budi Suryana, S.E.', 'Kuil Hosei Ji, Jl. Danau Laut Tawar Blok F3 No. 1, Pejompongan', 'Jakarta Pusat', '@pbdnsi.official', 'sekretariat@pbdnsi.or.id', 'https://pbdnsi.or.id', '/logos/08-pbdnsi.png', 'Gosho Nichiren Daishonin, Sutra Teratai', 'Parisadha pembinaan umat berlandaskan ajaran Nam-Myoho-Renge-Kyo dari Sutra Teratai, menegakkan perdamaian dunia dan kebahagiaan mutlak.', 1979, 35, 8),
(9, 'ZFZ Kasogatan', 'Zhenfo Zong Kasogatan', 'Kasogatan & Tantrayana', 'Romo Sukasno', 'Pandita Dharma Surya', 'Padepokan Kasogatan Nusantara, Candi Mendut / Borobudur', 'Magelang, Jawa Tengah', '@zfz.kasogatan', 'dharma@zfz-kasogatan.or.id', 'https://zfz-kasogatan.or.id', '/logos/09-zfz-kasogatan.png', 'Sanghyang Kamahayanikan, Zhenfo Mi Fa', 'Perpaduan kearifan leluhur Kasogatan nusantara dan tradisi Zhenfo Zong dalam memupuk kebajikan spiritual dan bakti nusantara.', 1995, 30, 9),
(10, 'Madha Tantri', 'Majelis Agama Buddha Tantrayana Satya Buddha Indonesia', 'Tantrayana', 'Acarya Shi Lian Yang', 'Pdt. Budiman Tanoto', 'Vihara Vajra Bumi Nusantara, Jl. Imam Bonjol No. 32, Karawaci', 'Tangerang, Banten', '@madhatantri', 'pusat@madhatantri.or.id', 'https://madhatantri.or.id', '/logos/10-madhatantri.png', 'Sadhana Tantrayana Satya Buddha', 'Majelis yang membina umat Tantrayana Satya Buddha di berbagai penjuru Indonesia dengan pendekatan meditasi dan disiplin spiritual.', 1990, 55, 10),
(11, 'LKBI', 'Lembaga Keagamaan Buddha Indonesia', 'Lintas Tradisi', 'Drs. Supriyadi, M.Pd.', 'Pdt. Hermawan Kartajaya', 'Gedung Kencana Dharma, Jl. Salemba Raya No. 42', 'Jakarta Pusat', '@lkbi.indonesia', 'kontak@lkbi-pusat.org', 'https://lkbi-pusat.org', '/logos/11-lkbi.png', 'Dhammapada, Kalama Sutta', 'Lembaga keagamaan yang aktif memperkokoh kerukunan inter dan antar umat beragama serta pembinaan generasi muda Buddhis.', 1988, 45, 11),
(12, 'MBMI', 'Majelis Agama Buddha Mahanikaya Indonesia', 'Theravada Mahanikaya', 'YM. Bhikkhu Khanit Sannano Mahathera', 'YM. Bhikkhu Kamsai Sumano Mahathera', 'Vihara Jakarta Dhammacakka Jaya, Sunter', 'Jakarta Utara', '@mbmi.mahanikaya', 'sekretariat@mbmi.or.id', 'https://mbmi.or.id', '/logos/12-mbmi.png', 'Tipitaka Theravada, Visuddhimagga', 'Majelis persaudaraan Mahanikaya Indonesia yang setia membina vihara-vihara pelosok dan pengabdian sosial masyarakat.', 1980, 95, 12),
(13, 'MABGI', 'Majelis Agama Buddha Guang Ji Indonesia', 'Mahayana Guang Ji', 'YM. Bhiksu Huixin', 'Pdt. Gunawan Rusli', 'Vihara Guang Ji, Jl. Pangeran Jayakarta No. 70, Mangga Dua', 'Jakarta Barat', '@guangji.indonesia', 'info@guangji.or.id', 'https://guangji.or.id', '/logos/13-guangji.png', 'Ksitigarbha Bodhisattva Sutra', 'Majelis tradisi Guang Ji yang berpusat pada kebajikan universal, pengobatan gratis, dan pendidikan moral budi pekerti.', 1994, 35, 13),
(14, 'PALPUNG', 'Majelis Palpung Thubten Choekhorling', 'Kagyu / Vajrayana', 'YM. Lama Rinchen Phuntsok', 'Romo Hendra Lim', 'Palpung Dharma Center, Jl. Kemang Timur No. 24', 'Jakarta Selatan', '@palpung.indonesia', 'center@palpung-indonesia.org', 'https://palpung-indonesia.org', '/logos/14-palpung.png', 'Mahamudra Tantra, Prajnaparamita', 'Pusat transmisi dan praktik silsilah Palpung Kagyu di Indonesia di bawah bimbingan Guru Vajradhara His Holiness Chamgon Kenting Tai Situpa.', 2004, 20, 14);

INSERT INTO \`majelis_officials\` (\`majelis_id\`, \`name\`, \`title\`, \`position\`, \`instagram\`, \`period\`, \`display_order\`) VALUES
(1, 'Dhammasubho Mahathera', 'YM. Bhikkhu', 'Ketua Umum Dewan Pembina', '@majubuthi.pusat', '2022 - 2027', 1),
(1, 'S. Dharmamitta', 'Pandita', 'Sekretaris Jenderal', '@majubuthi.pusat', '2022 - 2027', 2),
(2, 'Dutavira Sthavira', 'YM. Bhiksu', 'Ketua Umum', '@majubumi.indonesia', '2022 - 2027', 1),
(2, 'Dra. S. Hartati Murdaya', 'Ibu Dra.', 'Ketua Kehormatan', '@hartatimurdaya', '2022 - 2027', 2),
(3, 'Samantha Kusala Mahasthavira (Suhu Pushan)', 'YM. Bhiksu', 'Ketua DPP', '@mahabudhi.indonesia', '2022 - 2027', 1),
(12, 'Kamsai Sumano Mahathera', 'YM. Bhikkhu', 'Sekretaris Jenderal', '@mbmi.mahanikaya', '2022 - 2027', 1);

INSERT INTO \`majelis_vihara\` (\`majelis_id\`, \`name\`, \`province\`, \`city\`, \`address\`, \`abbot_leader\`) VALUES
(1, 'Vihara Jakarta Dhammacakka Jaya', 'DKI Jakarta', 'Jakarta Utara', 'Jl. Danau Sunter Selatan Blok H-III No. 1', 'YM. Bhikkhu Sukhemo Mahathera'),
(2, 'Vihara Avalokitesvara Mangga Besar', 'DKI Jakarta', 'Jakarta Barat', 'Jl. Mangga Besar VI No. 8', 'Suhu Benny'),
(3, 'Vihara AVG Bisma Sunter', 'DKI Jakarta', 'Jakarta Utara', 'Jl. Bisma Raya Blok A No. 12', 'Suhu Pushan'),
(6, 'Vihara Dharma Bakti (Jin De Yuan)', 'DKI Jakarta', 'Jakarta Barat', 'Jl. Kemenangan III No. 19, Glodok', 'Romo Teddy'),
(7, 'Pusdiklat Maitreyawira', 'DKI Jakarta', 'Jakarta Barat', 'Jl. Daan Mogot KM. 13', 'Maha Pandita Anna Monita'),
(8, 'Kuil Hosei Ji', 'DKI Jakarta', 'Jakarta Pusat', 'Jl. Danau Laut Tawar Blok F3 No. 1', 'Seno Soenoto');

INSERT INTO \`majelis_programs\` (\`majelis_id\`, \`title\`, \`category\`, \`schedule_info\`, \`description\`) VALUES
(1, 'Pabbajja Samanera & Upasampada', 'Pendidikan & Pelatihan', 'Setiap Libur Akhir Tahun', 'Pelatihan kehidupan monastik dan penahbisan samanera bagi pemuda Buddhis se-Indonesia.'),
(2, 'Pemberkahan Ulambana & Pelimpahan Jasa', 'Perayaan Keagamaan', 'Bulan 7 Imlek (Setiap Tahun)', 'Upacara doa bakti anak kepada orang tua dan pelimpahan jasa kebajikan kepada leluhur.'),
(3, 'Bakti Kesehatan Medis Gratis', 'Sosial Kemanusiaan', 'Triwulanan (Bergilir Provinsi)', 'Pemberian obat-obatan gratis, cek laboratorium, dan kacamata baca untuk masyarakat prasejahtera.');
\n\n`;


// ---------------------------------------------------------------------
// 7. TABEL: agendas (Kalender Agenda & Kegiatan)
// ---------------------------------------------------------------------
sql += `-- ---------------------------------------------------------------------
-- 7. TABEL: agendas (Kalender Agenda & Kegiatan)
-- ---------------------------------------------------------------------
DROP TABLE IF EXISTS \`agendas\`;
CREATE TABLE \`agendas\` (
  \`id\` INT AUTO_INCREMENT PRIMARY KEY,
  \`title\` VARCHAR(255) NOT NULL,
  \`day\` VARCHAR(10),
  \`month\` VARCHAR(20),
  \`time\` VARCHAR(100),
  \`location\` VARCHAR(200),
  \`venue\` VARCHAR(200),
  \`description\` TEXT,
  \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO \`agendas\` (\`title\`, \`day\`, \`month\`, \`time\`, \`location\`, \`venue\`, \`description\`) VALUES
`;

const agendaValues = AGENDAS_DATA.map((ag) => {
  return `(${escapeSql(ag.title)}, ${escapeSql(ag.day)}, ${escapeSql(ag.month)}, ${escapeSql(ag.time || '')}, ${escapeSql(ag.location || '')}, ${escapeSql(ag.venue || '')}, ${escapeSql(ag.description || '')})`;
});

sql += agendaValues.join(',\n') + ';\n\n';

// ---------------------------------------------------------------------
// 8. TABEL: magazines (Majalah & Tabloid Digital)
// ---------------------------------------------------------------------
sql += `-- ---------------------------------------------------------------------
-- 8. TABEL: magazines (Majalah & Tabloid Digital)
-- ---------------------------------------------------------------------
DROP TABLE IF EXISTS \`magazines\`;
CREATE TABLE \`magazines\` (
  \`id\` INT AUTO_INCREMENT PRIMARY KEY,
  \`title\` VARCHAR(255) NOT NULL,
  \`edition\` VARCHAR(100),
  \`cover\` VARCHAR(500),
  \`pdf_url\` VARCHAR(500),
  \`published_date\` VARCHAR(100),
  \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO \`magazines\` (\`title\`, \`edition\`, \`cover\`, \`pdf_url\`, \`published_date\`) VALUES
`;

const magValues = MAGAZINES_DATA.map((mg) => {
  return `(${escapeSql(mg.title)}, ${escapeSql(mg.edition || '')}, ${escapeSql(mg.cover || '')}, ${escapeSql(mg.pdfUrl || '')}, ${escapeSql(mg.date || '2026')})`;
});

sql += magValues.join(',\n') + ';\n\n';

// ---------------------------------------------------------------------
// 9. TABEL: videos (Video Dokumentasi)
// ---------------------------------------------------------------------
sql += `-- ---------------------------------------------------------------------
-- 9. TABEL: videos (Video Dokumentasi)
-- ---------------------------------------------------------------------
DROP TABLE IF EXISTS \`videos\`;
CREATE TABLE \`videos\` (
  \`id\` INT AUTO_INCREMENT PRIMARY KEY,
  \`title\` VARCHAR(255) NOT NULL,
  \`subtitle\` TEXT,
  \`duration\` VARCHAR(50),
  \`youtube_id\` VARCHAR(50),
  \`video_url\` VARCHAR(500),
  \`thumbnail\` VARCHAR(500),
  \`views\` VARCHAR(50),
  \`likes\` VARCHAR(50),
  \`comments\` VARCHAR(50),
  \`author\` VARCHAR(100),
  \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO \`videos\` (\`title\`, \`subtitle\`, \`duration\`, \`youtube_id\`, \`video_url\`, \`thumbnail\`, \`views\`, \`likes\`, \`comments\`, \`author\`) VALUES
(${escapeSql(FEATURED_VIDEO.title)}, ${escapeSql(FEATURED_VIDEO.subtitle)}, ${escapeSql(FEATURED_VIDEO.duration)}, ${escapeSql(FEATURED_VIDEO.youtubeId)}, ${escapeSql(FEATURED_VIDEO.url)}, ${escapeSql(FEATURED_VIDEO.thumbnail)}, ${escapeSql(FEATURED_VIDEO.views)}, ${escapeSql(FEATURED_VIDEO.likes)}, ${escapeSql(FEATURED_VIDEO.comments)}, ${escapeSql(FEATURED_VIDEO.author)});
\n`;

// ---------------------------------------------------------------------
// 10. TABEL: frontpage_settings (Pengaturan Frontpage Live)
// ---------------------------------------------------------------------
sql += `-- ---------------------------------------------------------------------
-- 10. TABEL: frontpage_settings (Pengaturan Frontpage Live)
-- ---------------------------------------------------------------------
DROP TABLE IF EXISTS \`frontpage_settings\`;
CREATE TABLE \`frontpage_settings\` (
  \`id\` INT AUTO_INCREMENT PRIMARY KEY,
  \`setting_key\` VARCHAR(100) NOT NULL UNIQUE,
  \`setting_value\` TEXT NOT NULL,
  \`setting_description\` VARCHAR(255),
  \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO \`frontpage_settings\` (\`setting_key\`, \`setting_value\`, \`setting_description\`) VALUES
('bannerDocTitle', 'Dokumen & Regulasi', 'Judul banner dokumen resmi'),
('bannerDocSubtitle', 'AD/ART, SK Kemenag & Panduan Majelis', 'Subjudul banner dokumen'),
('bannerBaksosTitle', 'Bakti Sosial Kemanusiaan', 'Judul banner bakti sosial'),
('bannerBaksosSubtitle', 'Gotong Royong & Kepedulian Sosial', 'Subjudul banner bakti sosial'),
('waisakTitle', 'Waisak Nasional 2568 BE / 2026', 'Judul kartu Waisak'),
('waisakSubtitle', 'Candi Agung Borobudur • Jadwal & Siaran Langsung', 'Subjudul kartu Waisak'),
('dpdTitle', 'Direktori DPD WALUBI se-Indonesia', 'Judul kartu DPD'),
('dpdSubtitle', 'Informasi alamat kantor sekretariat, pimpinan majelis daerah, dan layanan umat di seluruh provinsi.', 'Subjudul kartu DPD');
\n`;

// ---------------------------------------------------------------------
// 11. TABEL: stats (Statistik Organisasi)
// ---------------------------------------------------------------------
sql += `-- ---------------------------------------------------------------------
-- 11. TABEL: stats (Statistik Capaian Organisasi)
-- ---------------------------------------------------------------------
DROP TABLE IF EXISTS \`stats\`;
CREATE TABLE \`stats\` (
  \`id\` INT AUTO_INCREMENT PRIMARY KEY,
  \`stat_key\` VARCHAR(50) NOT NULL UNIQUE,
  \`value\` VARCHAR(50) NOT NULL,
  \`label\` VARCHAR(100) NOT NULL,
  \`description\` TEXT,
  \`display_order\` INT DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO \`stats\` (\`stat_key\`, \`value\`, \`label\`, \`description\`, \`display_order\`) VALUES
`;

const statValues = STATS_DATA.map((st, i) => {
  return `('stat_${i + 1}', ${escapeSql(st.value)}, ${escapeSql(st.label)}, ${escapeSql(st.desc)}, ${i + 1})`;
});

sql += statValues.join(',\n') + ';\n\n';

// ---------------------------------------------------------------------
// 12. TABEL: activity_logs (Riwayat Laporan & Aktivitas)
// ---------------------------------------------------------------------
sql += `-- ---------------------------------------------------------------------
-- 12. TABEL: activity_logs (Log Aktivitas & Audit Trail untuk Laporan)
-- ---------------------------------------------------------------------
DROP TABLE IF EXISTS \`activity_logs\`;
CREATE TABLE \`activity_logs\` (
  \`id\` BIGINT AUTO_INCREMENT PRIMARY KEY,
  \`user_id\` INT NULL,
  \`username\` VARCHAR(50),
  \`action\` VARCHAR(100) NOT NULL,
  \`entity_type\` VARCHAR(50),
  \`entity_id\` VARCHAR(50),
  \`details\` TEXT,
  \`ip_address\` VARCHAR(50),
  \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX \`idx_action\` (\`action\`),
  INDEX \`idx_created_at\` (\`created_at\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO \`activity_logs\` (\`user_id\`, \`username\`, \`action\`, \`entity_type\`, \`entity_id\`, \`details\`) VALUES
(1, 'admin', 'INITIAL_IMPORT', 'DATABASE', 'ALL', 'Inisialisasi database MySQL dengan 140 artikel dan seluruh data walubi.or.id');
\n`;

// ---------------------------------------------------------------------
// 13. TABEL: waisak_books (Buku Acara Waisak Nasional)
// ---------------------------------------------------------------------
const waisakBooksPath = path.resolve('server/data/waisak_books.json');
if (fs.existsSync(waisakBooksPath)) {
  const waisakBooks = JSON.parse(fs.readFileSync(waisakBooksPath, 'utf8'));
  sql += `-- ---------------------------------------------------------------------
-- 13. TABEL: waisak_books (Buku Acara & Panduan Waisak Nasional Borobudur)
-- ---------------------------------------------------------------------
DROP TABLE IF EXISTS \`waisak_books\`;
CREATE TABLE \`waisak_books\` (
  \`id\` VARCHAR(50) PRIMARY KEY,
  \`title\` VARCHAR(255) NOT NULL,
  \`month\` VARCHAR(50),
  \`year\` VARCHAR(10),
  \`edition\` VARCHAR(100),
  \`cover\` VARCHAR(500),
  \`local_cover\` VARCHAR(500),
  \`button_text\` VARCHAR(100),
  \`pdf_url\` VARCHAR(500),
  \`platform\` VARCHAR(50),
  \`pages\` INT DEFAULT 0,
  \`badge\` VARCHAR(50),
  \`location\` VARCHAR(255),
  \`theme\` TEXT,
  \`description\` TEXT,
  \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO \`waisak_books\` (\`id\`, \`title\`, \`month\`, \`year\`, \`edition\`, \`cover\`, \`local_cover\`, \`button_text\`, \`pdf_url\`, \`platform\`, \`pages\`, \`badge\`, \`location\`, \`theme\`, \`description\`) VALUES
`;

  const waisakValues = waisakBooks.map(wb => {
    return '(' + [
      escapeSql(wb.id),
      escapeSql(wb.title),
      escapeSql(wb.month),
      escapeSql(wb.year),
      escapeSql(wb.edition),
      escapeSql(wb.cover),
      escapeSql(wb.localCover),
      escapeSql(wb.buttonText),
      escapeSql(wb.pdfUrl),
      escapeSql(wb.platform),
      wb.pages || 0,
      escapeSql(wb.badge),
      escapeSql(wb.location),
      escapeSql(wb.theme),
      escapeSql(wb.description)
    ].join(', ') + ')';
  });

  sql += waisakValues.join(',\n') + ';\n\n';
}

// ---------------------------------------------------------------------
// 14. TABEL: aspirations (Layanan Aspirasi Umat)
// ---------------------------------------------------------------------
const aspirationsPath = path.resolve('server/data/aspirations.json');
if (fs.existsSync(aspirationsPath)) {
  const aspirations = JSON.parse(fs.readFileSync(aspirationsPath, 'utf8'));
  sql += `-- ---------------------------------------------------------------------
-- 14. TABEL: aspirations (Aspirasi & Pesan Umat)
-- ---------------------------------------------------------------------
DROP TABLE IF EXISTS \`aspirations\`;
CREATE TABLE \`aspirations\` (
  \`id\` VARCHAR(50) PRIMARY KEY,
  \`name\` VARCHAR(100) NOT NULL,
  \`phone\` VARCHAR(50),
  \`email\` VARCHAR(100),
  \`target\` VARCHAR(100),
  \`category\` VARCHAR(100),
  \`message\` TEXT NOT NULL,
  \`status\` VARCHAR(20) DEFAULT 'unread',
  \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO \`aspirations\` (\`id\`, \`name\`, \`phone\`, \`email\`, \`target\`, \`category\`, \`message\`, \`status\`, \`created_at\`) VALUES
`;

  const aspValues = aspirations.map(asp => {
    return '(' + [
      escapeSql(asp.id),
      escapeSql(asp.name),
      escapeSql(asp.phone),
      escapeSql(asp.email),
      escapeSql(asp.target),
      escapeSql(asp.category),
      escapeSql(asp.message),
      escapeSql(asp.status || 'unread'),
      asp.createdAt ? escapeSql(asp.createdAt.slice(0, 19).replace('T', ' ')) : 'CURRENT_TIMESTAMP'
    ].join(', ') + ')';
  });

  sql += aspValues.join(',\n') + ';\n\n';
}

// ---------------------------------------------------------------------
// 15. TABEL: vihara_directory (Direktori Vihara & Cetiya)
// ---------------------------------------------------------------------
const viharaPath = path.resolve('server/data/vihara_directory.json');
if (fs.existsSync(viharaPath)) {
  const viharas = JSON.parse(fs.readFileSync(viharaPath, 'utf8'));
  sql += `-- ---------------------------------------------------------------------
-- 15. TABEL: vihara_directory (Direktori Vihara & Cetiya Seluruh Indonesia)
-- ---------------------------------------------------------------------
DROP TABLE IF EXISTS \`vihara_directory\`;
CREATE TABLE \`vihara_directory\` (
  \`id\` VARCHAR(50) PRIMARY KEY,
  \`no\` INT,
  \`mandarin_name\` VARCHAR(100),
  \`name\` VARCHAR(255) NOT NULL,
  \`tier\` VARCHAR(100),
  \`type\` VARCHAR(50),
  \`majelis\` VARCHAR(100),
  \`area_type\` VARCHAR(50),
  \`area_label\` VARCHAR(50),
  \`leader\` VARCHAR(150),
  \`address\` TEXT,
  \`city\` VARCHAR(100),
  \`province\` VARCHAR(100),
  \`phone\` VARCHAR(50),
  \`whatsapp\` VARCHAR(50),
  \`fax\` VARCHAR(50),
  \`email\` VARCHAR(100),
  \`note\` TEXT,
  \`schedule\` TEXT,
  \`lat\` DECIMAL(10, 7) NULL,
  \`lng\` DECIMAL(10, 7) NULL,
  \`image\` VARCHAR(500),
  \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX \`idx_province\` (\`province\`),
  INDEX \`idx_city\` (\`city\`),
  INDEX \`idx_majelis\` (\`majelis\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO \`vihara_directory\` (\`id\`, \`no\`, \`mandarin_name\`, \`name\`, \`tier\`, \`type\`, \`majelis\`, \`area_type\`, \`area_label\`, \`leader\`, \`address\`, \`city\`, \`province\`, \`phone\`, \`whatsapp\`, \`fax\`, \`email\`, \`note\`, \`schedule\`, \`lat\`, \`lng\`, \`image\`) VALUES
`;

  const viharaValues = viharas.map(v => {
    const lat = v.coordinates && v.coordinates.lat != null ? v.coordinates.lat : 'NULL';
    const lng = v.coordinates && v.coordinates.lng != null ? v.coordinates.lng : 'NULL';
    return '(' + [
      escapeSql(v.id),
      v.no || 'NULL',
      escapeSql(v.mandarinName),
      escapeSql(v.name),
      escapeSql(v.tier),
      escapeSql(v.type),
      escapeSql(v.majelis),
      escapeSql(v.areaType),
      escapeSql(v.areaLabel),
      escapeSql(v.leader),
      escapeSql(v.address),
      escapeSql(v.city),
      escapeSql(v.province),
      escapeSql(v.phone),
      escapeSql(v.whatsapp),
      escapeSql(v.fax),
      escapeSql(v.email),
      escapeSql(v.note),
      escapeSql(v.schedule),
      lat,
      lng,
      escapeSql(v.image || '')
    ].join(', ') + ')';
  });

  sql += viharaValues.join(',\n') + ';\n\n';
}

// ---------------------------------------------------------------------
// 16. TABEL: site_modules (Modul & Fitur Portal)
// ---------------------------------------------------------------------
const modulesPath = path.resolve('server/data/site_modules.json');
if (fs.existsSync(modulesPath)) {
  const modulesObj = JSON.parse(fs.readFileSync(modulesPath, 'utf8'));
  const modules = Object.values(modulesObj);
  sql += `-- ---------------------------------------------------------------------
-- 16. TABEL: site_modules (Manajemen Modul & Fitur Portal)
-- ---------------------------------------------------------------------
DROP TABLE IF EXISTS \`site_modules\`;
CREATE TABLE \`site_modules\` (
  \`id\` VARCHAR(50) PRIMARY KEY,
  \`name\` VARCHAR(100) NOT NULL,
  \`category\` VARCHAR(50),
  \`enabled\` TINYINT(1) DEFAULT 1,
  \`description\` TEXT,
  \`updated_at\` TIMESTAMP NULL,
  \`updated_by\` VARCHAR(100)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO \`site_modules\` (\`id\`, \`name\`, \`category\`, \`enabled\`, \`description\`, \`updated_by\`) VALUES
`;

  const modValues = modules.map(m => {
    return '(' + [
      escapeSql(m.id),
      escapeSql(m.name),
      escapeSql(m.category),
      m.enabled ? 1 : 0,
      escapeSql(m.description),
      escapeSql(m.updatedBy)
    ].join(', ') + ')';
  });

  sql += modValues.join(',\n') + ';\n\n';
}

sql += `SET FOREIGN_KEY_CHECKS = 1;
COMMIT;
`;

const outPath = path.resolve('database', 'walubi_database.sql');
fs.writeFileSync(outPath, sql, 'utf8');
console.log(`Database SQL dump created successfully at: ${outPath} (${(fs.statSync(outPath).size / 1024 / 1024).toFixed(2)} MB)`);
