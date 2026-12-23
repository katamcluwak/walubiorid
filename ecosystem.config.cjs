/**
 * PM2 Ecosystem Configuration - Portal Resmi DPP WALUBI
 * ============================================================
 * Menjalankan server Node.js di server produksi dengan:
 * - Zero-Downtime Reload
 * - Cluster Mode (Utilisasi seluruh core CPU)
 * - Auto-Restart saat crash atau batas memori terlampaui
 * - Logging terpusat bertanggal
 * ============================================================
 * Cara Menjalankan:
 *   pm2 start ecosystem.config.cjs --env production
 *   pm2 save
 *   pm2 startup
 */
module.exports = {
  apps: [
    {
      name: 'walubi-portal',
      script: 'server/index.js',
      // Gunakan mode fork 1 instance agar FileDb, PoW challenge store, dan rate-limiter in-memory konsisten
      instances: 1,
      exec_mode: 'fork',
      autorestart: true,
      watch: false,
      max_memory_restart: '500M',
      time: true,
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      error_file: 'server/logs/pm2-error.log',
      out_file: 'server/logs/pm2-out.log',
      merge_logs: true,
      env_production: {
        NODE_ENV: 'production',
        PORT: 5000
      },
      env_development: {
        NODE_ENV: 'development',
        PORT: 5000
      }
    }
  ]
};
