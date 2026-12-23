import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const secureConfigPath = path.join(__dirname, 'data/secure_config.json');

/**
 * Default Social Media Sharing Configuration
 */
const DEFAULT_CONFIG = {
  enabled: false,
  autoPostOnPublish: true,
  siteUrl: 'https://walubi.or.id',
  platforms: {
    webhook: {
      enabled: false,
      name: 'Otomasi Webhook (Make / n8n / Zapier)',
      url: '',
      secret: ''
    },
    telegram: {
      enabled: false,
      name: 'Telegram Channel / Group',
      botToken: '',
      chatId: ''
    },
    facebook: {
      enabled: false,
      name: 'Facebook Page Resmi WALUBI',
      pageId: '',
      pageAccessToken: ''
    },
    instagram: {
      enabled: false,
      name: 'Instagram Business (@dppwalubi_pusat)',
      igUserId: '',
      accessToken: ''
    }
  },
  logs: []
};

/**
 * Baca konfigurasi social share dari secure_config.json
 */
export function getSocialShareConfig() {
  try {
    if (fs.existsSync(secureConfigPath)) {
      const config = JSON.parse(fs.readFileSync(secureConfigPath, 'utf8'));
      if (config.socialShare) {
        return {
          ...DEFAULT_CONFIG,
          ...config.socialShare,
          platforms: {
            ...DEFAULT_CONFIG.platforms,
            ...(config.socialShare.platforms || {})
          },
          logs: Array.isArray(config.socialShare.logs) ? config.socialShare.logs : []
        };
      }
    }
  } catch (err) {
    console.warn('⚠️ Gagal membaca konfigurasi social share:', err.message);
  }
  return { ...DEFAULT_CONFIG };
}

/**
 * Mask string rahasia untuk keamanan tampilan dashboard
 */
function maskSecret(val) {
  if (!val || typeof val !== 'string') return '';
  if (val.length <= 8) return '********';
  return `${val.slice(0, 4)}...${val.slice(-4)}`;
}

/**
 * Ambil konfigurasi tersensor untuk dikirimkan ke frontend
 */
export function getMaskedSocialShareConfig() {
  const cfg = getSocialShareConfig();
  return {
    enabled: cfg.enabled,
    autoPostOnPublish: cfg.autoPostOnPublish,
    siteUrl: cfg.siteUrl || 'https://walubi.or.id',
    platforms: {
      webhook: {
        enabled: cfg.platforms.webhook?.enabled || false,
        name: cfg.platforms.webhook?.name,
        url: cfg.platforms.webhook?.url || '',
        secretMasked: maskSecret(cfg.platforms.webhook?.secret),
        hasSecret: Boolean(cfg.platforms.webhook?.secret)
      },
      telegram: {
        enabled: cfg.platforms.telegram?.enabled || false,
        name: cfg.platforms.telegram?.name,
        botTokenMasked: maskSecret(cfg.platforms.telegram?.botToken),
        hasBotToken: Boolean(cfg.platforms.telegram?.botToken),
        chatId: cfg.platforms.telegram?.chatId || ''
      },
      facebook: {
        enabled: cfg.platforms.facebook?.enabled || false,
        name: cfg.platforms.facebook?.name,
        pageId: cfg.platforms.facebook?.pageId || '',
        hasToken: Boolean(cfg.platforms.facebook?.pageAccessToken),
        tokenMasked: maskSecret(cfg.platforms.facebook?.pageAccessToken)
      },
      instagram: {
        enabled: cfg.platforms.instagram?.enabled || false,
        name: cfg.platforms.instagram?.name,
        igUserId: cfg.platforms.instagram?.igUserId || '',
        hasToken: Boolean(cfg.platforms.instagram?.accessToken),
        tokenMasked: maskSecret(cfg.platforms.instagram?.accessToken)
      }
    },
    logs: (cfg.logs || []).slice(0, 30)
  };
}

/**
 * Simpan konfigurasi social share baru
 */
