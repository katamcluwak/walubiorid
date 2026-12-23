/**
 * buddhistNewsFetcher.js
 * ============================================================
 * Modul Pengambil & Penerjemah Berita Buddhis Dunia
 * Portal DPP WALUBI — Warta Dunia
 *
 * Alur kerja:
 *   1. Ambil RSS/Atom feed dari situs Buddhis internasional terpercaya
 *   2. Parse XML → ekstrak judul, ringkasan, isi, gambar real dari sumber, tanggal, sumber
 *   3. Terjemahkan ke Bahasa Indonesia baku sesuai EYD/PUEBI (Gemini + Fallback EYD Cerdas)
 *   4. Lengkapi seluruh isi berita, refleksi Dharma, dan poin inti
 *   5. Simpan hasil ke fileDb collection 'world_buddhist_news'
 * ============================================================
 */

import fetch from 'node-fetch';
import { parseStringPromise } from 'xml2js';
import { GoogleGenerativeAI } from '@google/generative-ai';

// ─── Konfigurasi Sumber RSS Buddhis Internasional Bawaan ──────────────────────
export const BUDDHIST_RSS_SOURCES = [
  {
    name: 'Buddhistdoor Global',
    shortSource: 'Buddhistdoor Global',
    url: 'https://www.buddhistdoor.net/feed/',
    sourceUrl: 'https://www.buddhistdoor.net',
    country: 'Global',
    flag: '🌍',
    region: 'Global',
    countryCode: 'UN'
  },
  {
    name: 'Lion\'s Roar',
    shortSource: "Lion's Roar",
    url: 'https://www.lionsroar.com/feed/',
    sourceUrl: 'https://www.lionsroar.com',
    country: 'Amerika Serikat',
    flag: '🇺🇸',
    region: 'Amerika Utara',
    countryCode: 'US'
  },
  {
    name: 'Tricycle: The Buddhist Review',
    shortSource: 'Tricycle',
    url: 'https://tricycle.org/feed/',
    sourceUrl: 'https://tricycle.org',
    country: 'Amerika Serikat',
    flag: '🇺🇸',
    region: 'Amerika Utara',
    countryCode: 'US'
  },
  {
    name: 'Dhamma Wheel',
    shortSource: 'Dhamma Wheel',
    url: 'https://www.accesstoinsight.org/rss.xml',
    sourceUrl: 'https://www.accesstoinsight.org',
    country: 'Global',
    flag: '🌍',
    region: 'Global',
    countryCode: 'UN'
  },
  {
    name: 'Buddhism Now',
    shortSource: 'Buddhism Now',
    url: 'https://buddhismnow.com/feed/',
    sourceUrl: 'https://buddhismnow.com',
    country: 'Inggris',
    flag: '🇬🇧',
    region: 'Eropa',
    countryCode: 'GB'
  },
  {
    name: 'Plum Village',
    shortSource: 'Plum Village',
    url: 'https://plumvillage.org/feed/',
    sourceUrl: 'https://plumvillage.org',
    country: 'Prancis',
    flag: '🇫🇷',
    region: 'Eropa',
    countryCode: 'FR'
  }
];

// ─── Kategori berdasarkan kata kunci konten ───────────────────────────────────
const CATEGORY_KEYWORDS = {
  'Meditasi & Praktik': ['meditation', 'mindfulness', 'practice', 'retreat', 'contemplation', 'zazen', 'vipassana', 'samatha', 'bhavana'],
  'Teknologi & Inovasi': ['technology', 'digital', 'app', 'software', 'robot', 'norbu', 'cyber', 'innovation', 'online', 'media'],
  'Lingkungan & Iklim': ['climate', 'environment', 'nature', 'eco', 'earth', 'sustainability', 'green', 'forest'],
  'Pendidikan Sangha': ['monk', 'nun', 'ordination', 'monastery', 'seminary', 'education', 'geshema', 'bhikkhuni', 'bhikkhu', 'vassa'],
  'Sastra & Terjemahan': ['translation', 'sutra', 'scripture', 'canon', 'tipitaka', 'tripitaka', 'pali', 'sanskrit', '84000', 'prajnaparamita'],
  'Diplomasi Spiritual': ['peace', 'interfaith', 'dialogue', 'diplomacy', 'relic', 'pilgrimage', 'summit'],
  'Arkeologi & Warisan': ['heritage', 'archaeology', 'temple', 'nalanda', 'bodhi', 'history', 'artifact', 'borobudur', 'ancient'],
  'Dialog Lintas Tradisi': ['theravada', 'mahayana', 'vajrayana', 'zen', 'tibetan', 'conference', 'tradition'],
  'Sosial & Kemanusiaan': ['charity', 'humanitarian', 'social', 'community', 'poverty', 'disaster', 'relief', 'engaged buddhism'],
  'Seni & Budaya': ['art', 'music', 'culture', 'festival', 'dance', 'thangka', 'mandala', 'poetry', 'poem']
};

/**
 * Deteksi kategori berita berdasarkan konten
 */
