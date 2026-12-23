import DOMPurify from 'dompurify';

const TRUSTED_IFRAME_HOSTS = new Set([
  'www.youtube.com',
  'youtube.com',
  'www.youtube-nocookie.com',
  'youtube-nocookie.com',
  'player.vimeo.com'
]);

const ALLOWED_STYLE_PROPERTIES = new Set([
  'text-align',
  'color',
  'background-color',
  'font-weight',
  'font-style',
  'text-decoration'
]);

const UNSAFE_STYLE_VALUE_RE = /url\s*\(|expression\s*\(|javascript:|vbscript:|data:/i;

function sanitizeInlineStyle(rawStyle = '') {
  if (!rawStyle || typeof rawStyle !== 'string') return '';
  const safeDeclarations = [];
  for (const decl of rawStyle.split(';')) {
    const colonIdx = decl.indexOf(':');
    if (colonIdx <= 0) continue;
    const prop = decl.slice(0, colonIdx).trim().toLowerCase();
    const val = decl.slice(colonIdx + 1).trim();
    if (!ALLOWED_STYLE_PROPERTIES.has(prop) || !val || UNSAFE_STYLE_VALUE_RE.test(val)) {
      continue;
    }
    safeDeclarations.push(`${prop}: ${val}`);
  }
  return safeDeclarations.join('; ');
}

let hookRegistered = false;
function ensureSanitizeHooks() {
  if (hookRegistered || typeof DOMPurify?.addHook !== 'function') return;
  hookRegistered = true;

  DOMPurify.addHook('uponSanitizeElement', (node, data) => {
    if (data.tagName === 'iframe') {
      const src = node.getAttribute?.('src') || '';
      try {
        const parsed = new URL(src);
        if (parsed.protocol !== 'https:' || !TRUSTED_IFRAME_HOSTS.has(parsed.hostname.toLowerCase())) {
          node.parentNode?.removeChild(node);
        }
      } catch {
        node.parentNode?.removeChild(node);
      }
    }
  });

  DOMPurify.addHook('uponSanitizeAttribute', (node, data) => {
    if (data.attrName === 'style') {
      const safe = sanitizeInlineStyle(data.attrValue || '');
      if (!safe) {
        data.keepAttr = false;
      } else {
        data.attrValue = safe;
      }
    }
  });

  DOMPurify.addHook('afterSanitizeAttributes', (node) => {
    if (node.tagName === 'A' && node.getAttribute?.('target') === '_blank') {
      node.setAttribute('rel', 'noopener noreferrer');
    }
  });
}

/**
 * Pembersih HTML Anti-XSS (DOMPurify Wrapper)
 * Memastikan konten artikel warta aman dari injeksi skrip berbahaya
 * sebelum dirender ke layar pembaca.
 */
export function sanitizeArticleHtml(dirtyHtml) {
  if (!dirtyHtml || typeof dirtyHtml !== 'string') return '';
  ensureSanitizeHooks();

  // Konfigurasi Whitelist Tag & Atribut Aman untuk Artikel
  const clean = DOMPurify.sanitize(dirtyHtml, {
    ALLOWED_TAGS: [
      'p', 'b', 'i', 'strong', 'em', 'u', 's', 'strike',
      'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
      'ul', 'ol', 'li',
      'a', 'img', 'blockquote', 'figure', 'figcaption',
      'span', 'div', 'hr', 'br',
      'table', 'thead', 'tbody', 'tr', 'th', 'td',
      'iframe'
    ],
    ALLOWED_ATTR: [
      'href', 'target', 'rel', 'src', 'alt', 'title', 'class',
      'width', 'height', 'loading', 'style',
      'allow', 'allowfullscreen', 'frameborder'
    ],
    ALLOW_DATA_ATTR: false
  });

  return clean;
}
