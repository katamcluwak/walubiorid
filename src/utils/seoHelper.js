/**
 * Helper OpenGraph & Dinamic SEO Meta Tags
 * Memperbarui tag og:title, og:image, og:description, dan twitter:card
 * untuk pratinjau thumbnail saat tautan dibagikan ke WhatsApp, Facebook, Twitter, & Telegram.
 */

export function setDynamicOpenGraph({
  title = 'WALUBI - Perwakilan Umat Buddha Indonesia',
  description = 'Portal Resmi DPP WALUBI - Wadah Kebersamaan Organisasi Umat Buddha Indonesia',
  image = '/logos/walubi-icon.png',
  url = typeof window !== 'undefined' ? window.location.href : '',
  type = 'website'
} = {}) {
  if (typeof document === 'undefined') return;

  const fullTitle = title.toLowerCase().includes('walubi') ? title : `${title} | DPP WALUBI`;
  document.title = fullTitle;

  const fullImageUrl = image.startsWith('http')
    ? image
    : `${window.location.origin}${image.startsWith('/') ? '' : '/'}${image}`;

  const metaMap = {
    'description': description,
    'og:title': fullTitle,
    'og:description': description,
    'og:image': fullImageUrl,
    'og:url': url,
    'og:type': type,
    'og:site_name': 'Portal Resmi DPP WALUBI',
    'twitter:card': 'summary_large_image',
    'twitter:title': fullTitle,
    'twitter:description': description,
    'twitter:image': fullImageUrl
  };

  Object.entries(metaMap).forEach(([name, content]) => {
    let el =
      document.querySelector(`meta[property="${name}"]`) ||
      document.querySelector(`meta[name="${name}"]`);

    if (!el) {
      el = document.createElement('meta');
      if (name.startsWith('og:')) {
        el.setAttribute('property', name);
      } else {
        el.setAttribute('name', name);
      }
      document.head.appendChild(el);
    }
    el.setAttribute('content', content || '');
  });
}