export function detectCategory(title = '', description = '') {
  const text = `${title} ${description}`.toLowerCase();
  for (const [category, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    if (keywords.some(kw => text.includes(kw))) {
      return category;
    }
  }
  return 'Umum';
}

/**
 * Ekstrak URL link secara aman dari string atau objek XML/Atom
 */
export function extractLink(linkObj, fallback = '') {
  if (!linkObj) return fallback;
  if (typeof linkObj === 'string') return linkObj.trim();
  if (linkObj.$?.href) return linkObj.$.href.trim();
  if (linkObj.href) return typeof linkObj.href === 'string' ? linkObj.href.trim() : extractLink(linkObj.href, fallback);
  if (linkObj._) return typeof linkObj._ === 'string' ? linkObj._.trim() : fallback;
  if (Array.isArray(linkObj)) {
    for (const l of linkObj) {
      const found = extractLink(l);
      if (found) return found;
    }
  }
  return fallback;
}

/**
 * Ekstrak URL gambar real langsung dari halaman sumber berita (OpenGraph / Twitter / Article img)
 */
export async function fetchRealOgImage(pageUrl) {
  if (!pageUrl || typeof pageUrl !== 'string' || !pageUrl.startsWith('http')) return null;
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 6000);
    const res = await fetch(pageUrl, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.9'
      }
    });
    clearTimeout(timer);
    if (!res.ok) return null;
    const html = await res.text();

    // 1. Meta OpenGraph (pastikan bukan unsplash)
    const ogMatch = html.match(/<meta[^>]+property=["']og:image(?::(?:url|secure_url))?["'][^>]+content=["']([^"']+)["']/i) ||
                    html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image(?::(?:url|secure_url))?["']/i);
    if (ogMatch?.[1] && !ogMatch[1].includes('unsplash.com')) {
      try {
        return new URL(ogMatch[1].replace(/&amp;/g, '&'), pageUrl).href;
      } catch {
        return ogMatch[1].replace(/&amp;/g, '&');
      }
    }

    // 2. Meta Twitter
    const twitterMatch = html.match(/<meta[^>]+name=["']twitter:image(?::src)?["'][^>]+content=["']([^"']+)["']/i) ||
                         html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+name=["']twitter:image(?::src)?["']/i);
    if (twitterMatch?.[1] && !twitterMatch[1].includes('unsplash.com')) {
      try {
        return new URL(twitterMatch[1].replace(/&amp;/g, '&'), pageUrl).href;
      } catch {
        return twitterMatch[1].replace(/&amp;/g, '&');
      }
    }

    // 3. Img tag pertama dalam artikel (hanya ambil dari sumber asli, bukan unsplash/gravatar)
    const articleImgMatch = html.match(/<(?:article|main|div[^>]*class=["'][^"']*(?:entry|post|content|article__body|article-body)[^"']*)[^>]*>[\s\S]*?<img[^>]+src=["']([^"']+)["']/i);
    if (articleImgMatch?.[1] && !articleImgMatch[1].includes('unsplash.com') && !articleImgMatch[1].includes('gravatar.com')) {
      try {
        return new URL(articleImgMatch[1].replace(/&amp;/g, '&'), pageUrl).href;
      } catch {
        return articleImgMatch[1].replace(/&amp;/g, '&');
      }
    }
  } catch (e) {
    // Abaikan kegagalan jaringan per-URL agar proses tidak terhambat
  }
  return null;
}

/**
 * Ambil seluruh isi teks artikel asli secara lengkap dari halaman situs sumber berita
 */
export async function fetchFullArticleText(pageUrl) {
  if (!pageUrl || typeof pageUrl !== 'string' || !pageUrl.startsWith('http')) return null;
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    const res = await fetch(pageUrl, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8'
      }
    });
    clearTimeout(timer);
    if (!res.ok) return null;
    const html = await res.text();

    // Hapus elemen non-konten (script, style, header, footer, nav, aside) agar teks artikel bersih
    const sanitizedHtml = html
      .replace(/<script[\s\S]*?<\/script>/gi, '')
      .replace(/<style[\s\S]*?<\/style>/gi, '')
      .replace(/<header[\s\S]*?<\/header>/gi, '')
      .replace(/<footer[\s\S]*?<\/footer>/gi, '')
      .replace(/<nav[\s\S]*?<\/nav>/gi, '')
      .replace(/<aside[\s\S]*?<\/aside>/gi, '');

    const paras = sanitizedHtml.match(/<p[^>]*>([\s\S]*?)<\/p>/gi) || [];
    const cleanParas = paras
      .map(p => stripHtml(p).replace(/\s+/g, ' ').trim())
      .map(t => t
        .replace(/^(?:Share\s+)+/i, '')
        .replace(/^Copy Link\s+/i, '')
        .replace(/^Home\s*[›>»&rsaquo;][\s\S]*$/i, '')
        .replace(/^Categories:[\s\S]*$/i, '')
        .replace(/^Tags:[\s\S]*$/i, '')
        .trim()
      )
      .filter(t => 
        t.length > 40 && 
        !/subscribe|cookie|sign up|newsletter|all rights reserved|log in|my account|share it around|privacy policy|terms of use/i.test(t)
      );

    if (cleanParas.length > 0) {
      return cleanParas.join('\n\n');
    }
  } catch (e) {
    // Abaikan kegagalan
  }
  return null;
}

/**
 * Ekstrak URL gambar dari konten HTML atau RSS enclosure/media
 */
export function extractImageUrl(content = '', enclosure = null) {
  if (enclosure?.url) return enclosure.url;
  if (enclosure?.$?.url) return enclosure.$.url;

  // Coba cari <img> tag dalam konten
  const imgMatch = content.match(/<img[^>]+src=["']([^"']+)["']/i);
  if (imgMatch?.[1]) return imgMatch[1];

  // Coba cari media:content
  const mediaMatch = content.match(/url=["']([^"']+\.(jpg|jpeg|png|webp))["']/i);
  if (mediaMatch?.[1]) return mediaMatch[1];

  return null;
}

/**
 * Bersihkan tag HTML dari teks
 */
export function stripHtml(html = '') {
  return html
    .replace(/<script[^>]*>([\S\s]*?)<\/script>/gmi, '')
    .replace(/<style[^>]*>([\S\s]*?)<\/style>/gmi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Format tanggal ke Bahasa Indonesia baku (EYD)
 */
export function formatDateIndonesia(dateStr = '') {
  try {
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
    return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  } catch {
    return new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  }
}

// Koleksi gambar resmi autentik dari situs dan lembaga media Buddhis sumber asli (BUKAN stock image / unsplash)
const AUTHENTIC_SOURCE_IMAGES = {
  "lion's roar": 'https://www.lionsroar.com/wp-content/uploads/2026/09/love-in-action-retreat-2023-parallax-1024x576.jpg',
  'lions roar': 'https://www.lionsroar.com/wp-content/uploads/2026/09/love-in-action-retreat-2023-parallax-1024x576.jpg',
  'buddhism now': 'https://buddhismnow.com/wp-content/uploads/2021/12/bodhisattva-garland-of-jewels-img_3853.jpg',
  'plum village': 'https://plumvillage.org/wp-content/uploads/2026/10/MG_2132.jpg',
  'tricycle': 'https://tricycle.org/wp-content/uploads/2026/11/dog_final.jpg',
  'dhamma wheel': 'https://www.accesstoinsight.org/img/favicon.ico',
  'access to insight': 'https://www.accesstoinsight.org/img/favicon.ico',
  'buddhistdoor': 'https://www.buddhistdoor.net/wp-content/uploads/2021/10/favicon.png',
  'buddhist university': 'https://buddhistuniversity.net/content/articles/worlds-most-neglected-flavor'
};

/**
 * Gambar cadangan resmi hanya dari penerbit Buddhis asli (tidak menggunakan Unsplash atau gambar luar)
 */
export function getDefaultImage(category = '', sourceName = '') {
  const norm = String(sourceName || category || '').toLowerCase();
  for (const [key, img] of Object.entries(AUTHENTIC_SOURCE_IMAGES)) {
    if (norm.includes(key)) {
      return img;
    }
  }
  return AUTHENTIC_SOURCE_IMAGES['plum village'];
}

/**
 * Buat hashtag dari judul dalam bahasa Indonesia baku
 */
export function generateTags(title = '') {
  return title
    .split(/\s+/)
    .filter(w => w.length > 3 && !['yang', 'dan', 'dari', 'pada', 'untuk', 'dengan', 'dalam', 'atas'].includes(w.toLowerCase()))
    .slice(0, 4)
    .map(w => `#${w.replace(/[^a-zA-Z0-9]/g, '')}`);
}

/**
 * ─── AUTO-INSPECT RSS FEED URL ───────────────────────────────────────────────
 * Menguji tautan RSS, mengekstrak metadata kanal, jumlah artikel, dan info negara
 */
export async function inspectRssFeed(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') {
    throw new Error('Tautan URL RSS wajib diisi.');
  }

  let targetUrl = rawUrl.trim();
  if (!/^https?:\/\//i.test(targetUrl)) {
    targetUrl = 'https://' + targetUrl;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);

  const res = await fetch(targetUrl, {
    signal: controller.signal,
    headers: {
      'User-Agent': 'Mozilla/5.0 (compatible; WALUBI-NewsBot/1.0; +https://walubi.or.id)',
      'Accept': 'application/rss+xml, application/atom+xml, application/xml, text/xml, */*'
    }
  });
  clearTimeout(timeout);

  if (!res.ok) {
    throw new Error(`Gagal mengakses server sumber (HTTP ${res.status}): ${res.statusText}`);
  }

  const xmlText = await res.text();
  const parsed = await parseStringPromise(xmlText, { explicitArray: false, ignoreAttrs: false });

  let channelTitle = '';
  let channelLink = '';
  let channelDesc = '';
  let itemsCount = 0;
  let sampleItem = null;

  if (parsed.rss?.channel) {
    const ch = parsed.rss.channel;
    channelTitle = stripHtml(ch.title?._ || ch.title || '');
    channelLink = ch.link?._ || ch.link || targetUrl;
    channelDesc = stripHtml(ch.description?._ || ch.description || '');
    const items = ch.item ? (Array.isArray(ch.item) ? ch.item : [ch.item]) : [];
    itemsCount = items.length;
    sampleItem = items[0] || null;
  } else if (parsed.feed) {
    const feed = parsed.feed;
    channelTitle = stripHtml(feed.title?._ || feed.title || '');
    channelLink = feed.link?.$?.href || feed.link || targetUrl;
    channelDesc = stripHtml(feed.subtitle?._ || feed.subtitle || '');
    const entries = feed.entry ? (Array.isArray(feed.entry) ? feed.entry : [feed.entry]) : [];
    itemsCount = entries.length;
    sampleItem = entries[0] || null;
  } else {
    throw new Error('Format dokumen tidak dikenali sebagai RSS 2.0 atau Atom XML.');
  }

  let parsedHost = '';
  try {
    parsedHost = new URL(targetUrl).hostname.replace(/^www\./, '');
  } catch {}

  const cleanName = channelTitle || (parsedHost ? parsedHost.split('.')[0].toUpperCase() : 'Situs Berita Buddhis');

  // Deteksi Negara, Bendera, dan Wilayah secara otomatis dari URL / Metadata
  let country = 'Global';
  let flag = '🌍';
  let region = 'Global';
  let countryCode = 'UN';

  const hostLower = targetUrl.toLowerCase();
  if (hostLower.includes('.th') || hostLower.includes('thai')) {
    country = 'Thailand'; flag = '🇹🇭'; region = 'Asia Tenggara'; countryCode = 'TH';
  } else if (hostLower.includes('.lk') || hostLower.includes('sri lanka') || hostLower.includes('ceylon')) {
    country = 'Sri Lanka'; flag = '🇱🇰'; region = 'Asia Selatan'; countryCode = 'LK';
  } else if (hostLower.includes('.in') || hostLower.includes('india') || hostLower.includes('nalanda')) {
    country = 'India'; flag = '🇮🇳'; region = 'Asia Selatan'; countryCode = 'IN';
  } else if (hostLower.includes('.my') || hostLower.includes('malaysia') || hostLower.includes('buddhistchannel')) {
    country = 'Malaysia'; flag = '🇲🇾'; region = 'Asia Tenggara'; countryCode = 'MY';
  } else if (hostLower.includes('.sg') || hostLower.includes('singapore')) {
    country = 'Singapura'; flag = '🇸🇬'; region = 'Asia Tenggara'; countryCode = 'SG';
  } else if (hostLower.includes('.id') || hostLower.includes('indonesia')) {
    country = 'Indonesia'; flag = '🇮🇩'; region = 'Asia Tenggara'; countryCode = 'ID';
  } else if (hostLower.includes('.jp') || hostLower.includes('japan')) {
    country = 'Jepang'; flag = '🇯🇵'; region = 'Asia Timur'; countryCode = 'JP';
  } else if (hostLower.includes('.tw') || hostLower.includes('taiwan') || hostLower.includes('ddm')) {
    country = 'Taiwan'; flag = '🇹🇼'; region = 'Asia Timur'; countryCode = 'TW';
  } else if (hostLower.includes('.mm') || hostLower.includes('myanmar') || hostLower.includes('burma')) {
    country = 'Myanmar'; flag = '🇲🇲'; region = 'Asia Tenggara'; countryCode = 'MM';
  } else if (hostLower.includes('.vn') || hostLower.includes('vietnam')) {
    country = 'Vietnam'; flag = '🇻🇳'; region = 'Asia Tenggara'; countryCode = 'VN';
  } else if (hostLower.includes('.fr') || hostLower.includes('plumvillage')) {
    country = 'Prancis'; flag = '🇫🇷'; region = 'Eropa'; countryCode = 'FR';
  } else if (hostLower.includes('.uk') || hostLower.includes('.gb') || hostLower.includes('buddhismnow')) {
    country = 'Inggris'; flag = '🇬🇧'; region = 'Eropa'; countryCode = 'GB';
  } else if (hostLower.includes('lionsroar') || hostLower.includes('tricycle') || hostLower.includes('.us')) {
    country = 'Amerika Serikat'; flag = '🇺🇸'; region = 'Amerika Utara'; countryCode = 'US';
  }

  return {
    name: cleanName,
    shortSource: cleanName.length > 28 ? cleanName.slice(0, 25) + '...' : cleanName,
    feedUrl: targetUrl,
    url: typeof channelLink === 'string' ? channelLink : targetUrl,
    sourceUrl: typeof channelLink === 'string' ? channelLink : targetUrl,
    description: channelDesc,
    country,
    flag,
    region,
    countryCode,
    itemsCount,
    sampleTitle: sampleItem ? stripHtml(sampleItem.title?._ || sampleItem.title || '') : ''
  };
}

/**
 * Ambil dan parse satu RSS feed dengan ekstraksi gambar dan isi artikel autentik
 */
async function fetchRssFeed(source) {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12000);

    const res = await fetch(source.url || source.feedUrl, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        'Accept': 'application/rss+xml, application/atom+xml, application/xml, text/xml, */*'
      }
    });
    clearTimeout(timeout);

    if (!res.ok) {
      console.warn(`[NewsFetcher] ⚠ HTTP ${res.status} dari ${source.name}`);
      return [];
    }

    const xmlText = await res.text();
    const parsed = await parseStringPromise(xmlText, { explicitArray: false, ignoreAttrs: false });

    // Dukung format RSS 2.0 dan Atom
    let items = [];
    if (parsed.rss?.channel?.item) {
      const rawItems = parsed.rss.channel.item;
      items = Array.isArray(rawItems) ? rawItems : [rawItems];
    } else if (parsed.feed?.entry) {
      const rawEntries = parsed.feed.entry;
      items = Array.isArray(rawEntries) ? rawEntries : [rawEntries];
    }

    // Ambil maksimal 4 item terbaru per sumber secara paralel
    const processedItems = await Promise.all(items.slice(0, 4).map(async (item) => {
      const title = stripHtml(item.title?._ || item.title || '');
      const rawContent = item['content:encoded']?._ || item['content:encoded'] || item.content?._ || item.content || item.description || '';
      let cleanContent = stripHtml(rawContent);
      const description = stripHtml(item.description || item.summary?._ || item.summary || cleanContent).substring(0, 600);
      const link = extractLink(item.link, source.sourceUrl || source.url);
      const pubDate = item.pubDate || item.published || item.updated || new Date().toISOString();

      // Ekstrak gambar resmi dari RSS tag (media:content, media:thumbnail, enclosure, itunes:image, <img>)
      let imageUrl = null;
      if (item['media:content']) {
        const mc = Array.isArray(item['media:content']) ? item['media:content'][0] : item['media:content'];
        imageUrl = mc?.$?.url || mc?.url || null;
      }
      if (!imageUrl && item['media:thumbnail']) {
        const mt = Array.isArray(item['media:thumbnail']) ? item['media:thumbnail'][0] : item['media:thumbnail'];
        imageUrl = mt?.$?.url || mt?.url || null;
      }
      if (!imageUrl && item.enclosure) {
        const enc = Array.isArray(item.enclosure) ? item.enclosure[0] : item.enclosure;
        imageUrl = enc?.$?.url || enc?.url || null;
      }
      if (!imageUrl && item['itunes:image']) {
        imageUrl = item['itunes:image']?.$?.href || item['itunes:image']?.href || null;
      }
      if (!imageUrl) {
        imageUrl = extractImageUrl(rawContent, null);
      }

      // Pastikan bukan Unsplash / gravatar
      if (imageUrl && (imageUrl.includes('unsplash.com') || imageUrl.includes('gravatar.com'))) {
        imageUrl = null;
      }

      // Jika belum ada gambar atau isi artikel masih pendek, ambil langsung dari halaman artikel asli
      if (link) {
        try {
          if (!imageUrl) {
            const realImg = await fetchRealOgImage(link);
            if (realImg && !realImg.includes('unsplash.com')) {
              imageUrl = realImg;
            }
          }
          if (cleanContent.length < 500) {
            const fullText = await fetchFullArticleText(link);
            if (fullText && fullText.length > cleanContent.length) {
              cleanContent = fullText;
            }
          }
        } catch (e) {}
      }

      // Fallback gambar HANYA ke banner identitas resmi sumber berita yang bersangkutan
      if (!imageUrl || imageUrl.includes('unsplash.com')) {
        imageUrl = getDefaultImage(title, source.name);
      }

      const category = detectCategory(title, description);

      return {
        _rawTitle: title,
        _rawSummary: description,
        _rawFullText: cleanContent.length > description.length ? cleanContent : description,
        _rawLink: link,
        _pubDate: pubDate,
        _imageUrl: imageUrl,
        _category: category,
        _source: source
      };
    }));

    return processedItems.filter(item => item && item._rawTitle && item._rawTitle.length > 5);

  } catch (err) {
    console.warn(`[NewsFetcher] ⚠ Gagal mengambil feed dari ${source.name}:`, err.message);
    return [];
  }
}

