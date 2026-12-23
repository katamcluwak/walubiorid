const BLOCK_HTML_RE = /<\s*(?:p|div|h[1-6]|ul|ol|li|blockquote|figure|section|article|table|hr)\b/i;
const ANY_HTML_TAG_RE = /<\/?[a-z][^>]*>/i;

const NON_TERMINAL_DOT_RE =
  /\b(?:Dr|Drs|Dra|Prof|Ir|H|Hj|S\.H|S\.E|S\.Pd|S\.Si|S\.T|S\.Ag|M\.M|M\.Si|M\.Pd|M\.Hum|Ph\.D|No|Jl|Kab|Kec|Kel|Prov|Ds|Rt|Rw|Hal|Tbk|dkk|dll|dst|a\.l|yth|s\.d|u\.p|St|Bhante|Ym|RM)\.$|\b[A-Za-z0-9-]+\.(?:com|org|net|id|edu|gov|io|co|uk|de|fr|online|info)$/i;

const SENTENCE_END_PUNCT_RE = /[.!?…]["”’')\]]*$/;
const SENTENCE_START_RE = /^["“‘(\[]?[A-ZÀ-ÝĀĪŪṬḌṆṂṄÑŚṢ0-9]/;

function escapeHtmlText(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function splitLongTextIntoChunks(text, { minTotalLength = 420, targetChunkLength = 240, maxSentencesPerChunk = 3 } = {}) {
  const trimmed = (text || '').trim();
  if (!trimmed || trimmed.length < minTotalLength) {
    return trimmed ? [trimmed] : [];
  }

  // Split candidate gaps on whitespace following terminal punctuation, preserving protected abbreviations/domains
  const tokens = trimmed.split(/(\s+)/);
  const sentences = [];
  let current = '';

  for (let i = 0; i < tokens.length; i += 2) {
    const word = tokens[i] || '';
    const space = tokens[i + 1] || '';
    current += word;

    const nextWord = tokens[i + 2] || '';
    const endsSentence = SENTENCE_END_PUNCT_RE.test(word) && !NON_TERMINAL_DOT_RE.test(word);
    const nextLooksLikeStart = SENTENCE_START_RE.test(nextWord);

    if (endsSentence && space && nextLooksLikeStart) {
      sentences.push(current.trim());
      current = '';
    } else {
      current += space;
    }
  }
  if (current.trim()) {
    sentences.push(current.trim());
  }

  if (sentences.length <= 2) {
    return [trimmed];
  }

  const chunks = [];
  let buf = [];
  let bufLen = 0;

  for (let idx = 0; idx < sentences.length; idx++) {
    const s = sentences[idx];
    buf.push(s);
    bufLen += (bufLen ? 1 : 0) + s.length;

    const remainingCount = sentences.length - 1 - idx;
    const reachedTarget = bufLen >= targetChunkLength || buf.length >= maxSentencesPerChunk;
    // Avoid leaving a tiny single-sentence orphan at the end when easy to absorb
    if (reachedTarget && remainingCount >= 2) {
      chunks.push(buf.join(' '));
      buf = [];
      bufLen = 0;
    } else if (reachedTarget && remainingCount === 1 && sentences[idx + 1].length >= 160) {
      chunks.push(buf.join(' '));
      buf = [];
      bufLen = 0;
    }
  }

  if (buf.length > 0) {
    chunks.push(buf.join(' '));
  }

  return chunks.length > 0 ? chunks : [trimmed];
}

function splitParagraphHtmlBreaks(html, { autoSplitLong = false } = {}) {
  return html.replace(/<p([^>]*)>([\s\S]*?)<\/p>/gi, (fullMatch, attrs, inner) => {
    // Normalize double <br> or literal newlines inside <p> into distinct <p> blocks
    const normalizedInner = inner
      .replace(/(?:<br\s*\/?>\s*){2,}/gi, '\n')
      .replace(/<br\s*\/?>/gi, '\n');

    const rawLines = normalizedInner
      .split(/\r?\n+/)
      .map((part) => part.trim())
      .filter(Boolean);

    if (rawLines.length === 0) return '';

    const expanded = [];
    const hasNestedHtml = ANY_HTML_TAG_RE.test(normalizedInner);

    for (const line of rawLines) {
      if (autoSplitLong && !hasNestedHtml) {
        expanded.push(...splitLongTextIntoChunks(line));
      } else {
        expanded.push(line);
      }
    }

    if (expanded.length <= 1 && !/\r?\n/.test(inner) && !/(?:<br\s*\/?>\s*){2,}/i.test(inner)) {
      return fullMatch;
    }

    return expanded.map((part) => `<p${attrs}>${part}</p>`).join('');
  });
}

/**
 * Formats plain-text or loosely structured article HTML into explicit `<p>` paragraphs
 * so every single/double line break (including inside `<p>...</p>`) renders with clear spacing.
 */
export function formatArticleParagraphs(rawContent, fallbackText = '', options = {}) {
  const { autoSplitLong = false } = options;
  const source = typeof rawContent === 'string' && rawContent.trim()
    ? rawContent.trim()
    : (typeof fallbackText === 'string' ? fallbackText.trim() : '');

  if (!source) return '';

  const normalized = source.replace(/\r\n?/g, '\n');

  if (BLOCK_HTML_RE.test(normalized)) {
    return splitParagraphHtmlBreaks(normalized, { autoSplitLong });
  }

  const withNormalizedBreaks = normalized
    .replace(/<br\s*\/?>/gi, '\n')
    .trim();

  if (!withNormalizedBreaks) return '';

  const rawParagraphs = withNormalizedBreaks.split(/\n+/);
  const hasInlineTags = ANY_HTML_TAG_RE.test(withNormalizedBreaks);

  const paragraphs = [];
  for (const para of rawParagraphs) {
    const cleanPara = para.trim();
    if (!cleanPara) continue;
    if (autoSplitLong && !hasInlineTags) {
      paragraphs.push(...splitLongTextIntoChunks(cleanPara));
    } else {
      paragraphs.push(cleanPara);
    }
  }

  return paragraphs
    .map((para) => `<p>${hasInlineTags ? para : escapeHtmlText(para)}</p>`)
    .join('');
}

/**
 * Smart organizer for pasted or long wall-of-text news copy:
 * converts line breaks AND automatically splits overly dense multi-sentence blocks (>420 chars)
 * into balanced, readable paragraphs.
 */
export function autoOrganizeParagraphs(rawContent, fallbackText = '') {
  return formatArticleParagraphs(rawContent, fallbackText, { autoSplitLong: true });
}
