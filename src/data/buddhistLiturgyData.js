/**
 * Kalender Liturgis Resmi DPP WALUBI
 * Perwakilan Umat Buddha Indonesia
 * Memuat Jadwal Hari Raya Besar Buddhis (Waisak, Asadha, Kathina, Magha Puja)
 * dan Hari Suci Uposatha (Purnama / Cap Go & Bulan Baru / Ce It).
 */

export const BUDDHIST_HOLY_DAYS = [
  // ── TAHUN 2026 (2570 BE) ────────────────────────────────────────────────
  {
    id: 'waisak-2026',
    title: 'Hari Raya Trisuci Waisak 2570 BE / 2026',
    category: 'Hari Raya Besar',
    beYear: '2570 BE',
    date: '2026-05-31',
    displayDate: 'Minggu, 31 Mei 2026',
    time: '08:45:12 WIB (Puncak Detik-Detik Waisak)',
    location: 'Candi Agung Borobudur, Magelang, Jawa Tengah',
    significance: 'Peringatan tiga peristiwa suci (Trisuci): Kelahiran Pangeran Siddharta, Pencapaian Pencerahan Agung menjadi Buddha Sakyamuni, dan Mahaparinibbana Buddha Gautama.',
    theme: 'Tingkatkan Kerukunan & Pengabdian demi Kejayaan Bangsa dan Kesejahteraan Umat',
    badgeColor: 'bg-red-100 text-red-800 border-red-300',
    isMajor: true
  },
  {
    id: 'asadha-2026',
    title: 'Hari Suci Asadha (Asalha Puja) 2570 BE / 2026',
    category: 'Hari Raya Besar',
    beYear: '2570 BE',
    date: '2026-07-28',
    displayDate: 'Selasa, 28 Juli 2026',
    time: '19:00 WIB',
    location: 'Seluruh Vihara & Cetiya Anggota WALUBI se-Indonesia',
    significance: 'Peringatan Khotbah Pertama Buddha Gautama (Dhammacakkappavattana Sutta) kepada 5 pertapa di Taman Rusa Isipatana, serta terbentuknya Sangha pertama dan lengkapnya Tiratana (Buddha, Dhamma, Sangha).',
    theme: 'Meneladani Semangat Pemutaran Roda Dhamma dalam Kehidupan Bermasyarakat',
    badgeColor: 'bg-amber-100 text-amber-900 border-amber-300',
    isMajor: true
  },
  {
    id: 'kathina-2026',
    title: 'Masa Hari Raya Kathina 2570 BE / 2026',
    category: 'Hari Raya Besar',
    beYear: '2570 BE',
    date: '2026-10-25',
    displayDate: 'Minggu, 25 Oktober 2026 (Awal Masa Kathina)',
    time: '09:00 WIB',
    location: 'Seluruh Vihara Binaan 14 Majelis Agama Buddha se-Indonesia',
    significance: 'Masa persembahan jubah Kathina dan dana paramita keumatan kepada anggota Sangha yang telah menyelesaikan masa Vassa (latihan retret musim hujan) selama 3 bulan.',
    theme: 'Menanam Kebajikan pada Ladang Subur Dana Paramita',
    badgeColor: 'bg-orange-100 text-orange-900 border-orange-300',
    isMajor: true
  },
  {
    id: 'magha-puja-2026',
    title: 'Hari Suci Magha Puja 2569 BE / 2026',
    category: 'Hari Raya Besar',
    beYear: '2569 BE',
    date: '2026-03-03',
    displayDate: 'Selasa, 3 Maret 2026',
    time: '19:00 WIB',
    location: 'Vihara & Pusdiklat Buddhis se-Nusantara',
    significance: 'Memperingati berkumpulnya 1.250 Bhikkhu Arahant secara spontan tanpa diundang di Hutan Bambu Veluvana, serta pemaparan prinsip moralitas Ovada Patimokkha oleh Sang Buddha.',
    theme: 'Jangan Berbuat Kejahatan, Perbanyak Kebajikan, dan Sucikan Hati serta Pikiran',
    badgeColor: 'bg-purple-100 text-purple-900 border-purple-300',
    isMajor: true
  },

  // ── HARI SUCI UPOSATHA (CAP GO & CE IT) 2026 ─────────────────────────────
  {
    id: 'uposatha-2026-01-full',
    title: 'Hari Suci Uposatha Cap Go (Purnama / Full Moon)',
    category: 'Uposatha (Purnama)',
    date: '2026-01-03',
    displayDate: 'Sabtu, 3 Januari 2026',
    significance: 'Hari pembersihan batin, menjalankan Atthasila (8 Sila), meditasi, dan kebaktian umum.',
    badgeColor: 'bg-blue-100 text-blue-900 border-blue-200'
  },
  {
    id: 'uposatha-2026-01-new',
    title: 'Hari Suci Uposatha Ce It (Bulan Baru / New Moon)',
    category: 'Uposatha (Bulan Baru)',
    date: '2026-01-18',
    displayDate: 'Minggu, 18 Januari 2026',
    significance: 'Puja bakti awal bulan penanggalan lunar Buddhis dan pembacaan paritta perlindungan.',
    badgeColor: 'bg-sky-100 text-sky-900 border-sky-200'
  },
  {
    id: 'uposatha-2026-02-full',
    title: 'Hari Suci Uposatha Cap Go (Purnama Sidhi)',
    category: 'Uposatha (Purnama)',
    date: '2026-02-01',
    displayDate: 'Minggu, 1 Februari 2026',
    significance: 'Puja pelita perdamaian dan doa kebahagiaan seluruh makhluk.',
    badgeColor: 'bg-blue-100 text-blue-900 border-blue-200'
  },
  {
    id: 'uposatha-2026-02-new',
    title: 'Hari Suci Uposatha Ce It (Tahun Baru Imlek 2577 Kongzili / Lunar)',
    category: 'Uposatha (Bulan Baru)',
    date: '2026-02-17',
    displayDate: 'Selasa, 17 Februari 2026',
    significance: 'Kebaktian syukur awal tahun, doa kedamaian bangsa, dan bakti kepada leluhur.',
    badgeColor: 'bg-sky-100 text-sky-900 border-sky-200'
  },
  {
    id: 'uposatha-2026-03-full',
    title: 'Hari Suci Uposatha Cap Go (Purnama Magha)',
    category: 'Uposatha (Purnama)',
    date: '2026-03-03',
    displayDate: 'Selasa, 3 Maret 2026',
    significance: 'Hari bertepatan dengan perayaan Magha Puja nasional.',
    badgeColor: 'bg-blue-100 text-blue-900 border-blue-200'
  },
  {
    id: 'uposatha-2026-04-full',
    title: 'Hari Suci Uposatha Cap Go (Purnama Sidhi)',
    category: 'Uposatha (Purnama)',
    date: '2026-04-02',
    displayDate: 'Kamis, 2 April 2026',
    significance: 'Pra-Waisak Puja dan meditasi ketenangan batin.',
    badgeColor: 'bg-blue-100 text-blue-900 border-blue-200'
  },
  {
    id: 'uposatha-2026-05-full',
    title: 'Hari Suci Uposatha Purnama Sidhi Waisak 2570 BE',
    category: 'Uposatha (Purnama)',
    date: '2026-05-31',
    displayDate: 'Minggu, 31 Mei 2026',
    significance: 'Purnama Sidhi bulan Waisakha (Puncak Perayaan Trisuci Waisak Bersama di Borobudur).',
    badgeColor: 'bg-red-100 text-red-900 border-red-300'
  },
  {
    id: 'uposatha-2026-07-full',
    title: 'Hari Suci Uposatha Purnama Asadha',
    category: 'Uposatha (Purnama)',
    date: '2026-07-28',
    displayDate: 'Selasa, 28 Juli 2026',
    significance: 'Purnama Sidhi bulan Asalha & pembukaan masa Vassa Sangha.',
    badgeColor: 'bg-amber-100 text-amber-900 border-amber-300'
  },
  {
    id: 'uposatha-2026-08-full',
    title: 'Hari Suci Uposatha Ulambana / Pattidana (Chit Gwee)',
    category: 'Uposatha (Purnama)',
    date: '2026-08-27',
    displayDate: 'Kamis, 27 Agustus 2026',
    significance: 'Pelimpahan jasa kebajikan kepada para leluhur dan semua makhluk yang telah mendahului kita.',
    badgeColor: 'bg-emerald-100 text-emerald-900 border-emerald-300'
  },
  {
    id: 'uposatha-2026-10-full',
    title: 'Hari Suci Uposatha Pavarana (Penutupan Vassa)',
    category: 'Uposatha (Purnama)',
    date: '2026-10-25',
    displayDate: 'Minggu, 25 Oktober 2026',
    significance: 'Pavarana Sangha dan pembukaan masa sebulan persembahan jubah Kathina.',
    badgeColor: 'bg-orange-100 text-orange-900 border-orange-300'
  }
];