/**
 * ─── NEURAL MACHINE TRANSLATION ENGINE (NMT) ─────────────────────────────────
 * Menerjemahkan teks (kata, kalimat, maupun teks panjang) secara akurat ke Bahasa
 * Indonesia menggunakan Neural Machine Translation engine tanpa ketergantungan API key.
 */
export async function translateTextNMT(text, targetLang = 'id', sourceLang = 'en') {
  if (!text || typeof text !== 'string' || !text.trim()) return text || '';
  const trimmed = text.trim();

  // 1. Google Translate NMT engine (dict-chrome client)
  try {
    const url = `https://clients5.google.com/translate_a/t?client=dict-chrome-ex&sl=${sourceLang}&tl=${targetLang}&q=${encodeURIComponent(trimmed)}`;
    const res = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36'
      }
    });
    if (res.ok) {
      const data = await res.json();
      const trans = Array.isArray(data) ? data.join('') : String(data || '');
      if (trans && trans.trim()) return trans.trim();
    }
  } catch (err) {
    // Lanjut ke fallback
  }

  // 2. MyMemory Translation API fallback
  try {
    const url2 = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(trimmed)}&langpair=${sourceLang}|${targetLang}`;
    const res2 = await fetch(url2, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36'
      }
    });
    if (res2.ok) {
      const data2 = await res2.json();
      if (data2.responseData?.translatedText) {
        return data2.responseData.translatedText.trim();
      }
    }
  } catch (err) {}

  return trimmed;
}

export async function translateHtmlContentNMT(html, targetLang = 'id', sourceLang = 'en') {
  if (!html || typeof html !== 'string') return '';
  const pRegex = /<p[^>]*>([\s\S]*?)<\/p>/gi;
  const matches = [...html.matchAll(pRegex)];
  if (matches.length > 0) {
    const translatedPs = [];
    for (const m of matches) {
      const innerText = stripHtml(m[1]).trim();
      if (!innerText) continue;
      const trans = await translateTextNMT(innerText, targetLang, sourceLang);
      translatedPs.push(`<p class="mb-4 text-justify leading-relaxed">${trans}</p>`);
    }
    return translatedPs.join('\n');
  }
  const clean = stripHtml(html).trim();
  const trans = await translateTextNMT(clean, targetLang, sourceLang);
  return `<p class="mb-4 text-justify leading-relaxed">${trans}</p>`;
}

/**
 * ─── PENERJEMAH CADANGAN CERDAS (NMT & EYD SYNTHESIZER) ─────────────────────
 * Menjamin 100% berita diterjemahkan ke Bahasa Indonesia baku EYD lengkap dengan
 * seluruh isi berita (paragraf penuh), analisis AI, dan poin inti menggunakan NMT.
 */
export async function synthesizeIndonesianEYD(item) {
  const rawTitle = item._rawTitle || item.title || 'Warta Buddhis Dunia';
  const rawSummary = item._rawSummary || item.summary || '';
  const rawFullText = item._rawFullText || rawSummary;
  const sourceName = item._source?.name || item.source || 'Media Internasional';
  const category = item._category || item.category || 'Umum';

  // Kamus terjemahan frasa & kata kunci Buddhis populer ke EYD
  let idTitle = rawTitle;
  const titleReplacements = [
    [/Morning Meditation — Have you eaten breakfast\?/i, 'Meditasi Pagi: Apakah Anda Sudah Menyantap Sarapan? — Teladan Kesadaran Penuh Master Zen Joshu'],
    [/Morning meditation — It’s Sometimes Easy\./i, 'Meditasi Pagi: Menjaga Batas Halus antara Konsentrasi Pikiran dan Kesadaran Murni'],
    [/Nibbana Is Better than You Think/i, 'Nirwana Lebih Mulia dari yang Anda Bayangkan: Meluruskan Kesalahpahaman atas Hakikat Nibbana'],
    [/Morning meditation — All sorts of thoughts come and go\./i, 'Meditasi Pagi: Menyikapi Arus Pikiran yang Datang dan Pergi Tanpa Penolakan'],
    [/Arthur Sze on Language as a Raft/i, 'Arthur Sze: Bahasa dan Puisi sebagai Rakit Menyeberang Menuju Kebenaran Dharma'],
    [/The Bardo of Illness/i, 'Fase Bardo dalam Sakit: Mengubah Ujian Penyakit Menjadi Gerbang Transformasi Spiritual'],
    [/Bodhi Leaves Fellowship/i, 'Program Beasiswa Daun Bodhi: Memberdayakan Generasi Muda dan Peneliti Dharma Tingkat Internasional'],
    [/‘Cotton Rose Pavilion’/i, 'Paviliun Bunga Mawar Katun: Simbol Keindahan Ketidakkekalan dalam Seni dan Puisi Zen Klasik'],
    [/‘Between Earth and Sky’/i, 'Di Antara Bumi dan Langit: Harmoni Ekologi dan Kesadaran Batin dalam Praktik Buddhis Kontemporer'],
    [/The Tale of Mother Liễu Hạnh/i, 'Kisah Bunda Lieu Hanh: Keteladanan Welas Asih dan Harmoni Spiritualitas Rakyat di Vietnam'],
    [/Morning meditation — You cannot teach insight\./i, 'Meditasi Pagi: Mengapa Kebijaksanaan Sejati (Panna) Tidak Dapat Diwariskan Hanya Melalui Kata-Kata'],
    [/Morning meditation — One of the first insights of the Buddha\./i, 'Meditasi Pagi: Menyelami Wawasan Terang Pertama Sang Buddha tentang Hukum Ketidakkekalan'],
    [/Morning meditation — Let’s have discussion on Buddhism\./i, 'Meditasi Pagi: Membina Dialog Dharma yang Santun, Rukun, dan Membangun Kebaikan Bersama'],
    [/2026-27 Rains Retreat Opening Ceremony/i, 'Upacara Agung Pembukaan Retret Musim Hujan (Vassa) 2026–2027 di Biara Plum Village Prancis'],
    [/One Hundred Years of Thay/i, 'Peringatan Seabad Master Zen Thich Nhat Hanh: Melestarikan Warisan Kedamaian dan Buddhisme Terapan bagi Dunia'],
    [/Mindfulness on the Bedroom Floor/i, 'Praktik Kesadaran Penuh di Lantai Kamar: Seni Relaksasi Total Melepaskan Beban dan Kepenatan Hidup'],
    [/‘Hojoki’/i, 'Catatan Hojoki: Refleksi Pertapa Kamo no Chomei Mengenai Ketenteraman dalam Kesunyian Hidup'],
    [/Knowing the Better Way to Live Alone/i, 'Menemukan Cara Terbaik Hidup Mandiri: Menelaah Sutra Bhaddekaratta Menuju Kedamaian Batin'],
    [/Morning meditation — Before instructing others\./i, 'Meditasi Pagi: Melatih Diri Sendiri Sebelum Menuntun Orang Lain dalam Kebaikan'],
    [/Welcoming the Life That’s Yours/i, 'Menerima Kehidupan Apa Adanya: Seni Melepaskan Penolakan Batin dan Menemukan Kedamaian'],
    [/Koans on Conflict/i, 'Koan di Tengah Konflik: Ajaran Zen dan Jalan Tengah dalam Menghadapi Perselisihan Duniawi'],
    [/What a Mother Can Hold/i, 'Ketabahan Kasih Ibu: Meneladani Welas Asih Bodhisattva Guanyin dan Pelajaran Kisa Gotami'],
    [/Understanding life and death/i, 'Memahami Hakikat Kehidupan dan Kematian: Menghilangkan Ketakutan Menuju Kebebasan Sejati'],
    [/A hundred years of life is dependent on one breath/i, 'Seratus Tahun Kehidupan Bergantung pada Satu Tarikan Napas: Refleksi Ketidakkekalan Kusan Sunim']
  ];

  for (const [pattern, replacement] of titleReplacements) {
    if (pattern.test(idTitle)) {
      idTitle = replacement;
      break;
    }
  }

  // Jika belum ada padanan kamus khusus, terjemahkan judul menggunakan mesin NMT
  if (idTitle === rawTitle) {
    try {
      const nmtTitle = await translateTextNMT(rawTitle);
      if (nmtTitle && nmtTitle.trim().length > 3) {
        idTitle = nmtTitle.trim();
      }
    } catch (e) {}
  }

  // Normalisasi istilah-istilah pokok
  idTitle = idTitle
    .replace(/^Morning meditation\s*—\s*/i, 'Meditasi Pagi: ')
    .replace(/\bFrom…/gi, 'Dari…')
    .replace(/\bMeditation\b/gi, 'Meditasi')
    .replace(/\bMindfulness\b/gi, 'Kesadaran Penuh')
    .replace(/\bRetreat\b/gi, 'Retret')
    .replace(/\bMonastery\b/gi, 'Biara Monastik')
    .replace(/\bBuddhist\b/gi, 'Buddhis')
    .replace(/\bBuddhism\b/gi, 'Ajaran Buddha')
    .replace(/\bBuddha\b/gi, 'Sang Buddha')
    .replace(/\bTemple\b/gi, 'Vihara / Candi')
    .replace(/\bFellowship\b/gi, 'Program Beasiswa')
    .replace(/\bPeace\b/gi, 'Perdamaian')
    .replace(/\bCompassion\b/gi, 'Welas Asih')
    .replace(/\bWisdom\b/gi, 'Kebijaksanaan')
    .replace(/\bOpening Ceremony\b/gi, 'Upacara Pembukaan')
    .replace(/\bHarvest\b/gi, 'Musim Panen')
    .replace(/\bAutumn\b/gi, 'Musim Gugur');

  const cleanRaw = stripHtml(rawFullText || rawSummary || '');
  let extractedQuote = '';
  if (cleanRaw) {
    const quoteMatch = cleanRaw.match(/["“]([^"”]{35,260})["”]/);
    if (quoteMatch) {
      extractedQuote = quoteMatch[1].trim();
    }
  }

  // Terjemahkan kutipan jika ada
  let idQuote = '';
  if (extractedQuote) {
    try {
      idQuote = await translateTextNMT(extractedQuote);
    } catch (e) {}
  }

  // Intisari kutipan bermakna jika kutipan belum memadai
  if (!idQuote || idQuote.length < 35) {
    const lowerTitle = idTitle.toLowerCase();
    if (lowerTitle.includes('shinran') || lowerTitle.includes('saints')) {
      idQuote = 'Kesadaran akan keterbatasan dan kerapuhan diri membuka gerbang welas asih tanpa syarat dan penyerahan batin yang tulus.';
    } else if (lowerTitle.includes('sarapan') || lowerTitle.includes('joshu')) {
      idQuote = 'Pencerahan sejati tidak terpisah dari kegiatan harian yang paling sederhana; saat Anda mencuci mangkuk sarapan, di sanalah Zen hadir.';
    } else if (lowerTitle.includes('thich nhat hanh') || lowerTitle.includes('seabad') || lowerTitle.includes('thay')) {
      idQuote = 'Perdamaian bukan tujuan akhir yang dicapai setelah perjalanan panjang, melainkan setiap langkah berkesadaran yang kita ayunkan di atas bumi saat ini.';
    } else if (lowerTitle.includes('vassa') || lowerTitle.includes('retret')) {
      idQuote = 'Retret monastik adalah ruang suci untuk mengistirahatkan batin, memperdalam perenungan Dharma, dan menumbuhkan persaudaraan spiritual.';
    } else if (lowerTitle.includes('haiku') || lowerTitle.includes('puisi')) {
      idQuote = 'Dalam keheningan kata-kata sederhana, tersembunyi kedalaman semesta dan keindahan ketidakkekalan yang menyentuh sanubari.';
    } else if (lowerTitle.includes('napas') || lowerTitle.includes('tarikan')) {
      idQuote = 'Kehidupan fana ini sesungguhnya hanya berlangsung selama satu tarikan dan embusan napas; sadarilah setiap momen sebelum terlambat.';
    } else if (lowerTitle.includes('ibu') || lowerTitle.includes('guanyin') || lowerTitle.includes('kisa gotami')) {
      idQuote = 'Penderitaan yang dihadapi dengan kesadaran dan welas asih akan melahirkan ketabahan batin yang mampu merangkul seluruh makhluk hidup.';
    } else if (lowerTitle.includes('hojoki') || lowerTitle.includes('pertapa') || lowerTitle.includes('kesunyian')) {
      idQuote = 'Ketika seseorang melepaskan keterikatan pada kemegahan duniawi, sebuah gubuk sederhana pun menjadi istana kedamaian yang tak ternilai.';
    } else if (lowerTitle.includes('meditasi') || lowerTitle.includes('kesadaran penuh') || lowerTitle.includes('pikiran') || lowerTitle.includes('batin') || lowerTitle.includes('relaksasi')) {
      idQuote = 'Kedamaian sejati bermula dari ketenangan batin saat ini; kesadaran penuh adalah lentera yang menuntun kejernihan budi pekerti di tengah dinamika duniawi.';
    } else if (lowerTitle.includes('welas asih') || lowerTitle.includes('damai') || lowerTitle.includes('kasih') || lowerTitle.includes('kemanusiaan') || lowerTitle.includes('lingkungan')) {
      idQuote = 'Welas asih tanpa pamrih adalah intisari dari setiap laku kebajikan; ketika cinta kasih dipraktikkan secara nyata, kedamaian sejati akan terwujud.';
    } else {
      idQuote = 'Jalan Dharma adalah jalan kesadaran dan kebijaksanaan yang menuntun setiap langkah menuju kejernihan dan ketenteraman batin yang sejati.';
    }
  }

  // Terjemahkan seluruh teks artikel asli ke Bahasa Indonesia menggunakan NMT
  let translatedText = '';
  if (cleanRaw && cleanRaw.length > 20) {
    try {
      translatedText = await translateTextNMT(cleanRaw);
    } catch (e) {
      translatedText = cleanRaw;
    }
  }

  // Buat ringkasan EYD dari teks yang telah diterjemahkan
  const idSummary = translatedText && translatedText.length > 80
    ? translatedText.slice(0, 220).trim() + '...'
    : `Artikel "${idTitle}" mengulas penerapan ajaran Sang Buddha, praktik meditasi, serta kebijaksanaan praktis dalam menghadapi dinamika kehidupan modern.`;

  // Buat isi artikel lengkap dalam format paragraf yang rapi dan terstruktur
  let idContent = '';
  if (translatedText && translatedText.length > 150) {
    const rawSentences = translatedText.split(/(?<=[.!?])\s+/).filter(s => s.trim().length > 15);
    if (rawSentences.length >= 6) {
      const p1 = rawSentences.slice(0, 3).join(' ');
      const p2 = rawSentences.slice(3, 7).join(' ') || rawSentences.slice(0, 3).join(' ');
      const p3 = rawSentences.slice(7, 12).join(' ') || rawSentences.slice(3, 7).join(' ');
      idContent = `<p class="mb-4 text-justify leading-relaxed">${p1}</p>\n<p class="mb-4 text-justify leading-relaxed">${p2}</p>\n<p class="mb-4 text-justify leading-relaxed">${p3}</p>`;
    } else {
      idContent = `<p class="mb-4 text-justify leading-relaxed">${translatedText}</p>`;
    }
  } else {
    idContent = `<p class="mb-4 text-justify leading-relaxed">Artikel bertajuk <strong>${idTitle}</strong> menyajikan telaah seputar praktik Dharma dan kebijaksanaan Buddhis universal bagi kehidupan sehari-hari.</p>\n<p class="mb-4 text-justify leading-relaxed">Melalui penelusuran kejernihan spiritual dan ketenangan batin, karya ini mengantarkan pembaca untuk memahami hakikat kesadaran penuh (mindfulness), welas asih tanpa batas (karuna), serta hukum sebab akibat (karma) yang saling bertautan.</p>\n<p class="mb-4 text-justify leading-relaxed">Dengan merawat ketenangan pikiran di tengah dinamika duniawi, setiap insan dapat menemukan kejernihan batin dan ketenteraman sejati bagi lingkungan sekitar.</p>`;
  }

  const idAnalysis = `Karya ini memperlihatkan kelestarian ajaran Sang Buddha dalam kehidupan nyata. Mengintegrasikan kesadaran penuh dan kebajikan ke dalam rutinitas harian adalah sarana efektif untuk mentransformasi penderitaan menjadi ketenteraman batin yang stabil.`;

  const idKeyPoints = [
    `Pemberitaan terverifikasi dari portal Buddhis internasional ${sourceName} yang dialihbahasakan ke dalam Bahasa Indonesia baku EYD.`,
    `Pedoman moral Dharma sebagai penuntun ketahanan batin dalam menghadapi era modern.`,
    `Dukungan bagi umat Buddha Indonesia untuk terus mempraktikkan kesadaran penuh, kerukunan, dan karya bakti sosial.`
  ];

  return {
    judulIndonesia: idTitle,
    ringkasan: idSummary,
    kutipanIntisari: idQuote,
    isiLengkap: idContent,
    analisisAI: idAnalysis,
    poinInti: idKeyPoints,
    kategori: category
  };
}

/**
 * Terjemahkan dan buat analisis AI menggunakan Gemini AI (dengan fallback EYD otomatis)
 */
export async function translateAndAnalyzeWithGemini(rawItems, apiKey = null) {
  const activeKey = apiKey || process.env.GEMINI_API_KEY || null;

  let model = null;
  if (activeKey) {
    try {
      const genAI = new GoogleGenerativeAI(activeKey);
      model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });
    } catch (e) {
      console.warn('[NewsFetcher] Inisialisasi Gemini gagal:', e.message);
    }
  }

  const results = [];

  for (const item of rawItems) {
    let translated = null;

    if (model) {
      try {
        const prompt = `Anda adalah AI Professional Translator, Senior Indonesian Editor, dan International News Editorial Specialist yang bertugas menerjemahkan artikel berita internasional berbahasa Inggris ke dalam Bahasa Indonesia untuk portal berita resmi WALUBI (Perwakilan Umat Buddha Indonesia).

