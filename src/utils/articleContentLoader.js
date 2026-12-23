/**
 * Dynamically imports the static full-article HTML archive strictly on demand
 * so neither the main bundle nor AdminDashboard eagerly downloads ~1 MB of archived HTML.
 */
export async function loadArticleFullContent(id) {
  if (!id) return null;
  try {
    const mod = await import('../data/articlesContentData.js');
    return mod.getArticleFullContent(id);
  } catch {
    return null;
  }
}
