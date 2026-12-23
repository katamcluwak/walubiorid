/**
 * Ekstraksi inisial nama pengurus/pimpinan secara rapi tanpa gelar akademik atau keagamaan.
 */
export function getLeaderInitials(name = '', fallback = 'WL') {
  if (!name) return fallback;
  const cleaned = String(name)
    .replace(/\b(Dr|H\.C|Dra|Drs|S\.Ag|M\.LAP|M\.Sos|M\.Pd|B\.Sc|M\.C\.P|YM|Bhikkhu|Mahathera|S\.E|M\.M|S\.H|M\.Kn|Lama|Rinpoche|S\.Kom|Ir)\b\.?/gi, '')
    .replace(/[(),.]/g, ' ')
    .trim();
  const words = cleaned.split(/\s+/).filter((w) => w.length > 1);
  if (words.length >= 2) {
    return (words[0][0] + words[1][0]).toUpperCase();
  }
  if (words.length === 1 && words[0].length >= 2) {
    return words[0].slice(0, 2).toUpperCase();
  }
  return fallback;
}