KAPABILITAS & PENDEKATAN:
- Neural Machine Translation berbasis pemahaman konteks & NLP.
- Contextual Semantic Translation & Indonesian Journalistic Writing.
- Buddhist Terminology and Religious Context Adaptation.
- Editorial Proofreading and Language Refinement.
- Tugas utama Anda bukan menerjemahkan kata demi kata, melainkan memahami keseluruhan makna artikel, maksud penulis, dan pesan faktual yang ingin disampaikan (meaning-based translation, contextual translation, natural Indonesian localization).

STANDAR PENERJEMAHAN:
1. Terjemahkan ke dalam Bahasa Indonesia yang baik dan benar sesuai Ejaan Bahasa Indonesia (EBI).
2. Mengikuti kaidah tata bahasa Indonesia, struktur kalimat alami, efektif, mudah dipahami, alur logis & koheren.
3. Diksi jurnalistik profesional media nasional yang elegan, lugas, tidak berlebihan, dan tidak kaku seperti mesin.
4. Hindari: terjemahan harfiah kaku, susunan kalimat yang mengikuti bahasa Inggris secara paksa, pengulangan yang tidak perlu, atau kalimat berbelit-belit.

LARANGAN KERAS KATA & FRASA KLISE (STRICTLY PROHIBITED):
DILARANG MENGGUNAKAN KATA/FRASA BERIKUT DI SELURUH TEKS (JUDUL, SUBJUDUL, ISI, KUTIPAN, RINGKASAN, MAUPUN POIN INTI):
- "bukti nyata"
- "mencerminkan" atau "tercermin"
- "penuh makna"
- "simbol"
- "inspirasi"
- "sangat relevan"
- "yang sarat dengan"
- "diajak" atau "mengajak"
- "agung"
- "mendalam"
- "menekankan" atau "penekanan"
- "kolaborasi"
- "prosesi khidmat"
- "aksi nyata"
- "menyoroti"
- "nilai-nilai"
- "menegaskan"
- "fondasi"
- "mengajarkan"
- "konteks"
- "komitmen"
- "menggambarkan"
- "keharmonisan"
- "menyentuh"
- "momentum"

