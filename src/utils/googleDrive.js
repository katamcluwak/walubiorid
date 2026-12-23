/**
 * Utilitas Parser & Helper Google Drive untuk Majalah & Media WALUBI
 * Mendukung ekstraksi ID berkas Google Drive dari berbagai format link sharing
 * serta pembentukan URL pratinjau embed (/preview), viewer (/view), dan unduhan (/uc?export=download).
 */

export function parseGoogleDriveUrl(url) {
  if (!url || typeof url !== 'string') {
    return {
      isGoogleDrive: false,
      fileId: null,
      previewUrl: '',
      viewUrl: '',
      downloadUrl: ''
    };
  }

  const clean = url.trim();

  // Pola 1: /file/d/([ID]) atau /document/d/([ID]) dsb.
  const matchFileD = clean.match(/\/(?:file|document|presentation|spreadsheets)\/d\/([a-zA-Z0-9_-]+)/);
  // Pola 2: ?id=([ID]) atau &id=([ID])
  const matchIdParam = clean.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  // Pola 3: /d/([ID])
  const matchDirectD = clean.match(/\/d\/([a-zA-Z0-9_-]+)/);

  const fileId = matchFileD?.[1] || matchIdParam?.[1] || matchDirectD?.[1] || null;

  const isDriveDomain = clean.includes('drive.google.com') || clean.includes('docs.google.com');

  if (fileId && (isDriveDomain || fileId.length >= 25)) {
    return {
      isGoogleDrive: true,
      fileId,
      previewUrl: `https://drive.google.com/file/d/${fileId}/preview`,
      viewUrl: `https://drive.google.com/file/d/${fileId}/view?usp=sharing`,
      downloadUrl: `https://drive.google.com/uc?export=download&id=${fileId}`
    };
  }

  return {
    isGoogleDrive: false,
    fileId: null,
    previewUrl: clean,
    viewUrl: clean,
    downloadUrl: clean
  };
}

/**
 * Memeriksa apakah URL aman & didukung untuk disematkan dalam iframe tanpa terblokir X-Frame-Options
 */
export function canEmbedInIframe(url) {
  if (!url || typeof url !== 'string') return false;
  const clean = url.trim().toLowerCase();

  // Google Drive didukung via /preview
  if (clean.includes('drive.google.com') || clean.includes('docs.google.com')) {
    return true;
  }

  // File PDF langsung didukung oleh PDF viewer bawaan browser
  if (clean.endsWith('.pdf') || clean.includes('.pdf?') || clean.includes('.pdf#')) {
    return true;
  }

  // Domain yang diketahui memblokir X-Frame-Options (OneDrive, SharePoint, WordPress web pages)
  if (clean.includes('1drv.ms') || clean.includes('onedrive.live.com') || clean.includes('sharepoint.com')) {
    return false;
  }

  if (clean.includes('walubi.or.id/majalah-warta-walubi-2') || clean.includes('walubi.or.id/3d-flip-book')) {
    return false;
  }

  // Default: coba sematkan jika bukan domain yang memblokir
  return !clean.includes('1drv.ms');
}

/**
 * Menghasilkan URL embed yang optimal untuk majalah
 */
export function getMagazineEmbedUrl(magazine) {
  if (!magazine || !magazine.pdfUrl) return '';
  const url = magazine.pdfUrl.trim();

  // 1. Google Drive
  const driveInfo = parseGoogleDriveUrl(url);
  if (driveInfo.isGoogleDrive) {
    return driveInfo.previewUrl;
  }

  // 2. Direct PDF
  if (url.toLowerCase().endsWith('.pdf') || url.includes('.pdf?')) {
    return `${url}#toolbar=1&navpanes=0&view=FitH`;
  }

  // 3. Fallback
  return url;
}