export function saveSocialShareConfig(newConfig = {}) {
  try {
    let fullSecureConfig = {};
    if (fs.existsSync(secureConfigPath)) {
      fullSecureConfig = JSON.parse(fs.readFileSync(secureConfigPath, 'utf8'));
    }

    const current = getSocialShareConfig();

    // Preserve existing secrets if new ones are not provided or kept as masked
    const updated = {
      enabled: Boolean(newConfig.enabled),
      autoPostOnPublish: newConfig.autoPostOnPublish !== undefined ? Boolean(newConfig.autoPostOnPublish) : current.autoPostOnPublish,
      siteUrl: (newConfig.siteUrl || current.siteUrl || 'https://walubi.or.id').trim().replace(/\/$/, ''),
      platforms: {
        webhook: {
          ...current.platforms.webhook,
          enabled: Boolean(newConfig.platforms?.webhook?.enabled),
          url: (newConfig.platforms?.webhook?.url !== undefined ? newConfig.platforms.webhook.url : current.platforms.webhook.url).trim(),
          secret: newConfig.platforms?.webhook?.secret && !newConfig.platforms.webhook.secret.includes('...')
            ? newConfig.platforms.webhook.secret.trim()
            : current.platforms.webhook.secret
        },
        telegram: {
          ...current.platforms.telegram,
          enabled: Boolean(newConfig.platforms?.telegram?.enabled),
          chatId: (newConfig.platforms?.telegram?.chatId !== undefined ? newConfig.platforms.telegram.chatId : current.platforms.telegram.chatId).trim(),
          botToken: newConfig.platforms?.telegram?.botToken && !newConfig.platforms.telegram.botToken.includes('...')
            ? newConfig.platforms.telegram.botToken.trim()
            : current.platforms.telegram.botToken
        },
        facebook: {
          ...current.platforms.facebook,
          enabled: Boolean(newConfig.platforms?.facebook?.enabled),
          pageId: (newConfig.platforms?.facebook?.pageId !== undefined ? newConfig.platforms.facebook.pageId : current.platforms.facebook.pageId).trim(),
          pageAccessToken: newConfig.platforms?.facebook?.pageAccessToken && !newConfig.platforms.facebook.pageAccessToken.includes('...')
            ? newConfig.platforms.facebook.pageAccessToken.trim()
            : current.platforms.facebook.pageAccessToken
        },
        instagram: {
          ...current.platforms.instagram,
          enabled: Boolean(newConfig.platforms?.instagram?.enabled),
          igUserId: (newConfig.platforms?.instagram?.igUserId !== undefined ? newConfig.platforms.instagram.igUserId : current.platforms.instagram.igUserId).trim(),
          accessToken: newConfig.platforms?.instagram?.accessToken && !newConfig.platforms.instagram.accessToken.includes('...')
            ? newConfig.platforms.instagram.accessToken.trim()
            : current.platforms.instagram.accessToken
        }
      },
      logs: current.logs || []
    };

    fullSecureConfig.socialShare = updated;
    fs.writeFileSync(secureConfigPath, JSON.stringify(fullSecureConfig, null, 2), 'utf8');
    return { success: true, config: getMaskedSocialShareConfig() };
  } catch (err) {
    console.error('❌ Gagal menyimpan konfigurasi social share:', err);
    throw err;
  }
}

/**
 * Catat hasil siaran ke riwayat log (maksimal 50 log terakhir)
 */
function recordShareLog(entry) {
  try {
    const config = getSocialShareConfig();
    const logs = [entry, ...(config.logs || [])].slice(0, 50);
    config.logs = logs;

    let fullSecureConfig = {};
    if (fs.existsSync(secureConfigPath)) {
      fullSecureConfig = JSON.parse(fs.readFileSync(secureConfigPath, 'utf8'));
    }
    fullSecureConfig.socialShare = config;
    fs.writeFileSync(secureConfigPath, JSON.stringify(fullSecureConfig, null, 2), 'utf8');
  } catch (e) {
    console.warn('Gagal mencatat log social share:', e.message);
  }
}