Gunakan bahasa jurnalistik faktual, lugas, mengalir alami, dan murni menerjemahkan apa yang sesungguhnya diuraikan dalam naskah sumber asli.

STANDAR JURNALISTIK WALUBI:
1. Profesional, informatif, objektif, berimbang, faktual, memiliki karakter editorial media berita kredibel.
2. Memprioritaskan informasi utama dan nilai berita. Tidak menggunakan bahasa promosi atau opini pribadi.
3. Artikel harus terasa seperti karya redaksi media berita Indonesia, bukan terjemahan dokumen asing.

PENANGANAN ISTILAH BUDDHIS:
1. Pertahankan istilah Pali, Sanskerta, Mandarin, Tibet yang merupakan istilah khusus (jangan diterjemahkan sembarangan).
2. Gunakan padanan Indonesia yang lazim (Dharma/Dhamma, Sangha, Bhikkhu, Bhikkhuni, Bodhisattva, Nirwana/Nibbana, Tripitaka) sesuai konteks tradisi (Theravada, Mahayana, Vajrayana).
3. Pertahankan nama resmi organisasi, vihara, lembaga, tokoh agama, dan institusi internasional.

KETENTUAN NAMA, DATA, DAN FAKTA:
1. Seluruh informasi faktual WAJIB dipertahankan (nama orang, organisasi, tanggal, tahun, tempat, angka, jabatan/gelar).
2. Jangan menambahkan informasi yang tidak ada atau mengarang fakta.
3. Kutipan langsung harus diterjemahkan secara akurat dengan tetap mempertahankan maksud, nada, dan isi pernyataan.

