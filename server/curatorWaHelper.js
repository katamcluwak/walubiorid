import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const SECURE_CONFIG_PATH = path.join(__dirname, 'data', 'secure_config.json');

/**
 * Membersihkan dan menstandarisasi nomor WhatsApp ke format internasional 62xxx
 * Menangani kasus nomor lokal, nomor dengan awalan 0, atau +620...
 */
export function cleanWaNumber(rawPhone) {
  let num = String(rawPhone || '').replace(/[^0-9]/g, '');
  if (num.startsWith('620')) {
    num = '62' + num.slice(3);
  } else if (num.startsWith('0')) {
    num = '62' + num.slice(1);
  } else if (!num.startsWith('62') && num.length > 5) {
    num = '62' + num;
  }
  return num;
}

export const DEFAULT_CURATOR_RECIPIENTS = [
  {
    id: 'curator-rusidi',
    name: 'Rusidi',
    phone: '+620818787372',
    cleanPhone: '62818787372',
    role: 'Dewan Redaksi',
    active: true
  },
  {
    id: 'curator-yoga',
    name: 'Yoga',
    phone: '+6285719447776',
    cleanPhone: '6285719447776',
    role: 'Kurator Warta',
    active: true
  },
  {
    id: 'curator-dwipo',
    name: 'Dwipo',
    phone: '+6285331383980',
    cleanPhone: '6285331383980',
    role: 'Redaksi Konten',
    active: true
  }
];

export const DEFAULT_MESSAGE_TEMPLATE = `🔔 *Pemberitahuan Pratayang Berita (Perlu Kurasi Admin)*

Halo Bpk/Ibu *{curator_name}*,

Terdapat usulan draf warta kegiatan kebajikan umat Buddha dari *Kontributor Berita* yang memerlukan kurasi dan persetujuan redaksi sebelum tayang:

📰 *Judul:* {title}
✍️ *Pengusul / Kontributor:* {author}
📅 *Waktu Pengusulan:* {date}
🌐 *Kategori:* {category}
🔗 *Link Pratayang:* {preview_url}

Silakan tinjau dan lakukan kurasi pada Panel Admin Portal DPP WALUBI.
Terima kasih.`;

/**
 * Mengambil konfigurasi penerima notifikasi WhatsApp kurasi
 */
export function getCuratorWaConfig() {
  let secureConfig = {};
  try {
    if (fs.existsSync(SECURE_CONFIG_PATH)) {
      secureConfig = JSON.parse(fs.readFileSync(SECURE_CONFIG_PATH, 'utf8'));
    }
  } catch (e) {
    console.warn('[Curator WA] Gagal membaca secure_config:', e.message);
  }

  const waCfg = secureConfig.curatorWhatsAppNotification || {};

  return {
    enabled: waCfg.enabled !== false,
    autoNotifyOnDraft: waCfg.autoNotifyOnDraft !== false,
    recipients: Array.isArray(waCfg.recipients) && waCfg.recipients.length > 0
      ? waCfg.recipients.map(r => ({
          ...r,
          cleanPhone: cleanWaNumber(r.phone)
        }))
      : DEFAULT_CURATOR_RECIPIENTS,
    messageTemplate: waCfg.messageTemplate || DEFAULT_MESSAGE_TEMPLATE
  };
}

/**
 * Menyimpan konfigurasi penerima notifikasi WhatsApp kurasi
 */
export function saveCuratorWaConfig(newConfig) {
  let secureConfig = {};
  try {
    if (fs.existsSync(SECURE_CONFIG_PATH)) {
      secureConfig = JSON.parse(fs.readFileSync(SECURE_CONFIG_PATH, 'utf8'));
    }
  } catch (e) {}

  const current = secureConfig.curatorWhatsAppNotification || {};
  const recipients = Array.isArray(newConfig.recipients)
    ? newConfig.recipients.map(r => ({
        id: r.id || `curator-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        name: (r.name || '').trim() || 'Kurator',
        phone: (r.phone || '').trim(),
        cleanPhone: cleanWaNumber(r.phone),
        role: (r.role || 'Redaksi').trim(),
        active: r.active !== false
      }))
    : (current.recipients || DEFAULT_CURATOR_RECIPIENTS);

  secureConfig.curatorWhatsAppNotification = {
    ...current,
    enabled: newConfig.enabled !== undefined ? Boolean(newConfig.enabled) : current.enabled !== false,
    autoNotifyOnDraft: newConfig.autoNotifyOnDraft !== undefined ? Boolean(newConfig.autoNotifyOnDraft) : current.autoNotifyOnDraft !== false,
    recipients,
    messageTemplate: (newConfig.messageTemplate || current.messageTemplate || DEFAULT_MESSAGE_TEMPLATE).trim(),
    updatedAt: new Date().toISOString()
  };

  fs.writeFileSync(SECURE_CONFIG_PATH, JSON.stringify(secureConfig, null, 2), 'utf8');
  return getCuratorWaConfig();
}

/**
 * Membentuk teks pesan WhatsApp terisi data artikel
 */
export function buildCuratorWaMessage({ curatorName = '', article = {}, customTemplate = '', baseUrl = 'https://walubi.or.id' }) {
  const template = customTemplate || DEFAULT_MESSAGE_TEMPLATE;
  const title = article.title || 'Draf Berita Baru';
  const author = article.author || 'Kontributor Berita';
  const date = article.date || new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  const category = article.category || 'Warta Nasional';
  const previewUrl = article.previewUrl || `${baseUrl}/admin?tab=berita&preview=${article.id || ''}`;

  return template
    .replace(/{curator_name}/g, curatorName || 'Kurator Redaksi')
    .replace(/{title}/g, title)
    .replace(/{author}/g, author)
    .replace(/{date}/g, date)
    .replace(/{category}/g, category)
    .replace(/{preview_url}/g, previewUrl);
}
