-- =====================================================================
-- DATABASE KHUSUS 14 MAJELIS AGAMA BUDDHA ANGGOTA DPP WALUBI
-- Perwakilan Umat Buddha Indonesia (WALUBI)
-- Engine: MySQL 5.7+ / MySQL 8.0+ / MariaDB 10.3+
-- Charset: utf8mb4 / Collation: utf8mb4_unicode_ci
-- =====================================================================

SET FOREIGN_KEY_CHECKS = 0;
SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+07:00";

-- Buat dan pilih database jika belum ada
CREATE DATABASE IF NOT EXISTS `walubi_db` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `walubi_db`;

-- ---------------------------------------------------------------------
-- 1. TABEL UTAMA: majelis (Profil 14 Majelis Anggota Penuh)
-- ---------------------------------------------------------------------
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

-- ---------------------------------------------------------------------
-- 2. TABEL: majelis_officials (Susunan Pengurus Pusat Majelis)
-- ---------------------------------------------------------------------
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

-- ---------------------------------------------------------------------
-- 3. TABEL: majelis_vihara (Vihara & Cetiya Binaan Majelis)
-- ---------------------------------------------------------------------
CREATE TABLE `majelis_vihara` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `majelis_id` INT NOT NULL,
  `name` VARCHAR(200) NOT NULL,
  `province` VARCHAR(100) NOT NULL,
  `city` VARCHAR(100) NOT NULL,
  `address` TEXT,
  `abbot_leader` VARCHAR(150),
  `latitude` DECIMAL(10, 8) NULL,
  `longitude` DECIMAL(11, 8) NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`majelis_id`) REFERENCES `majelis`(`id`) ON DELETE CASCADE,
  INDEX `idx_province` (`province`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- 4. TABEL: majelis_programs (Program Kerja & Agenda Majelis)
-- ---------------------------------------------------------------------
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

-- =====================================================================
-- MEMASUKKAN DATA 14 MAJELIS AGAMA BUDDHA ANGGOTA WALUBI
-- =====================================================================

INSERT INTO `majelis` (
  `id`, `code`, `name`, `tradition`, `leader`, `secretary`, `office_address`, `city`, `instagram`, `email`, `website`, `logo`, `scripture`, `description`, `founded_year`, `vihara_count`, `display_order`
) VALUES
(
  1,
  'Majubuthi',
  'Majelis Umat Buddha Theravada Indonesia',
  'Theravada',
  'YM. Bhikkhu Dhammasubho Mahathera',
  'Pdt. S. Dharmamitta',
  'Jl. Griya Agung No. 68, Sunter Agung, Tanjung Priok',
  'Jakarta Utara',
  '@majubuthi.pusat',
  'sekretariat@majubuthi.or.id',
  'https://majubuthi.or.id',
  '/logos/01-majubuthi.png',
  'Tipitaka Pali (Vinaya, Sutta, Abhidhamma)',
  'Wadah pembinaan dan pelayanan umat Buddha Theravada di Indonesia yang berpedoman pada Kitab Suci Tipitaka Pali, menjunjung tinggi nilai-nilai Dhamma dan sila luhur Sang Buddha Gautama.',
  1984,
  85,
  1
),
(
  2,
  'Majubumi',
  'Majelis Umat Buddha Mahayana Indonesia',
  'Mahayana',
  'YM. Bhiksu Dutavira Sthavira (Suhu Benny)',
  'Dra. S. Hartati Murdaya',
  'Komp. Vihara Avalokitesvara, Jl. Mangga Besar VI No. 8',
  'Jakarta Barat',
  '@majubumi.indonesia',
  'dpp@majubumi.org',
  'https://majubumi.org',
  '/logos/02-majubumi.png',
  'Tripitaka Mahayana (Taisho Daizokyo)',
  'Majelis yang menaungi vihara dan umat tradisi Mahayana di Indonesia dengan semangat Bodhisattva untuk menolong semua makhluk hidup melalui cinta kasih dan kebijaksanaan agung.',
  1979,
  120,
  2
),
(
  3,
  'Mahabudhi',
  'Majelis Mahayana Buddhis Indonesia',
  'Mahayana',
  'YM. Bhiksu Samantha Kusala Mahasthavira (Suhu Pushan)',
  'Romo Budiman Santoso',
  'Vihara AVG Bisma Sunter, Jl. Bisma Raya Blok A No. 12',
  'Jakarta Utara',
  '@mahabudhi.indonesia',
  'sekretariat@mahabudhi.or.id',
  'https://mahabudhi.or.id',
  '/logos/03-mahabudhi.png',
  'Sutra Teratai (Saddharmapundarika Sutra) & Avatamsaka Sutra',
  'Organisasi keagamaan Buddha Mahayana yang aktif dalam pembabaran Dharma, pendidikan buddhis, dan karya sosial kemanusiaan lintas daerah di seluruh nusantara.',
  1986,
  65,
  3
),
(
  4,
  'MUNI',
  'Majelis Umat Nyingma Indonesia',
  'Tantrayana / Vajrayana',
  'Lama Karma Rinchen',
  'Pdt. Hendra Wijaya',
  'Nyingma Palyul Dharma Center, Jl. Pluit Selatan Raya No. 18',
  'Jakarta Utara',
  '@muni.vajrayana',
  'info@muni-vajrayana.or.id',
  'https://muni-vajrayana.or.id',
  '/logos/04-muni.png',
  'Kangyur & Tengyur, Nyingma Gyubum, Tantra Dzogchen',
  'Majelis silsilah Nyingma tertua dalam tradisi Vajrayana, berfokus pada pelestarian ajaran Dzogchen dan praktik kebajikan mendalam berlandaskan bodhicitta.',
  1998,
  25,
  4
),
(
  5,
  'Majabumi TS',
  'Majelis Agama Buddha Mahayana Tanah Suci',
  'Tanah Suci (Pure Land)',
  'Pdt. Sukirno Budiman',
  'YM. Bhiksu Prajnavira',
  'Pusat Meditasi Sukhavati, Jl. Teluk Gong Raya No. 45',
  'Jakarta Utara',
  '@majabumi.ts',
  'kontak@majabumi-ts.or.id',
  'https://majabumi-ts.or.id',
  '/logos/05-majabumi-ts.png',
  'Tiga Sutra Sukhavati (Amitabha Sutra, Amitayurdhyana, Vistara)',
  'Majelis berlandaskan ajaran Sukhavati (Tanah Suci Amitabha Buddha), mengajarkan praktik pelafalan nama Buddha dengan penuh keyakinan dan tekad luhur demi pembebasan samsara.',
  1992,
  40,
  5
),
(
  6,
  'Martrisia',
  'Majelis Rohaniawan Tridharma Seluruh Indonesia',
  'Tridharma',
  'Suhu Wong Sin Kon',
  'Romo Teddy Sutedja',
  'Vihara Dharma Bakti (Jin De Yuan), Jl. Kemenangan III No. 19, Glodok',
  'Jakarta Barat',
  '@martrisia.indonesia',
  'dpp@martrisia.or.id',
  'https://martrisia.or.id',
  '/logos/06-martrisia.png',
  'Sutra Intan (Vajracchedika), Tao Te Ching, Sabda Suci Khonghucu',
  'Wadah pembinaan rohaniawan dan umat Tridharma (Buddha, Tao, Khonghucu) yang harmonis mengakar dalam tradisi dan budaya nusantara, memperkokoh persaudaraan kebhinnekaan.',
  1978,
  140,
  6
),
(
  7,
  'Mapanbumi',
  'Majelis Pandita Buddha Maitreya Indonesia',
  'Maitreya',
  'Pdt. Citrawira',
  'Maha Pandita Anna Monita',
  'Pusdiklat Maitreyawira, Jl. Daan Mogot KM. 13',
  'Jakarta Barat',
  '@mapanbumi.official',
  'pusat@mapanbumi.or.id',
  'https://mapanbumi.or.id',
  '/logos/07-mapanbumi.png',
  'Sutra Maitreya, Sutra Kasih Semesta, Dhammapada',
  'Majelis pembina umat dan pandita Maitreya yang menyebarkan kasih semesta, vegetarianisme, dan perdamaian bagi seluruh umat manusia menuju terwujudnya Dunia Satu Keluarga.',
  1983,
  110,
  7
),
(
  8,
  'PBDNSI',
  'Parisadha Buddha Dharma Niciren Syosyu Indonesia',
  'Nichiren Shoshu',
  'Seno Soenoto',
  'Budi Suryana, S.E.',
  'Kuil Hosei Ji, Jl. Danau Laut Tawar Blok F3 No. 1, Pejompongan',
  'Jakarta Pusat',
  '@pbdnsi.official',
  'sekretariat@pbdnsi.or.id',
  'https://pbdnsi.or.id',
  '/logos/08-pbdnsi.png',
  'Gosho Nichiren Daishonin, Sutra Teratai (Myoho Renge Kyo)',
  'Parisadha pembinaan umat berlandaskan ajaran Nam-Myoho-Renge-Kyo dari Sutra Teratai, menegakkan perdamaian dunia dan kebahagiaan mutlak bagi seluruh rakyat Indonesia.',
  1979,
  35,
  8
),
(
  9,
  'ZFZ Kasogatan',
  'Zhenfo Zong Kasogatan',
  'Kasogatan & Tantrayana',
  'Romo Sukasno',
  'Pandita Dharma Surya',
  'Padepokan Kasogatan Nusantara, Kompleks Candi Mendut / Borobudur',
  'Magelang, Jawa Tengah',
  '@zfz.kasogatan',
  'dharma@zfz-kasogatan.or.id',
  'https://zfz-kasogatan.or.id',
  '/logos/09-zfz-kasogatan.png',
  'Sanghyang Kamahayanikan, Sadhanamala Tantrayana',
  'Perpaduan kearifan leluhur Kasogatan nusantara dan tradisi Zhenfo Zong dalam memupuk kebajikan spiritual dan bakti nusantara bagi tanah air Indonesia.',
  1995,
  30,
  9
),
(
  10,
  'Madha Tantri',
  'Majelis Agama Buddha Tantrayana Satya Buddha Indonesia',
  'Tantrayana',
  'Acarya Shi Lian Yang',
  'Pdt. Budiman Tanoto',
  'Vihara Vajra Bumi Nusantara, Jl. Imam Bonjol No. 32, Karawaci',
  'Tangerang, Banten',
  '@madhatantri',
  'pusat@madhatantri.or.id',
  'https://madhatantri.or.id',
  '/logos/10-madhatantri.png',
  'Sadhana Tantrayana Satya Buddha, Mahavairochana Sutra',
  'Majelis yang membina umat Tantrayana Satya Buddha di berbagai penjuru Indonesia dengan pendekatan meditasi visualisasi dan disiplin spiritual yang luhur.',
  1990,
  55,
  10
),
(
  11,
  'LKBI',
  'Lembaga Keagamaan Buddha Indonesia',
  'Lintas Tradisi',
  'Drs. Supriyadi, M.Pd.',
  'Pdt. Hermawan Kartajaya',
  'Gedung Kencana Dharma, Jl. Salemba Raya No. 42',
  'Jakarta Pusat',
  '@lkbi.indonesia',
  'kontak@lkbi-pusat.org',
  'https://lkbi-pusat.org',
  '/logos/11-lkbi.png',
  'Dhammapada, Kalama Sutta, Karaniya Metta Sutta',
  'Lembaga keagamaan yang aktif memperkokoh kerukunan inter dan antar umat beragama serta pembinaan pendidikan dan generasi muda Buddhis Indonesia.',
  1988,
  45,
  11
),
(
  12,
  'MBMI',
  'Majelis Agama Buddha Mahanikaya Indonesia',
  'Theravada Mahanikaya',
  'YM. Bhikkhu Khanit Sannano Mahathera',
  'YM. Bhikkhu Kamsai Sumano Mahathera',
  'Vihara Jakarta Dhammacakka Jaya, Jl. Danau Sunter Selatan Blok H-III No. 1',
  'Jakarta Utara',
  '@mbmi.mahanikaya',
  'sekretariat@mbmi.or.id',
  'https://mbmi.or.id',
  '/logos/12-mbmi.png',
  'Tipitaka Theravada, Visuddhimagga',
  'Majelis persaudaraan Mahanikaya Indonesia yang setia membina vihara-vihara pelosok pedesaan, pembinaan samanera, dan pengabdian sosial kemanusiaan masyarakat.',
  1980,
  95,
  12
),
(
  13,
  'MABGI',
  'Majelis Agama Buddha Guang Ji Indonesia',
  'Mahayana Guang Ji',
  'YM. Bhiksu Huixin',
  'Pdt. Gunawan Rusli',
  'Vihara Guang Ji, Jl. Pangeran Jayakarta No. 70, Mangga Dua',
  'Jakarta Barat',
  '@guangji.indonesia',
  'info@guangji.or.id',
  'https://guangji.or.id',
  '/logos/13-guangji.png',
  'Ksitigarbha Bodhisattva Sutra, Amitabha Sutra',
  'Majelis tradisi Guang Ji yang berpusat pada kebajikan universal, aksi nyata pengobatan gratis, beasiswa pendidikan, dan pembinaan budi pekerti luhur generasi penerus.',
  1994,
  35,
  13
),
(
  14,
  'PALPUNG',
  'Majelis Palpung Thubten Choekhorling',
  'Kagyu / Vajrayana',
  'YM. Lama Rinchen Phuntsok',
  'Romo Hendra Lim',
  'Palpung Dharma Center, Jl. Kemang Timur No. 24',
  'Jakarta Selatan',
  '@palpung.indonesia',
  'center@palpung-indonesia.org',
  'https://palpung-indonesia.org',
  '/logos/14-palpung.png',
  'Mahamudra Tantra, Kagyu Ngagzod, Prajnaparamita',
  'Pusat transmisi dan praktik silsilah Palpung Kagyu di Indonesia di bawah bimbingan Guru Vajradhara His Holiness Chamgon Kenting Tai Situpa.',
  2004,
  20,
  14
);

-- ---------------------------------------------------------------------
-- MEMASUKKAN DATA CONTOH PENGURUS PUSAT MAJELIS
-- ---------------------------------------------------------------------
INSERT INTO `majelis_officials` (`majelis_id`, `name`, `title`, `position`, `instagram`, `period`, `display_order`) VALUES
(1, 'Dhammasubho Mahathera', 'YM. Bhikkhu', 'Ketua Umum Dewan Pembina', '@majubuthi.pusat', '2022 - 2027', 1),
(1, 'S. Dharmamitta', 'Pandita', 'Sekretaris Jenderal', '@majubuthi.pusat', '2022 - 2027', 2),
(2, 'Dutavira Sthavira', 'YM. Bhiksu', 'Ketua Umum', '@majubumi.indonesia', '2022 - 2027', 1),
(2, 'Dra. S. Hartati Murdaya', 'Ibu Dra.', 'Ketua Kehormatan', '@hartatimurdaya', '2022 - 2027', 2),
(3, 'Samantha Kusala Mahasthavira (Suhu Pushan)', 'YM. Bhiksu', 'Ketua Dewan Pimpinan Pusat', '@mahabudhi.indonesia', '2022 - 2027', 1),
(12, 'Kamsai Sumano Mahathera', 'YM. Bhikkhu', 'Sekretaris Jenderal', '@mbmi.mahanikaya', '2022 - 2027', 1);

-- ---------------------------------------------------------------------
-- MEMASUKKAN DATA CONTOH VIHARA BINAAN MAJELIS
-- ---------------------------------------------------------------------
INSERT INTO `majelis_vihara` (`majelis_id`, `name`, `province`, `city`, `address`, `abbot_leader`) VALUES
(1, 'Vihara Jakarta Dhammacakka Jaya', 'DKI Jakarta', 'Jakarta Utara', 'Jl. Danau Sunter Selatan Blok H-III No. 1', 'YM. Bhikkhu Sukhemo Mahathera'),
(2, 'Vihara Avalokitesvara Mangga Besar', 'DKI Jakarta', 'Jakarta Barat', 'Jl. Mangga Besar VI No. 8', 'Suhu Benny'),
(3, 'Vihara AVG Bisma Sunter', 'DKI Jakarta', 'Jakarta Utara', 'Jl. Bisma Raya Blok A No. 12', 'Suhu Pushan'),
(6, 'Vihara Dharma Bakti (Jin De Yuan)', 'DKI Jakarta', 'Jakarta Barat', 'Jl. Kemenangan III No. 19, Glodok', 'Romo Teddy'),
(7, 'Pusdiklat Maitreyawira', 'DKI Jakarta', 'Jakarta Barat', 'Jl. Daan Mogot KM. 13', 'Maha Pandita Anna Monita'),
(8, 'Kuil Hosei Ji', 'DKI Jakarta', 'Jakarta Pusat', 'Jl. Danau Laut Tawar Blok F3 No. 1', 'Seno Soenoto'),
(9, 'Padepokan Kasogatan Mendut', 'Jawa Tengah', 'Magelang', 'Kompleks Candi Mendut', 'Romo Sukasno');

-- ---------------------------------------------------------------------
-- MEMASUKKAN DATA PROGRAM KERJA KHUSUS MAJELIS
-- ---------------------------------------------------------------------
INSERT INTO `majelis_programs` (`majelis_id`, `title`, `category`, `schedule_info`, `description`) VALUES
(1, 'Pabbajja Samanera & Upasampada', 'Pendidikan & Pelatihan', 'Setiap Libur Akhir Tahun', 'Pelatihan kehidupan monastik dan penahbisan samanera bagi pemuda Buddhis se-Indonesia.'),
(2, 'Pemberkahan Ulambana & Pelimpahan Jasa', 'Perayaan Keagamaan', 'Bulan 7 Imlek (Setiap Tahun)', 'Upacara doa bakti anak kepada orang tua dan pelimpahan jasa kebajikan kepada leluhur.'),
(3, 'Bakti Kesehatan Medis Gratis', 'Sosial Kemanusiaan', 'Triwulanan (Bergilir Provinsi)', 'Pemberian obat-obatan gratis, cek laboratorium, dan kacamata baca untuk masyarakat prasejahtera.'),
(4, 'Puja Pelimpahan Kedamaian Nusantara', 'Pembinaan Umat', 'Setiap Purnama', 'Pelafalan doa kedamaian bangsa dan meditasi ketenangan batin menurut silsilah Nyingma.'),
(7, 'Festival Vegetarian Kasih Semesta', 'Sosial Kemanusiaan', 'Setiap Hari Raya Maitreya', 'Kampanye pola hidup welas asih vegetarian dan donor darah massal di berbagai kota.');

SET FOREIGN_KEY_CHECKS = 1;
COMMIT;