/**
 * Memformat naskah postingan siap pakai untuk media sosial
 */
export function formatSocialPostPayload(article, siteUrl = 'https://walubi.or.id') {
  const id = article.id || 'warta';
  const title = (article.title || 'Warta DPP WALUBI').trim();
  const rawExcerpt = (article.excerpt || article.quote || '').replace(/<[^>]+>/g, '').trim();
  const summary = rawExcerpt ? (rawExcerpt.length > 280 ? `${rawExcerpt.slice(0, 277)}...` : rawExcerpt) : '';
  const url = `${siteUrl.replace(/\/$/, '')}/berita/${id}`;

  // Image URL
  let imageUrl = article.image || (Array.isArray(article.images) && article.images[0]) || '';
  if (imageUrl && !imageUrl.startsWith('http')) {
    imageUrl = `${siteUrl.replace(/\/$/, '')}${imageUrl.startsWith('/') ? '' : '/'}${imageUrl}`;
  }

  // Hashtags
  let tags = ['#WALUBI', '#UmatBuddha', '#WartaBuddhis', '#KerukunanBangsa', '#BuddhaDharma'];
  if (Array.isArray(article.hashtags) && article.hashtags.length > 0) {
    tags = article.hashtags.map(t => t.startsWith('#') ? t : `#${t}`);
  }
  const hashtagsString = tags.join(' ');

  // Full formatted caption
  const fullCaption = [
    `📰 ${title}`,
    '',
    summary ? `${summary}` : '',
    '',
    `🌐 Baca selengkapnya di Portal Resmi WALUBI:`,
    url,
    '',
    hashtagsString
  ].filter(Boolean).join('\n');

  return {
    id,
    title,
    summary,
    url,
    imageUrl,
    category: article.category || 'Warta Walubi',
    author: article.author || 'Dewan Pengurus Pusat WALUBI',
    hashtags: tags,
    hashtagsString,
    fullCaption
  };
}

/**
 * Dispatch posting ke Webhook (Make / n8n / Zapier)
 */
async function postToWebhook(webhookConfig, payload) {
  if (!webhookConfig?.enabled || !webhookConfig?.url) {
    return { skipped: true, reason: 'Webhook tidak diaktifkan atau URL kosong' };
  }

  const response = await fetch(webhookConfig.url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-WALUBI-Event': 'article.published',
      ...(webhookConfig.secret ? { 'X-WALUBI-Signature': webhookConfig.secret } : {})
    },
    body: JSON.stringify({
      event: 'article.published',
      timestamp: new Date().toISOString(),
      article: payload
    })
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Webhook error (${response.status}): ${text.slice(0, 200)}`);
  }

  return { success: true, message: `Webhook merespons dengan status ${response.status}` };
}

async function postJsonAndParse(url, bodyPayload, providerLabel) {
  const resp = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(bodyPayload)
  });
  if (!resp.ok) {
    const errData = await resp.json().catch(() => ({}));
    const detail = errData?.error?.message || errData?.description || `HTTP ${resp.status}`;
    throw new Error(`${providerLabel} error: ${detail}`);
  }
  return await resp.json();
}

/**
 * Dispatch posting ke Telegram Channel / Group
 */
async function postToTelegram(telegramConfig, payload) {
  if (!telegramConfig?.enabled || !telegramConfig?.botToken || !telegramConfig?.chatId) {
    return { skipped: true, reason: 'Telegram tidak diaktifkan atau token/chat ID belum lengkap' };
  }

  const botToken = telegramConfig.botToken.trim();
  const chatId = telegramConfig.chatId.trim();

  const captionHtml = `<b>📰 ${escapeHtml(payload.title)}</b>\n\n` +
    `${escapeHtml(payload.summary)}\n\n` +
    `🔗 <a href="${payload.url}">Baca Selengkapnya di Portal WALUBI</a>\n\n` +
    `<i>${escapeHtml(payload.hashtagsString)}</i>`;

  // Jika ada foto, kirim via sendPhoto
  if (payload.imageUrl && payload.imageUrl.startsWith('http')) {
    const photoUrl = `https://api.telegram.org/bot${botToken}/sendPhoto`;
    const resData = await postJsonAndParse(photoUrl, {
      chat_id: chatId,
      photo: payload.imageUrl,
      caption: captionHtml,
      parse_mode: 'HTML'
    }, 'Telegram');
    if (!resData.ok) {
      throw new Error(resData.description || 'Gagal mengirim foto ke Telegram');
    }
    return { success: true, message: 'Berhasil dikirim ke Telegram Channel (dengan foto)' };
  } else {
    // Fallback teks jika tidak ada foto
    const msgUrl = `https://api.telegram.org/bot${botToken}/sendMessage`;
    const resData = await postJsonAndParse(msgUrl, {
      chat_id: chatId,
      text: captionHtml,
      parse_mode: 'HTML',
      disable_web_page_preview: false
    }, 'Telegram');
    if (!resData.ok) {
      throw new Error(resData.description || 'Gagal mengirim teks ke Telegram');
    }
    return { success: true, message: 'Berhasil dikirim ke Telegram Channel (teks)' };
  }
}