/**
 * Format string tanggal YYYYMMDDTHHMMSSZ untuk iCalendar / Google Calendar
 */
function formatIcsDateTime(dateStr, timeStr = '09:00') {
  const [year, month, day] = dateStr.split('-');
  const hours = timeStr.includes(':') ? timeStr.split(':')[0].padStart(2, '0') : '09';
  const minutes = timeStr.includes(':') ? timeStr.split(':')[1].substring(0, 2).padStart(2, '0') : '00';
  return `${year}${month}${day}T${hours}${minutes}00`;
}

/**
 * Buat tautan langsung "Tambahkan ke Google Calendar"
 */
export function generateGoogleCalendarUrl(event) {
  const start = formatIcsDateTime(event.date, event.time);
  const end = formatIcsDateTime(event.date, '12:00');
  const title = encodeURIComponent(`[WALUBI] ${event.title}`);
  const details = encodeURIComponent(
    `${event.significance}\n\nKategori: ${event.category}\nLokasi: ${event.location || 'Vihara / Cetiya Anggota WALUBI'}\n\nDiselenggarakan di bawah naungan Dewan Pengurus Pusat Perwakilan Umat Buddha Indonesia (DPP WALUBI).\nSitus Resmi: https://walubi.or.id`
  );
  const location = encodeURIComponent(event.location || 'Seluruh Indonesia');

  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${start}/${end}&details=${details}&location=${location}`;
}

/**
 * Generate string iCalendar (.ics) RFC 5545 untuk 1 event
 */
export function generateIcsContent(event) {
  const start = formatIcsDateTime(event.date, event.time);
  const end = formatIcsDateTime(event.date, '12:00');
  const now = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//DPP WALUBI//Kalender Liturgis Buddhis//ID',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'X-WR-CALNAME:Kalender Liturgis WALUBI',
    'X-WR-TIMEZONE:Asia/Jakarta',
    'BEGIN:VEVENT',
    `UID:walubi-${event.id}-${event.date}@walubi.or.id`,
    `DTSTAMP:${now}`,
    `DTSTART;TZID=Asia/Jakarta:${start}`,
    `DTEND;TZID=Asia/Jakarta:${end}`,
    `SUMMARY:[WALUBI] ${event.title}`,
    `DESCRIPTION:${event.significance.replace(/\n/g, '\\n')} - DPP WALUBI`,
    `LOCATION:${event.location || 'Vihara / Cetiya Anggota WALUBI'}`,
    'STATUS:CONFIRMED',
    'END:VEVENT',
    'END:VCALENDAR'
  ].join('\r\n');
}

/**
 * Generate 1 file .ics gabungan seluruh kalender liturgis WALUBI
 */
export function generateFullIcsCalendar(eventsList = BUDDHIST_HOLY_DAYS) {
  const now = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  const list = Array.isArray(eventsList) && eventsList.length > 0 ? eventsList : BUDDHIST_HOLY_DAYS;
  const eventsIcs = list.map((event) => {
    const start = formatIcsDateTime(event.date, event.time);
    const end = formatIcsDateTime(event.date, '12:00');
    return [
      'BEGIN:VEVENT',
      `UID:walubi-${event.id}-${event.date}@walubi.or.id`,
      `DTSTAMP:${now}`,
      `DTSTART;TZID=Asia/Jakarta:${start}`,
      `DTEND;TZID=Asia/Jakarta:${end}`,
      `SUMMARY:[WALUBI] ${event.title}`,
      `DESCRIPTION:${(event.significance || '').replace(/\n/g, '\\n')}\\n\\nDPP WALUBI`,
      `LOCATION:${event.location || 'Vihara / Cetiya Anggota WALUBI'}`,
      'STATUS:CONFIRMED',
      'END:VEVENT'
    ].join('\r\n');
  }).join('\r\n');

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//DPP WALUBI//Kalender Liturgis Umat Buddha//ID',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'X-WR-CALNAME:Kalender Liturgis Resmi DPP WALUBI',
    'X-WR-TIMEZONE:Asia/Jakarta',
    eventsIcs,
    'END:VCALENDAR'
  ].join('\r\n');
}

/**
 * Unduh berkas .ics ke perangkat pengguna
 */
export function downloadIcsFile(eventOrAll, customList = null) {
  const content = eventOrAll?.id ? generateIcsContent(eventOrAll) : generateFullIcsCalendar(customList || BUDDHIST_HOLY_DAYS);
  const filename = eventOrAll?.id ? `walubi_${eventOrAll.id}.ics` : `kalender_liturgis_walubi_2026.ics`;

  const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
