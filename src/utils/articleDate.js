const INDONESIAN_MONTHS = {
  januari: 0,
  jan: 0,
  februari: 1,
  feb: 1,
  pebruari: 1,
  maret: 2,
  mar: 2,
  april: 3,
  apr: 3,
  mei: 4,
  may: 4,
  juni: 5,
  jun: 5,
  juli: 6,
  jul: 6,
  agustus: 7,
  agu: 7,
  agt: 7,
  aug: 7,
  september: 8,
  sep: 8,
  sept: 8,
  oktober: 9,
  okt: 9,
  oct: 9,
  november: 10,
  nov: 10,
  nopember: 10,
  desember: 11,
  des: 11,
  dec: 11
};

function pad2(n) {
  return String(n).padStart(2, '0');
}

export function getTodayDateInputValue() {
  const now = new Date();
  return `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}`;
}

function parseYmdString(raw) {
  const match = String(raw || '').trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return null;
  const year = Number(match[1]);
  const monthIdx = Number(match[2]) - 1;
  const day = Number(match[3]);
  const d = new Date(year, monthIdx, day, 12, 0, 0);
  if (d.getFullYear() !== year || d.getMonth() !== monthIdx || d.getDate() !== day) {
    return null;
  }
  return d;
}

function parseIndonesianDateString(raw) {
  const match = String(raw || '').trim().match(/^(\d{1,2})\s+([a-zA-Z]+)\s+(\d{4})$/);
  if (!match) return null;
  const day = Number(match[1]);
  const monthIdx = INDONESIAN_MONTHS[match[2].toLowerCase()];
  const year = Number(match[3]);
  if (monthIdx === undefined) return null;
  const d = new Date(year, monthIdx, day, 12, 0, 0);
  if (d.getFullYear() !== year || d.getMonth() !== monthIdx || d.getDate() !== day) {
    return null;
  }
  return d;
}

export function parseFlexibleArticleDate(value) {
  if (!value) return null;
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }

  const raw = String(value).trim();
  if (!raw) return null;

  const ymd = parseYmdString(raw);
  if (ymd) return ymd;

  const idDate = parseIndonesianDateString(raw);
  if (idDate) return idDate;

  const parsed = new Date(raw);
  if (!Number.isNaN(parsed.getTime())) {
    return parsed;
  }
  return null;
}

export function toDateInputValue(articleOrValue) {
  const candidate =
    articleOrValue && typeof articleOrValue === 'object' && !(articleOrValue instanceof Date)
      ? (articleOrValue.publishDate || articleOrValue.isoDate || articleOrValue.date)
      : articleOrValue;

  const parsed = parseFlexibleArticleDate(candidate);
  if (!parsed) return getTodayDateInputValue();

  return `${parsed.getFullYear()}-${pad2(parsed.getMonth() + 1)}-${pad2(parsed.getDate())}`;
}

export function formatIndonesianDatePreview(dateInputValue) {
  const parsed = parseFlexibleArticleDate(dateInputValue) || new Date();
  return parsed.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
}

export function formatArticleDatePayload(inputValue) {
  const parsed = parseFlexibleArticleDate(inputValue) || new Date();
  return {
    date: parsed.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    }),
    isoDate: parsed.toISOString()
  };
}
