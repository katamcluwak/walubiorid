-- =====================================================================
-- DATABASE SCHEMA ONLY (STRUKTUR TABEL SAJA TANPA DATA)
-- Portal Resmi DPP WALUBI (Perwakilan Umat Buddha Indonesia)
-- Engine: MySQL 5.7+ / MySQL 8.0+ / MariaDB 10.3+
-- Charset: utf8mb4 / Collation: utf8mb4_unicode_ci
-- =====================================================================

SET FOREIGN_KEY_CHECKS = 0;
SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+07:00";

CREATE DATABASE IF NOT EXISTS `walubi_db` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `walubi_db`;

-- 1. TABEL: users (Pengguna Admin & Kontributor)
DROP TABLE IF EXISTS `users`;
CREATE TABLE `users` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `username` VARCHAR(50) NOT NULL UNIQUE,
  `password_hash` VARCHAR(255) NOT NULL,
  `full_name` VARCHAR(100) NOT NULL,
  `email` VARCHAR(100) NOT NULL UNIQUE,
  `role` ENUM('Super Administrator', 'Kontributor Berita') NOT NULL DEFAULT 'Kontributor Berita',
  `avatar` VARCHAR(255) DEFAULT '/logos/walubi-icon.png',
  `can_publish_directly` TINYINT(1) DEFAULT 1,
  `can_export_reports` TINYINT(1) DEFAULT 0,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. TABEL: categories (Kategori Berita)
DROP TABLE IF EXISTS `categories`;
CREATE TABLE `categories` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(100) NOT NULL UNIQUE,
  `slug` VARCHAR(100) NOT NULL UNIQUE,
  `description` TEXT,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. TABEL: articles (Berita & Warta)
