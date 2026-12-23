/**
 * Normalisasi nomor WhatsApp ke format internasional 62xxx.
 * Menangani format 08xxx, +620xxx, atau tanpa awalan kode negara.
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