/**
 * Dispatch posting ke Facebook Page via Meta Graph API
 */
async function postToFacebook(fbConfig, payload) {
  if (!fbConfig?.enabled || !fbConfig?.pageId || !fbConfig?.pageAccessToken) {
    return { skipped: true, reason: 'Facebook tidak diaktifkan atau Page ID/Token kosong' };
  }

  const pageId = fbConfig.pageId.trim();
  const token = fbConfig.pageAccessToken.trim();

  if (payload.imageUrl && payload.imageUrl.startsWith('http')) {
    // Post foto ke feed halaman
    const url = `https://graph.facebook.com/v19.0/${pageId}/photos`;
    const json = await postJsonAndParse(url, {
      url: payload.imageUrl,
      caption: payload.fullCaption,
      access_token: token
    }, 'Meta API');
    if (json.error) {
      throw new Error(`Meta API error: ${json.error.message}`);
    }
    return { success: true, message: `Berhasil diunggah ke Halaman Facebook (ID Post: ${json.id || json.post_id})` };
  } else {
    // Post feed tautan
    const url = `https://graph.facebook.com/v19.0/${pageId}/feed`;
    const json = await postJsonAndParse(url, {
      message: payload.fullCaption,
      link: payload.url,
      access_token: token
    }, 'Meta API');
    if (json.error) {
      throw new Error(`Meta API error: ${json.error.message}`);
    }
    return { success: true, message: `Berhasil diterbitkan di Halaman Facebook (ID: ${json.id})` };
  }
}

/**
 * Dispatch posting ke Instagram Business via Meta Graph API
 */
async function postToInstagram(igConfig, payload) {
  if (!igConfig?.enabled || !igConfig?.igUserId || !igConfig?.accessToken) {
    return { skipped: true, reason: 'Instagram tidak diaktifkan atau IG User ID/Token kosong' };
  }
  if (!payload.imageUrl || !payload.imageUrl.startsWith('http')) {
    return { skipped: true, reason: 'Instagram memerlukan foto beresolusi publik yang valid' };
  }

  const igUserId = igConfig.igUserId.trim();
  const token = igConfig.accessToken.trim();

  // Step 1: Create Container
  const createContainerUrl = `https://graph.facebook.com/v19.0/${igUserId}/media`;
  const containerJson = await postJsonAndParse(createContainerUrl, {
    image_url: payload.imageUrl,
    caption: payload.fullCaption,
    access_token: token
  }, 'IG Container');
  if (containerJson.error) {
    throw new Error(`IG Container error: ${containerJson.error.message}`);
  }
  const creationId = containerJson.id;

  // Step 2: Publish Container
  const publishUrl = `https://graph.facebook.com/v19.0/${igUserId}/media_publish`;
  const publishJson = await postJsonAndParse(publishUrl, {
    creation_id: creationId,
    access_token: token
  }, 'IG Publish');
  if (publishJson.error) {
    throw new Error(`IG Publish error: ${publishJson.error.message}`);
  }

  return { success: true, message: `Berhasil diterbitkan ke Instagram Feed (Media ID: ${publishJson.id})` };
}

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Eksekusi Penyiaran Artikel ke Seluruh Media Sosial Aktif
 */