DROP TABLE IF EXISTS `articles`;
CREATE TABLE `articles` (
  `id` BIGINT PRIMARY KEY,
  `slug` VARCHAR(255) NOT NULL,
  `title` VARCHAR(350) NOT NULL,
  `category_id` INT NULL,
  `category_name` VARCHAR(100) NOT NULL,
  `dpd` VARCHAR(100) NULL,
  `majelis` VARCHAR(100) NULL,
  `author_id` INT DEFAULT 1,
  `author_name` VARCHAR(100) NOT NULL,
  `excerpt` TEXT,
  `content` LONGTEXT,
  `image` VARCHAR(500),
  `images` JSON,
  `hashtags` JSON,
  `quote` TEXT,
  `views` INT DEFAULT 100,
  `comments_count` INT DEFAULT 0,
  `likes` INT DEFAULT 10,
  `read_time` VARCHAR(50) DEFAULT '3 min read',
  `status` ENUM('draft', 'published', 'archived') DEFAULT 'published',
  `published_date` VARCHAR(50),
  `iso_date` DATETIME,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_slug` (`slug`),
  INDEX `idx_category` (`category_name`),
  INDEX `idx_dpd` (`dpd`),
  INDEX `idx_majelis` (`majelis`),
  INDEX `idx_iso_date` (`iso_date`),
  FULLTEXT INDEX `idx_search` (`title`, `excerpt`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. TABEL: dpd (Direktori DPD WALUBI se-Indonesia)
DROP TABLE IF EXISTS `dpd`;
CREATE TABLE `dpd` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `province` VARCHAR(100) NOT NULL,
  `code` VARCHAR(20),
  `location` VARCHAR(100),
  `chairman` VARCHAR(150),
  `secretary` VARCHAR(150),
  `office_address` TEXT,
  `instagram` VARCHAR(100),
  `email` VARCHAR(100),
  `google_maps` VARCHAR(500),
  `status` ENUM('active', 'inactive') DEFAULT 'active',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_province` (`province`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. TABEL: majelis, majelis_officials, majelis_vihara, majelis_programs
DROP TABLE IF EXISTS `majelis_programs`;
DROP TABLE IF EXISTS `majelis_vihara`;
DROP TABLE IF EXISTS `majelis_officials`;
DROP TABLE IF EXISTS `majelis`;

CREATE TABLE `majelis` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `code` VARCHAR(50) NOT NULL UNIQUE,
  `name` VARCHAR(255) NOT NULL,
  `tradition` VARCHAR(100) NOT NULL,
  `leader` VARCHAR(150) NOT NULL,
  `secretary` VARCHAR(150),
  `office_address` TEXT,
  `city` VARCHAR(100) DEFAULT 'Jakarta',
  `instagram` VARCHAR(100),
  `email` VARCHAR(100),
  `website` VARCHAR(255),
  `logo` VARCHAR(255),
  `scripture` VARCHAR(255) DEFAULT 'Tripitaka',
  `description` LONGTEXT,
  `founded_year` INT,
  `vihara_count` INT DEFAULT 0,
  `membership_status` ENUM('Anggota Penuh', 'Anggota Luar Biasa', 'Dalam Peninjauan') DEFAULT 'Anggota Penuh',
  `display_order` INT DEFAULT 1,
  `status` ENUM('active', 'inactive') DEFAULT 'active',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_tradition` (`tradition`),
  INDEX `idx_display_order` (`display_order`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `majelis_officials` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `majelis_id` INT NOT NULL,
  `name` VARCHAR(150) NOT NULL,
  `title` VARCHAR(100),
  `position` VARCHAR(100) NOT NULL,
  `instagram` VARCHAR(100),
  `email` VARCHAR(100),
  `photo` VARCHAR(255) DEFAULT '/logos/walubi-icon.png',
  `period` VARCHAR(50) DEFAULT '2022 - 2027',
  `display_order` INT DEFAULT 1,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`majelis_id`) REFERENCES `majelis`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `majelis_vihara` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `majelis_id` INT NOT NULL,
  `name` VARCHAR(200) NOT NULL,
  `province` VARCHAR(100) NOT NULL,
  `city` VARCHAR(100) NOT NULL,
  `address` TEXT,
  `abbot_leader` VARCHAR(150),
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`majelis_id`) REFERENCES `majelis`(`id`) ON DELETE CASCADE,
  INDEX `idx_province` (`province`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `majelis_programs` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `majelis_id` INT NOT NULL,
  `title` VARCHAR(255) NOT NULL,
  `category` ENUM('Pembinaan Umat', 'Sosial Kemanusiaan', 'Pendidikan & Pelatihan', 'Perayaan Keagamaan', 'Penerbitan Buku Dharma') DEFAULT 'Pembinaan Umat',
  `schedule_info` VARCHAR(150),
  `description` TEXT,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`majelis_id`) REFERENCES `majelis`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. TABEL: agendas (Kalender Agenda & Kegiatan)
DROP TABLE IF EXISTS `agendas`;
CREATE TABLE `agendas` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `title` VARCHAR(255) NOT NULL,
  `day` VARCHAR(10),
  `month` VARCHAR(20),
  `time` VARCHAR(100),
  `location` VARCHAR(200),
  `venue` VARCHAR(200),
  `description` TEXT,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. TABEL: magazines (Majalah & Tabloid Digital)
DROP TABLE IF EXISTS `magazines`;
CREATE TABLE `magazines` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `title` VARCHAR(255) NOT NULL,
  `edition` VARCHAR(100),
  `cover` VARCHAR(500),
  `pdf_url` VARCHAR(500),
  `published_date` VARCHAR(100),
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. TABEL: videos (Video Dokumentasi)
DROP TABLE IF EXISTS `videos`;
CREATE TABLE `videos` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `title` VARCHAR(255) NOT NULL,
  `subtitle` TEXT,
  `duration` VARCHAR(50),
  `youtube_id` VARCHAR(50),
  `video_url` VARCHAR(500),
  `thumbnail` VARCHAR(500),
  `views` VARCHAR(50),
  `likes` VARCHAR(50),
  `comments` VARCHAR(50),
  `author` VARCHAR(100),
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 9. TABEL: frontpage_settings (Pengaturan Frontpage Live)
DROP TABLE IF EXISTS `frontpage_settings`;
CREATE TABLE `frontpage_settings` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `setting_key` VARCHAR(100) NOT NULL UNIQUE,
  `setting_value` TEXT NOT NULL,
  `setting_description` VARCHAR(255),
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 10. TABEL: stats (Statistik Capaian)
DROP TABLE IF EXISTS `stats`;
CREATE TABLE `stats` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `stat_key` VARCHAR(50) NOT NULL UNIQUE,
  `value` VARCHAR(50) NOT NULL,
  `label` VARCHAR(100) NOT NULL,
  `description` TEXT,
  `display_order` INT DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 11. TABEL: activity_logs (Log Aktivitas & Audit Trail)
DROP TABLE IF EXISTS `activity_logs`;
CREATE TABLE `activity_logs` (
  `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NULL,
  `username` VARCHAR(50),
  `action` VARCHAR(100) NOT NULL,
  `entity_type` VARCHAR(50),
  `entity_id` VARCHAR(50),
  `details` TEXT,
  `ip_address` VARCHAR(50),
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_action` (`action`),
  INDEX `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS = 1;
COMMIT;
