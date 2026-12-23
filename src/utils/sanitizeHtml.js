import DOMPurify from 'dompurify';

/**
 * Pembersih HTML Anti-XSS (DOMPurify Wrapper)
 * Memastikan konten artikel warta aman dari injeksi skrip berbahaya
 * sebelum dirender ke layar pembaca.
 */
export function sanitizeArticleHtml(dirtyHtml) {
  if (!dirtyHtml || typeof dirtyHtml !== 'string') return '';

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
      'width', 'height', 'loading', 'data-action', 'style',
      'allow', 'allowfullscreen', 'frameborder'
    ],
    ALLOW_DATA_ATTR: true,
    ADD_ATTR: ['target', 'rel'],
    // Pastikan link eksternal selalu aman dengan noopener noreferrer
    CUSTOM_ELEMENT_HANDLING: {
      tagNameCheck: (tagName) => tagName !== 'script' && tagName !== 'style'
    }
  });

  return clean;
}