export async function broadcastArticleToSocialMedia(article, { triggeredBy = 'system' } = {}) {
  const config = getSocialShareConfig();
  if (!config.enabled && triggeredBy !== 'manual') {
    return { skipped: true, reason: 'Sistem Auto-Social Share dinonaktifkan secara global' };
  }

  const payload = formatSocialPostPayload(article, config.siteUrl);
  const results = {};
  let anySuccess = false;

  // 1. Webhook (Make / n8n / Zapier)
  try {
    results.webhook = await postToWebhook(config.platforms.webhook, payload);
    if (results.webhook.success) anySuccess = true;
  } catch (err) {
    results.webhook = { success: false, error: err.message };
  }

  // 2. Telegram Channel
  try {
    results.telegram = await postToTelegram(config.platforms.telegram, payload);
    if (results.telegram.success) anySuccess = true;
  } catch (err) {
    results.telegram = { success: false, error: err.message };
  }

  // 3. Facebook Page
  try {
    results.facebook = await postToFacebook(config.platforms.facebook, payload);
    if (results.facebook.success) anySuccess = true;
  } catch (err) {
    results.facebook = { success: false, error: err.message };
  }

  // 4. Instagram Business
  try {
    results.instagram = await postToInstagram(config.platforms.instagram, payload);
    if (results.instagram.success) anySuccess = true;
  } catch (err) {
    results.instagram = { success: false, error: err.message };
  }

  // Rekam riwayat siaran
  const logEntry = {
    id: `share-${Date.now()}`,
    timestamp: new Date().toISOString(),
    articleId: article.id,
    articleTitle: payload.title,
    triggeredBy,
    results
  };
  recordShareLog(logEntry);

  return {
    success: anySuccess,
    results,
    logEntry
  };
}

/**
 * Uji Coba Pengiriman Pesan Dummy ke Platform Tertentu
 */
export async function testPlatformConnectivity(platformName, customConfig = {}) {
  const config = getSocialShareConfig();
  const testPayload = {
    id: 'test-ping',
    title: 'Uji Koneksi Sistem Auto-Post Portal WALUBI',
    summary: 'Pesan pengujian otomatis integrasi saluran media sosial resmi Dewan Pengurus Pusat Perwakilan Umat Buddha Indonesia (WALUBI).',
    url: config.siteUrl || 'https://walubi.or.id',
    imageUrl: 'https://walubi.or.id/logos/walubi-icon.png',
    hashtags: ['#WALUBI', '#UjiSistem'],
    hashtagsString: '#WALUBI #UjiSistem',
    fullCaption: '🔔 Uji Koneksi Sistem Auto-Post Portal WALUBI\n\nIntegrasi saluran media sosial resmi DPP WALUBI berhasil terhubung secara real-time.'
  };

  if (platformName === 'webhook') {
    const target = { ...config.platforms.webhook, ...customConfig };
    return await postToWebhook(target, testPayload);
  } else if (platformName === 'telegram') {
    const target = { ...config.platforms.telegram, ...customConfig };
    return await postToTelegram(target, testPayload);
  } else if (platformName === 'facebook') {
    const target = { ...config.platforms.facebook, ...customConfig };
    return await postToFacebook(target, testPayload);
  } else if (platformName === 'instagram') {
    const target = { ...config.platforms.instagram, ...customConfig };
    return await postToInstagram(target, testPayload);
  }

  throw new Error(`Platform '${platformName}' tidak dikenali.`);
}
