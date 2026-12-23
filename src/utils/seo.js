/**
 * seo.js
 * Utility untuk memperbarui meta tags, title, dan Open Graph tags secara dinamis
 * pada aplikasi Single Page Application (SPA) agar thumbnail dan judul rapi
 * saat dibagikan ke WhatsApp, Facebook, Twitter, dan media sosial lainnya.
 */

export function updatePageSEO({
  title,
  description,
  image,
  url,
  type = 'article'
}) {
  const defaultTitle = 'WALUBI - Perwakilan Umat Buddha Indonesia';
  const defaultDesc = 'Portal Resmi DPP WALUBI - Wadah Kebersamaan Organisasi Umat Buddha Indonesia';
  const defaultImage = window.location.origin + '/logos/walubi-icon.png';
  const fullTitle = title ? `${title} | WALUBI` : defaultTitle;
  const currentUrl = url || window.location.href;
  const finalDesc = description || defaultDesc;
  const finalImage = image || defaultImage;

  // 1. Update Document Title
  document.title = fullTitle;

  // Helper function to set or create meta tag
  const setMeta = (attr, key, content) => {
    let el = document.querySelector(`meta[${attr}="${key}"]`);
    if (!el) {
      el = document.createElement('meta');
      el.setAttribute(attr, key);
      document.head.appendChild(el);
    }
    el.setAttribute('content', content);
  };

  // 2. Standard Meta Tags
  setMeta('name', 'description', finalDesc);

  // 3. Open Graph (WhatsApp, Facebook, LinkedIn)
  setMeta('property', 'og:site_name', 'DPP WALUBI');
  setMeta('property', 'og:title', fullTitle);
  setMeta('property', 'og:description', finalDesc);
  setMeta('property', 'og:image', finalImage);
  setMeta('property', 'og:url', currentUrl);
  setMeta('property', 'og:type', type);

  // 4. Twitter Cards
  setMeta('name', 'twitter:card', 'summary_large_image');
  setMeta('name', 'twitter:title', fullTitle);
  setMeta('name', 'twitter:description', finalDesc);
  setMeta('name', 'twitter:image', finalImage);

  // 5. Canonical link
  let canonical = document.querySelector('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.setAttribute('rel', 'canonical');
    document.head.appendChild(canonical);
  }
  canonical.setAttribute('href', currentUrl);
}
