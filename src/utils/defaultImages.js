export const DEFAULT_ARTICLE_IMAGE = '/images/default-article-cover.png';
export const DEFAULT_DHARMA_IMAGE = '/images/default-dharma-cover.png';
export const DEFAULT_MAGAZINE_COVER = '/images/warta-xxv.webp';

/**
 * Sets a single-shot fallback image source on `<img onError>` without triggering infinite loops.
 */
export function applyImageFallback(event, fallbackSrc = DEFAULT_ARTICLE_IMAGE) {
  const target = event?.currentTarget || event?.target;
  if (!target) return;
  target.onerror = null;
  target.src = fallbackSrc;
}