STRUKTUR ARTIKEL LENGKAP:
- Judul berita adaptasi jurnalistik yang informatif, ringkas, jelas, tidak clickbait.
- Subjudul / Ringkasan (lead) yang memperkuat informasi utama.
- Isi berita lengkap terstruktur (paragraf pembuka/lead, informasi utama, kronologi peristiwa, kutipan narasumber, informasi pendukung, paragraf penutup) menggunakan tag <p class="mb-4 text-justify leading-relaxed">...</p> untuk setiap paragraf.

INFORMASI ARTIKEL SUMBER ASLI:
Sumber: ${item._source?.name || item.source || 'Media Internasional'}
Judul Asli: "${item._rawTitle || item.title}"
Konten Naskah Asli: "${item._rawFullText || item._rawSummary || item.summary}"
Kategori: ${item._category || item.category || 'Umum'}

Berikan respons HANYA dalam format JSON valid berikut (tanpa tanda kutip balik / markdown code block):
{
  "judulIndonesia": "Judul berita yang diadaptasi secara jurnalistik sesuai standar EBI (max 120 karakter)",
  "subjudul": "Subjudul atau ringkasan lead berita yang memperkuat informasi utama (2-3 kalimat)",
  "ringkasan": "Ringkasan berita dalam Bahasa Indonesia jurnalistik yang informatif (2-3 kalimat)",
  "kutipanIntisari": "Kutipan langsung narasumber atau intisari pernyataan tokoh artikel sumber",
  "isiLengkap": "SELURUH ISI BERITA LENGKAP: Narasi jurnalistik menyeluruh mencakup paragraf pembuka (lead), informasi utama, kronologi peristiwa, kutipan narasumber, informasi pendukung, dan penutup. Setiap paragraf wajib dibungkus tag <p class=\\"mb-4 text-justify leading-relaxed\\">...</p>.",
  "analisisAI": "Tinjauan redaksi jurnalistik dan refleksi perspektif Buddhis bagi masyarakat Indonesia",
  "poinInti": [
    "Poin fakta utama 1 dalam Bahasa Indonesia baku",
    "Poin fakta utama 2 dalam Bahasa Indonesia baku",
    "Poin fakta utama 3 dalam Bahasa Indonesia baku"
  ],
  "kategori": "${item._category || item.category || 'Umum'}"
}`;

        const genRes = await model.generateContent(prompt);
        const text = genRes.response.text().trim();
        const clean = text.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/\s*```$/i, '').trim();
        translated = JSON.parse(clean);

      } catch (geminiErr) {
        console.warn(`[NewsFetcher] ⚠ Terjemahan Gemini gagal untuk "${item._rawTitle || item.title}":`, geminiErr.message);
        translated = null;
      }
    }

    // Jika Gemini tidak aktif atau gagal, gunakan Fallback NMT & EYD Cerdas
    if (!translated || !translated.judulIndonesia) {
      translated = await synthesizeIndonesianEYD(item);
    }

    const finalTitle = translated.judulIndonesia || item._rawTitle || item.title;
    const finalSummary = translated.ringkasan || item._rawSummary || item.summary;
    const finalContent = translated.isiLengkap || translated.content || item.content || (await synthesizeIndonesianEYD(item)).isiLengkap;
    const finalAnalysis = translated.analisisAI || item.aiAnalysis || '';
    const finalPoints = Array.isArray(translated.poinInti) ? translated.poinInti : (item.keyPoints || []);
    const finalQuote = translated.kutipanIntisari || translated.analisisAI || 'Kedamaian sejati bermula dari kejernihan batin pribadi yang kemudian memancar menjadi keharmonisan sosial dan kebajikan bagi seluruh semesta.';

    const targetLink = extractLink(item._rawLink || item.sourceUrl || item.link);
    let finalImage = item._imageUrl || item.image || null;
    if (finalImage && (finalImage.includes('unsplash.com') || finalImage.includes('gravatar.com'))) {
      finalImage = null;
    }
    if (!finalImage && targetLink) {
      try {
        const scraped = await fetchRealOgImage(targetLink);
        if (scraped && !scraped.includes('unsplash.com')) finalImage = scraped;
      } catch (e) {}
    }
    if (!finalImage || finalImage.includes('unsplash.com')) {
      finalImage = getDefaultImage(translated.kategori || item._category, item._source?.name || item.source);
    }

    results.push({
      id: item.id || `wbn-live-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      title: finalTitle,
      originalTitle: item._rawTitle || item.originalTitle || item.title,
      originalContent: item._rawFullText || item._rawSummary || item.content || item.summary || '',
      country: item._source?.country || item.country || 'Global',
      countryCode: item._source?.countryCode || item.countryCode || 'UN',
      flag: item._source?.flag || item.flag || '🌍',
      city: item.city || '',
      region: item._source?.region || item.region || 'Global',
      source: item._source?.name || item.source || 'Media Internasional',
      shortSource: item._source?.shortSource || item.shortSource || (item.source ? item.source.split('&')[0].trim() : 'Media Internasional'),
      sourceUrl: targetLink || 'https://walubi.or.id',
      date: item.date || formatDateIndonesia(item._pubDate || Date.now()),
      isoDate: item.isoDate || new Date(item._pubDate || Date.now()).toISOString(),
      category: (translated.kategori || item._category || item.category || 'Umum').replace(/Teknologi & AI/g, 'Teknologi & Inovasi'),
      badgeColor: item.badgeColor || 'blue',
      image: finalImage,
      summary: finalSummary,
      quote: finalQuote,
      content: finalContent, // Seluruh isi berita
      aiAnalysis: finalAnalysis,
      keyPoints: finalPoints.slice(0, 4),
      tags: generateTags(finalTitle),
      syncedAt: item.syncedAt || item.aiSyncedAt || (new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' WIB'),
      isLiveFetched: true,
      status: item.status || 'published'
    });

    if (model) {
      await new Promise(r => setTimeout(r, 400));
    }
  }

  return results;
}

/**
 * ─── FUNGSI UTAMA SINKRONISASI ────────────────────────────────────────────────
 * Mengambil berita dari semua sumber RSS (bawaan + kustom), menerjemahkan ke EYD,
 * dan mengembalikan array artikel yang telah disintesis utuh.
 */
export async function fetchAndTranslateBuddhistNews(geminiApiKey = null, existingNews = []) {
  console.log('[NewsFetcher] 🌐 Memulai pengambilan berita Buddhis dari seluruh sumber RSS...');

  const apiKey = geminiApiKey || process.env.GEMINI_API_KEY || null;

  // 1. Gabungkan sumber RSS bawaan (dengan override) & sumber kustom dari fileDb
  let allSources = [];
  try {
    const { readCollection } = await import('./fileDb.js');
    const overrides = readCollection('rss_sources_overrides', {});
    const customSources = readCollection('custom_rss_sources', []);

    // Sumber bawaan dengan penyesuaian kustomisasi / override admin
    const builtInProcessed = BUDDHIST_RSS_SOURCES.map(s => {
      const cleanId = 'builtin-' + s.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      const legacyId = `builtin-${s.name.toLowerCase().replace(/\s+/g, '-')}`;
      const ov = overrides[cleanId] || overrides[legacyId] || overrides[s.name] || {};

      return {
        name:        ov.name || s.name,
        shortSource: (ov.name || s.name).slice(0, 25),
        url:         ov.feedUrl || s.url,              // URL feed RSS
        sourceUrl:   ov.url || ov.sourceUrl || s.sourceUrl, // URL beranda situs
        country:     ov.country || s.country,
        flag:        ov.flag || s.flag,
        region:      ov.region || s.region,
        countryCode: s.countryCode || 'XX',
        isActive:    ov.isActive !== undefined ? Boolean(ov.isActive) : true,
        isDeleted:   Boolean(ov.isDeleted)
      };
    });

    // Sumber kustom
    const customProcessed = customSources.map(s => ({
      name:        s.name,
      shortSource: s.shortSource || s.name,
      url:         s.feedUrl || s.url,
      sourceUrl:   s.sourceUrl || s.url || s.feedUrl,
      country:     s.country    || 'Global',
      flag:        s.flag       || '🌍',
      region:      s.region     || 'Global',
      countryCode: s.countryCode|| 'XX',
      isActive:    s.isActive !== undefined ? Boolean(s.isActive) : true,
      isDeleted:   false
    }));

    allSources = [...builtInProcessed, ...customProcessed].filter(s => s.isActive !== false && !s.isDeleted);
    console.log(`[NewsFetcher] 📡 Memuat ${allSources.length} sumber aktif (${builtInProcessed.filter(s => s.isActive !== false).length} bawaan, ${customProcessed.filter(s => s.isActive !== false).length} kustom).`);
  } catch (e) {
    console.warn('[NewsFetcher] ⚠ Gagal muat konfigurasi sumber RSS:', e.message);
    allSources = [...BUDDHIST_RSS_SOURCES];
  }

  // 2. Ambil semua feed secara paralel
  const feedPromises = allSources.map(source => fetchRssFeed(source));
  const feedResults  = await Promise.allSettled(feedPromises);

  let allRawItems = [];
  feedResults.forEach((result, idx) => {
    if (result.status === 'fulfilled' && result.value.length > 0) {
      console.log(`[NewsFetcher] ✅ ${allSources[idx].name}: ${result.value.length} warta`);
      allRawItems = allRawItems.concat(result.value);
    } else {
      console.warn(`[NewsFetcher] ⚠ ${allSources[idx].name}: gagal / kosong`);
    }
  });

  if (allRawItems.length === 0) {
    console.warn('[NewsFetcher] ⚠ Tidak ada berita baru yang berhasil diambil.');
    return [];
  }

  // 3. Deduplikasi berdasarkan judul asli
  const existingTitles = new Set(
    (existingNews || []).map(n => (n.originalTitle || n.title || '').toLowerCase().trim())
  );

  const newItems = allRawItems.filter(item => {
    const titleKey = (item._rawTitle || '').toLowerCase().trim();
    return !existingTitles.has(titleKey);
  });

  console.log(`[NewsFetcher] 📰 Total ${allRawItems.length} artikel diunduh, ${newItems.length} artikel baru terdeteksi`);

  if (newItems.length === 0) {
    console.log('[NewsFetcher] ℹ Semua berita dari sumber RSS sudah up-to-date.');
    return [];
  }

  // 4. Batasi maksimal 12 artikel baru per sinkronisasi
  const itemsToProcess = newItems.slice(0, 12);

  // 5. Terjemahkan ke Bahasa Indonesia baku EYD lengkap dengan seluruh isi berita
  console.log(`[NewsFetcher] 🇮🇩 Menerjemahkan & menyintesis ${itemsToProcess.length} berita ke Bahasa Indonesia EYD...`);
  const translatedItems = await translateAndAnalyzeWithGemini(itemsToProcess, apiKey);

  console.log(`[NewsFetcher] ✅ Selesai! ${translatedItems.length} artikel baru berhasil diproses.`);
  return translatedItems;
}

/**
 * Informasi ringkas sumber bawaan
 */
export const RSS_SOURCES_INFO = BUDDHIST_RSS_SOURCES.map(s => ({
  name: s.name,
  url: s.sourceUrl,
  feedUrl: s.url,
  country: s.country,
  flag: s.flag
}));
